"use client";

import { useId, useMemo, useRef, useState, type ReactNode } from "react";
import { Calculator, Copy, FileText, Image as ImageIcon, File, X, Plus } from "lucide-react";
import { toast } from "sonner";
import SalaryExpectationModal, { type CalculatorApply } from "@/components/applications/SalaryExpectationModal";
import { useUnsavedChanges } from "@/hooks/useUnsavedChanges";
import { ApiError, apiFetch } from "@/lib/api/client";
import {
  EXPECTATION_MODES, EXPECTATION_MODE_LABELS, expectationText, type ExpectationMode, type SalaryPeriod,
} from "@/lib/salaryExpectation";
import Modal from "@/components/shared/Modal";
import {
  ACTIVE_GROUP, ACTIVE_STAGES, MAIN_STATUSES, SUBMISSION_LINK_METHODS, SUBMITTED_STATUS, composeStatus, mainStatusOf, stageOf,
  CONTACT_FIRST_METHODS, CONTACT_ROLES, DEFAULT_DOCUMENT_FORMAT, DOCUMENT_FORMATS,
  FACEBOOK_PLATFORMS, JOB_TYPES, MAX_CONTACTS, MAX_JOB_POST_URLS, PLATFORMS, PROVIDED_DOCUMENTS, SUBMISSION_DETAIL_HINTS,
  OFFER_RECEIVED_STATUS, SUBMISSION_DETAIL_METHODS, SUBMISSION_METHODS, WARM_LEAD_FEEDBACK, responseOptionsFor,
  joinJobTypes, parseJobTypes,
  methodsOf,
} from "@/constants/applicationStatus";
import SubmissionMethodPicker from "@/components/applications/SubmissionMethodPicker";
import type { Application, ApplicationContact, SalaryExpectation } from "@/types/application";
import { formatLocation, splitLocation } from "@/lib/applicationLocation";
import { isWarmLead, normaliseCompany, roleKey } from "@/lib/applicationFlags";
import { useJobHuntSettings } from "@/hooks/useJobHunt";
import { parsePastedPosting } from "@/lib/jobs/pastedPosting";
import type { ImportedJob } from "@/lib/jobs/urlImport";
import {
  SALARY_TYPES, SALARY_TYPE_LABELS, editableAmount, formatSalary, hasSalaryAmount, isValidAmount, isValidRange,
  parseAmount, type SalaryType,
} from "@/lib/salary";

/* ── helpers ─────────────────────────────────────── */

function fileExt(name: string) {
  return name.split(".").pop()?.toLowerCase() ?? "";
}

function FileTypeIcon({ name }: { name: string }) {
  const ext = fileExt(name);
  if (["jpg", "jpeg", "png", "gif", "webp", "svg"].includes(ext))
    return <ImageIcon size={14} className="text-info shrink-0" aria-hidden="true" />;
  if (["pdf"].includes(ext))
    return <FileText size={14} className="text-danger shrink-0" aria-hidden="true" />;
  return <File size={14} className="text-muted shrink-0" aria-hidden="true" />;
}

function fmtSize(bytes: number) {
  if (bytes < 1024) return `${bytes}B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)}KB`;
  return `${(bytes / 1024 / 1024).toFixed(1)}MB`;
}

function toDateTimeStr(d?: Date | string) {
  if (!d) return "";
  const date = new Date(d);
  const pad = (n: number) => n.toString().padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

function fileName(p: string) {
  return p.split("/").pop() ?? p;
}

async function uploadFile(file: File, companyName: string): Promise<string> {
  const fd = new FormData();
  fd.append("file", file);
  fd.append("companyName", companyName);
  try {
    const data = await apiFetch<{ path: string }>("/api/upload", { method: "POST", body: fd });
    return data.path;
  } catch (err) {
    const detail = err instanceof ApiError ? ` — ${err.message}` : "";
    throw new Error(`Upload failed: ${file.name}${detail}`);
  }
}

const MAX_ATTACHMENT_LABEL = "4 MB";

const CURRENCIES = [
  { code: "EUR", symbol: "€" },
  { code: "USD", symbol: "$" },
  { code: "BDT", symbol: "৳" },
] as const;

type Currency = (typeof CURRENCIES)[number]["code"];

/* ── types ───────────────────────────────────────── */

type FormData = {
  companyName: string;
  jobTitle: string;
  platform: string;
  platformDetail: string;
  jobTypes: string[];
  applicationStatus: string;
  city: string;
  country: string;
  salaryType: SalaryType;
  salaryCurrency: Currency;
  salaryFixed: string;
  salaryMin: string;
  salaryMax: string;
  expectation: ExpectationForm;
  submissionMethods: string[];
  submissionDetail: string;
  contacts: ContactRow[];
  jobPostUrls: string[];
  jobDescription: string;
  appliedDate: string;
  followUpDate: string;
  deadline: string;
  priority: string;
  notes: string;
  documents: Record<string, string>;
  responseStatus: string;
  responseNote: string;
  responseAt: string;
};

type ContactRow = { role: string; name: string; email: string; phone: string };

type ExpectationForm = {
  mode: ExpectationMode | "";
  currency: Currency;
  period: SalaryPeriod;
  amount: string;
  min: string;
  max: string;
  text: string;
  textEdited: boolean;
  inputs?: SalaryExpectation["inputs"];
  estimate?: SalaryExpectation["estimate"];
};

const EMPTY_EXPECTATION: ExpectationForm = {
  mode: "", currency: "EUR", period: "year", amount: "", min: "", max: "", text: "", textEdited: false,
};

function toExpectationForm(e?: SalaryExpectation | null): ExpectationForm {
  if (!e?.mode) return EMPTY_EXPECTATION;
  return {
    mode: e.mode,
    currency: e.currency ?? "EUR",
    period: e.period ?? "year",
    amount: editableAmount(e.amount),
    min: editableAmount(e.min),
    max: editableAmount(e.max),
    text: e.text ?? "",
    textEdited: Boolean(e.text),
    inputs: e.inputs,
    estimate: e.estimate,
  };
}

function generatedExpectationText(e: ExpectationForm): string {
  if (!e.mode) return "";
  return expectationText({
    mode: e.mode,
    currency: e.currency,
    period: e.period,
    amount: parseAmount(e.amount),
    min: parseAmount(e.min),
    max: parseAmount(e.max),
  });
}

const EMPTY_CONTACT: ContactRow = { role: "", name: "", email: "", phone: "" };

function toContactRows(app: Application): ContactRow[] {
  const rows = (app.contacts ?? []).map((c: ApplicationContact) => ({
    role: c.role ?? "",
    name: c.name ?? "",
    email: c.email ?? "",
    phone: c.phone ?? "",
  }));
  if (!rows.length && app.contactNumber) rows.push({ ...EMPTY_CONTACT, phone: app.contactNumber });
  return rows;
}

function cleanContacts(rows: ContactRow[]): ContactRow[] {
  return rows
    .map((c) => ({ role: c.role, name: c.name.trim(), email: c.email.trim(), phone: c.phone.trim() }))
    .filter((c) => c.name || c.email || c.phone);
}

const EMPTY: FormData = {
  companyName: "",
  jobTitle: "",
  platform: "",
  platformDetail: "",
  jobTypes: [],
  applicationStatus: "Wishlist",
  city: "",
  country: "",
  salaryType: "fixed",
  salaryCurrency: "USD",
  salaryFixed: "",
  salaryMin: "",
  salaryMax: "",
  expectation: EMPTY_EXPECTATION,
  submissionMethods: [],
  submissionDetail: "",
  contacts: [],
  jobPostUrls: [""],
  jobDescription: "",
  appliedDate: "",
  followUpDate: "",
  deadline: "",
  priority: "Medium",
  notes: "",
  documents: {},
  responseStatus: "",
  responseNote: "",
  responseAt: "",
};

function toForm(app: Application): FormData {
  const parsed = app.city || app.country ? null : splitLocation(app.location ?? "");
  return {
    companyName: app.companyName,
    jobTitle: app.jobTitle,
    platform: app.platform ?? "",
    platformDetail: app.platformDetail ?? "",
    jobTypes: parseJobTypes(app.jobType, app.workplaceType),
    applicationStatus: app.applicationStatus,
    city: parsed ? parsed.city : app.city ?? "",
    country: parsed ? parsed.country : app.country ?? "",
    salaryType: app.salaryType ?? "fixed",
    salaryCurrency: app.salaryCurrency ?? "USD",
    salaryFixed: editableAmount(app.salaryFixed),
    salaryMin: editableAmount(app.salaryMin),
    salaryMax: editableAmount(app.salaryMax),
    expectation: toExpectationForm(app.salaryExpectation),
    submissionMethods: methodsOf(app),
    submissionDetail: app.submissionDetail ?? "",
    contacts: toContactRows(app),
    jobPostUrls: [app.jobPostUrl ?? "", ...(app.additionalJobPostUrls ?? [])].filter((u, i) => i === 0 || u),
    jobDescription: app.jobDescription ?? "",
    appliedDate: toDateTimeStr(app.appliedDate),
    followUpDate: toDateTimeStr(app.followUpDate).slice(0, 10),
    deadline: toDateTimeStr(app.deadline ?? undefined).slice(0, 10),
    priority: app.priority ?? "Medium",
    notes: app.notes ?? "",
    responseStatus: app.responseStatus ?? "",
    responseNote: app.responseNote ?? "",
    responseAt: toDateTimeStr(app.responseAt ?? undefined).slice(0, 10),
    documents: Object.fromEntries(
      (app.providedDocuments ?? []).map((d) => [d.name, d.format || DEFAULT_DOCUMENT_FORMAT]),
    ),
  };
}

const inputCls =
  "w-full rounded-md border px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-[var(--primary)]";

/* A render-prop child receives the id for its one control; a plain node is a
   group of controls that each carry their own aria-label, so the caption
   labels the group rather than being a <label> with nothing to point at. */
function Field({ label, children }: { label: string; children: ReactNode | ((id: string) => ReactNode) }) {
  const id = useId();
  if (typeof children === "function") {
    return (
      <div>
        <label htmlFor={id} className="mb-1 block text-xs font-medium">{label}</label>
        {children(id)}
      </div>
    );
  }
  return (
    <div role="group" aria-labelledby={id}>
      <span id={id} className="mb-1 block text-xs font-medium">{label}</span>
      {children}
    </div>
  );
}

/* ── component ───────────────────────────────────── */

type ServerDuplicate = {
  _id: string; companyName: string; jobTitle: string;
  appliedDate?: Date; applicationStatus: string;
};

export default function ApplicationFormModal({
  open,
  onClose,
  onSaved,
  application,
  applications,
  endpoint,
  method: methodOverride,
}: {
  open: boolean;
  onClose: () => void;
  onSaved: (app: Application) => void;
  application?: Application;
  applications?: Application[];
  endpoint?: string;
  method?: "PUT" | "PATCH";
}) {
  const isEdit = !!application;
  const [form, setForm] = useState<FormData>(isEdit ? toForm(application!) : EMPTY);
  const [existingAttachments, setExistingAttachments] = useState<string[]>(
    application?.attachments ?? [],
  );
  const [pendingFiles, setPendingFiles] = useState<File[]>([]);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [serverDuplicate, setServerDuplicate] = useState<ServerDuplicate | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const session = open ? (application?._id ?? "new") : null;
  const [lastSession, setLastSession] = useState<string | null>(session);
  if (session !== lastSession) {
    setLastSession(session);
    if (open) {
      setForm(application ? toForm(application) : EMPTY);
      setExistingAttachments(application?.attachments ?? []);
      setPendingFiles([]);
      setError("");
      setServerDuplicate(null);
    }
  }

  const initialForm = useMemo(() => (application ? toForm(application) : EMPTY), [application]);
  const initialAttachments = useMemo(() => application?.attachments ?? [], [application]);
  const dirty =
    open &&
    (pendingFiles.length > 0 ||
      JSON.stringify(form) !== JSON.stringify(initialForm) ||
      JSON.stringify(existingAttachments) !== JSON.stringify(initialAttachments));
  const { confirmDiscard } = useUnsavedChanges(dirty);

  const responseOptions = responseOptionsFor(form.applicationStatus);
  const responseValue = responseOptions.includes(form.responseStatus) ? form.responseStatus : "";
  const isOffer = form.applicationStatus === OFFER_RECEIVED_STATUS;

  const warmLeads = useMemo(() => {
    if (!applications || !form.companyName.trim()) return [];
    const company = normaliseCompany(form.companyName);
    return applications.filter(
      (a) =>
        (!application || a._id !== application._id) &&
        isWarmLead(a) &&
        normaliseCompany(a.companyName) === company,
    );
  }, [applications, form.companyName, application]);

  const duplicateWarnings = useMemo(() => {
    if (!applications || !form.companyName || !form.jobTitle) return [];
    const key = roleKey(form.companyName, form.jobTitle);
    if (!key) return [];
    return applications.filter(
      (a) =>
        (!application || a._id !== application._id) &&
        roleKey(a.companyName, a.jobTitle) === key,
    );
  }, [applications, form.companyName, form.jobTitle, application]);

  const { allowed: importAllowed } = useJobHuntSettings();
  const [importing, setImporting] = useState(false);

  /* Fills only empty fields, so nothing the person already typed is lost. */
  const fillEmpty = (found: { jobTitle?: string; companyName?: string; location?: string; jobDescription?: string; platform?: string; deadline?: string | null; jobPostUrl?: string }) => {
    const place = found.location ? splitLocation(found.location) : null;
    setForm((f) => ({
      ...f,
      jobTitle: f.jobTitle.trim() ? f.jobTitle : found.jobTitle ?? "",
      companyName: f.companyName.trim() ? f.companyName : found.companyName ?? "",
      city: f.city.trim() || !place ? f.city : place.city,
      country: f.country.trim() || !place ? f.country : place.country,
      jobDescription: f.jobDescription.trim() ? f.jobDescription : found.jobDescription ?? "",
      platform: f.platform || !found.platform || !(PLATFORMS as readonly string[]).includes(found.platform) ? f.platform : found.platform,
      deadline: f.deadline || !found.deadline ? f.deadline : found.deadline.slice(0, 10),
      jobPostUrls: f.jobPostUrls[0]?.trim() || !found.jobPostUrl ? f.jobPostUrls : [found.jobPostUrl, ...f.jobPostUrls.slice(1)],
    }));
  };

  const importFromLink = async () => {
    const url = form.jobPostUrls[0]?.trim();
    if (!url) {
      toast.error("Paste the job link first.");
      return;
    }
    setImporting(true);
    try {
      const job = await apiFetch<ImportedJob>("/api/applications/import-url", { method: "POST", json: { url } });
      fillEmpty(job);
      toast.success(job.source === "json-ld"
        ? "Filled the empty fields from the posting. Check them before saving."
        : "Only the page title was readable; fill in the rest by hand.");
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : "Could not read that page.");
    } finally {
      setImporting(false);
    }
  };

  const fillFromDescription = () => {
    const found = parsePastedPosting(form.jobDescription);
    if (!found.jobTitle && !found.companyName && !found.location) {
      toast.error("No title, company or place stated plainly in the text; fill them in by hand.");
      return;
    }
    fillEmpty(found);
    toast.success("Filled the empty fields from the pasted text. Check them before saving.");
  };

  const set =
    (field: keyof FormData) =>
    (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) =>
      setForm((f) => ({ ...f, [field]: e.target.value }));

  const setJobPostUrl = (i: number, value: string) =>
    setForm((f) => ({ ...f, jobPostUrls: f.jobPostUrls.map((u, j) => (j === i ? value : u)) }));

  const addJobPostUrl = () =>
    setForm((f) => (f.jobPostUrls.length >= MAX_JOB_POST_URLS ? f : { ...f, jobPostUrls: [...f.jobPostUrls, ""] }));

  const removeJobPostUrl = (i: number) =>
    setForm((f) => ({ ...f, jobPostUrls: f.jobPostUrls.filter((_, j) => j !== i) }));

  const toggleJobType = (t: string) =>
    setForm((f) => ({
      ...f,
      jobTypes: f.jobTypes.includes(t) ? f.jobTypes.filter((x) => x !== t) : [...f.jobTypes, t],
    }));

  const setContact = (i: number, field: keyof ContactRow, raw: string) => {
    const value = field === "phone" ? raw.replace(/[^0-9+\-()\s]/g, "") : raw;
    setForm((f) => ({ ...f, contacts: f.contacts.map((c, j) => (j === i ? { ...c, [field]: value } : c)) }));
  };

  const addContact = () =>
    setForm((f) => (f.contacts.length >= MAX_CONTACTS ? f : { ...f, contacts: [...f.contacts, { ...EMPTY_CONTACT }] }));

  const [calcOpen, setCalcOpen] = useState(false);

  const setExpectation = (
    patch: Partial<ExpectationForm> | ((e: ExpectationForm) => Partial<ExpectationForm>),
  ) =>
    setForm((f) => ({
      ...f,
      expectation: { ...f.expectation, ...(typeof patch === "function" ? patch(f.expectation) : patch) },
    }));

  const expectationAnswer = form.expectation.textEdited
    ? form.expectation.text
    : generatedExpectationText(form.expectation);

  const copyExpectation = async () => {
    try {
      await navigator.clipboard.writeText(expectationAnswer);
      toast.success("Answer copied");
    } catch {
      toast.error("Could not copy — select the text instead.");
    }
  };

  const applyCalculation = (v: CalculatorApply) => {
    setExpectation((e) => ({
      mode: v.answer.mode,
      currency: e.mode ? e.currency : form.salaryCurrency,
      period: v.answer.period,
      amount: editableAmount(v.amount),
      min: editableAmount(v.min),
      max: editableAmount(v.max),
      text: v.answer.text,
      textEdited: true,
      inputs: v.inputs,
      estimate: v.estimate,
    }));
    setCalcOpen(false);
  };

  const toggleDocument = (name: string) =>
    setForm((f) => {
      const documents = { ...f.documents };
      if (documents[name]) delete documents[name];
      else documents[name] = DEFAULT_DOCUMENT_FORMAT;
      return { ...f, documents };
    });

  const setDocumentFormat = (name: string, format: string) =>
    setForm((f) => ({ ...f, documents: { ...f.documents, [name]: format } }));

  const removeContact = (i: number) =>
    setForm((f) => ({ ...f, contacts: f.contacts.filter((_, j) => j !== i) }));

  const mainStatus = mainStatusOf(form.applicationStatus);
  const detailMethods = form.submissionMethods.filter((m) => SUBMISSION_DETAIL_METHODS.has(m));
  const isLinkMethod = detailMethods.length > 0 && detailMethods.every((m) => SUBMISSION_LINK_METHODS.has(m));
  const detailLabel = isLinkMethod
    ? "Application link"
    : detailMethods.some((m) => SUBMISSION_LINK_METHODS.has(m)) ? "Where / how / link" : "Where / how";

  const toggleSubmissionMethod = (method: string) =>
    setForm((f) => {
      const adding = !f.submissionMethods.includes(method);
      const submissionMethods = adding
        ? SUBMISSION_METHODS.filter((m) => m === method || f.submissionMethods.includes(m))
        : f.submissionMethods.filter((m) => m !== method);
      return {
        ...f,
        submissionMethods,
        contacts: adding && CONTACT_FIRST_METHODS.has(method) && f.contacts.length === 0 ? [{ ...EMPTY_CONTACT }] : f.contacts,
      };
    });

  const handlePlatformChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const platform = e.target.value;
    setForm((f) => ({
      ...f,
      platform,
      platformDetail: FACEBOOK_PLATFORMS.has(platform) ? f.platformDetail : "",
    }));
  };

  const reset = () => {
    setForm(application ? toForm(application) : EMPTY);
    setExistingAttachments(application?.attachments ?? []);
    setPendingFiles([]);
    setError("");
  };

  const handleFileAdd = (e: React.ChangeEvent<HTMLInputElement>) => {
    const incoming = Array.from(e.target.files ?? []);
    setPendingFiles((prev) => {
      const existingNames = new Set(prev.map((f) => f.name));
      return [...prev, ...incoming.filter((f) => !existingNames.has(f.name))];
    });
    e.target.value = "";
  };

  const removePending = (i: number) =>
    setPendingFiles((prev) => prev.filter((_, idx) => idx !== i));

  const removeExisting = (path: string) =>
    setExistingAttachments((prev) => prev.filter((p) => p !== path));

  const buildPayload = async () => {
    const amounts = form.salaryType === "fixed" ? [form.salaryFixed]
      : form.salaryType === "range" ? [form.salaryMin, form.salaryMax] : [];
    if (!amounts.every(isValidAmount)) {
      throw new Error("Salary must be a number such as 70000, 70,000 or 70K.");
    }
    if (form.salaryType === "range" && !isValidRange(form.salaryMin, form.salaryMax)) {
      throw new Error("The salary Min can't be higher than the Max.");
    }
    const exp = form.expectation;
    if (![exp.amount, exp.min, exp.max].every(isValidAmount)) {
      throw new Error("Your expected salary must be a number such as 48000, 48,000 or 48K.");
    }
    if (exp.mode === "range" && !isValidRange(exp.min, exp.max)) {
      throw new Error("Your expected Min can't be higher than the Max.");
    }
    const uploadedPaths: string[] = [];
    for (const file of pendingFiles) {
      const p = await uploadFile(file, form.companyName || "unknown");
      uploadedPaths.push(p);
    }
    const links = [...new Set(form.jobPostUrls.map((u) => u.trim()).filter(Boolean))];
    const contacts = cleanContacts(form.contacts);
    const attachments = [...existingAttachments, ...uploadedPaths];
    return {
      companyName: form.companyName,
      jobTitle: form.jobTitle,
      platform: form.platform || undefined,
      platformDetail: form.platformDetail || undefined,
      jobType: joinJobTypes(form.jobTypes),
      workplaceType: "",
      applicationStatus: form.applicationStatus,
      city: form.city.trim(),
      country: form.country.trim(),
      location: formatLocation({ city: form.city, country: form.country }),
      salaryType: form.salaryType,
      salaryCurrency: form.salaryCurrency,
      salaryFixed: form.salaryType === "fixed" ? parseAmount(form.salaryFixed) : null,
      salaryMin: form.salaryType === "range" ? parseAmount(form.salaryMin) : null,
      salaryMax: form.salaryType === "range" ? parseAmount(form.salaryMax) : null,
      salaryExpectation: form.expectation.mode
        ? {
            mode: form.expectation.mode,
            currency: form.expectation.currency,
            period: form.expectation.period,
            amount: ["amount", "negotiable"].includes(form.expectation.mode) ? parseAmount(form.expectation.amount) : null,
            min: form.expectation.mode === "range" ? parseAmount(form.expectation.min) : null,
            max: form.expectation.mode === "range" ? parseAmount(form.expectation.max) : null,
            text: (form.expectation.textEdited ? form.expectation.text : generatedExpectationText(form.expectation)).trim(),
            inputs: form.expectation.inputs,
            estimate: form.expectation.estimate,
          }
        : null,
      submissionMethods: form.submissionMethods,
      submissionDetail: detailMethods.length ? form.submissionDetail.trim() : "",
      contacts,
      contactNumber: contacts.find((c) => c.phone)?.phone ?? "",
      jobPostUrl: links[0] ?? "",
      additionalJobPostUrls: links.slice(1),
      jobDescription: form.jobDescription || undefined,
      appliedDate: form.appliedDate || undefined,
      followUpDate: form.followUpDate ? new Date(`${form.followUpDate}T12:00`).toISOString() : null,
      deadline: form.deadline ? new Date(`${form.deadline}T23:59`).toISOString() : null,
      priority: form.priority,
      notes: form.notes || undefined,
      ...(responseOptionsFor(form.applicationStatus).includes(form.responseStatus)
        ? {
            responseStatus: form.responseStatus,
            responseNote: form.responseNote.trim(),
            responseAt: form.responseAt ? new Date(`${form.responseAt}T12:00`).toISOString() : null,
          }
        : { responseStatus: null, responseNote: "", responseAt: null }),
      providedDocuments: PROVIDED_DOCUMENTS
        .filter((name) => form.documents[name])
        .map((name) => ({ name, format: form.documents[name] })),
      attachments,
    };
  };

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError("");
    setServerDuplicate(null);

    try {
      const payload = await buildPayload();
      const url = endpoint ?? (isEdit ? `/api/applications/${application!._id}` : "/api/applications");
      const method = isEdit ? (methodOverride ?? "PUT") : "POST";

      const saved = await apiFetch<Application>(url, { method, json: payload });
      onSaved(saved);
      toast.success("Application saved");
      onClose();
    } catch (err) {
      if (err instanceof ApiError && err.status === 409) {
        const existing = (err.body as { existing?: ServerDuplicate } | null)?.existing;
        if (existing) {
          setServerDuplicate(existing);
          return;
        }
      }
      setError(err instanceof Error ? err.message : "An error occurred.");
    } finally {
      setSaving(false);
    }
  };

  const saveAnyway = async () => {
    setServerDuplicate(null);
    setSaving(true);
    setError("");
    try {
      const payload = await buildPayload();
      const saved = await apiFetch<Application>("/api/applications", {
        method: "POST",
        json: { ...payload, force: true },
      });
      onSaved(saved);
      toast.success("Application saved");
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "An error occurred.");
    } finally {
      setSaving(false);
    }
  };

  const title = isEdit ? "Edit Application" : "New Job Application";
  const isFbPlatform = FACEBOOK_PLATFORMS.has(form.platform);
  const fbDetailLabel =
    form.platform === "Facebook Page" ? "Page URL / Name" : "Group URL / Name";
  const fbDetailPlaceholder =
    form.platform === "Facebook Page" ? "e.g. Tech Jobs BD" : "e.g. Remote Jobs Group";

  const submissionMethodField = (
    <SubmissionMethodPicker
      label={mainStatus === SUBMITTED_STATUS ? "Submitted via" : "Applied through"}
      value={form.submissionMethods}
      onToggle={toggleSubmissionMethod}
    />
  );

  const submissionDetailField = detailMethods.length ? (
    <Field label={detailLabel}>
      {(id) => (
        <input
          id={id}
          type={isLinkMethod ? "url" : "text"}
          className={inputCls}
          maxLength={300}
          placeholder={SUBMISSION_DETAIL_HINTS[detailMethods[0]] ?? ""}
          value={form.submissionDetail}
          onChange={set("submissionDetail")}
        />
      )}
    </Field>
  ) : null;

  const submissionFields = (
    <>
      {submissionMethodField}
      {submissionDetailField}
    </>
  );

  return (
    <Modal open={open} onClose={onClose} title={title} onRequestClose={() => !dirty || confirmDiscard()}>
      <form onSubmit={save}>
        <div className="max-h-[65vh] space-y-3 overflow-y-auto px-5 py-4">
          {/* Row 1 */}
          <div className="grid grid-cols-2 gap-3">
            <Field label="Company Name *">
              {(id) => (
                <input
                  id={id}
                  className={inputCls}
                  placeholder="e.g. Google"
                  value={form.companyName}
                  onChange={set("companyName")}
                  required
                />
              )}
            </Field>
            <Field label="Job Title *">
              {(id) => (
                <input
                  id={id}
                  className={inputCls}
                  placeholder="e.g. Software Engineer"
                  value={form.jobTitle}
                  onChange={set("jobTitle")}
                  required
                />
              )}
            </Field>
          </div>

          {/* Row 2 */}
          <div className="grid grid-cols-2 gap-3">
            <Field label="Status">
              {(id) => (
                <select
                  id={id}
                  className={inputCls}
                  value={mainStatus}
                  onChange={(e) => {
                    const main = e.target.value;
                    setForm((f) => ({ ...f, applicationStatus: composeStatus(main, stageOf(f.applicationStatus)) }));
                  }}
                >
                  {MAIN_STATUSES.map((s) => (
                    <option key={s} value={s}>{s === ACTIVE_GROUP ? "Active (in process)" : s}</option>
                  ))}
                </select>
              )}
            </Field>
            <Field label="Found on">
              {(id) => (
                <select id={id} className={inputCls} value={form.platform} onChange={handlePlatformChange}>
                  <option value="">Select platform</option>
                  {PLATFORMS.map((p) => (
                    <option key={p}>{p}</option>
                  ))}
                </select>
              )}
            </Field>
          </div>

          {mainStatus === ACTIVE_GROUP && (
            <div className="surface-muted rounded-md border p-3">
              <Field label="Stage">
                {(id) => (
                  <select
                    id={id}
                    className={inputCls}
                    value={stageOf(form.applicationStatus)}
                    onChange={(e) => {
                      const stage = e.target.value;
                      setForm((f) => ({ ...f, applicationStatus: composeStatus(ACTIVE_GROUP, stage) }));
                    }}
                  >
                    {ACTIVE_STAGES.map((st) => (
                      <option key={st} value={st}>{st}</option>
                    ))}
                  </select>
                )}
              </Field>
            </div>
          )}

          {mainStatus === SUBMITTED_STATUS && (
            <div className="surface-muted space-y-2 rounded-md border p-3">
              {submissionFields}
            </div>
          )}

          {responseOptions.length > 0 && (
            <div className="surface-muted space-y-2 rounded-md border p-3">
              <div className="grid grid-cols-2 gap-3">
                <Field label={isOffer ? "Offer status" : "Feedback"}>
                  {(id) => (
                  <select
                    id={id}
                    className={inputCls}
                    value={responseValue}
                    onChange={(e) => {
                      const value = e.target.value;
                      setForm((f) => ({
                        ...f,
                        responseStatus: value,
                        responseAt: value && !f.responseAt ? new Date().toLocaleDateString("en-CA") : f.responseAt,
                      }));
                    }}
                  >
                    <option value="">—</option>
                    {responseOptions.map((r) => (
                      <option key={r}>{r}</option>
                    ))}
                  </select>
                  )}
                </Field>
                <Field label={isOffer ? "As of" : "Feedback received"}>
                  {(id) => (
                    <input
                      id={id}
                      type="date"
                      className={inputCls}
                      value={form.responseAt}
                      disabled={!responseValue}
                      onChange={set("responseAt")}
                    />
                  )}
                </Field>
              </div>
              {responseValue && (
                <textarea
                  className={inputCls}
                  rows={2}
                  maxLength={1000}
                  aria-label={isOffer ? "Offer note" : "Feedback note"}
                  placeholder={isOffer
                    ? "e.g. €75K base + bonus, start 1 Jan, answer by Friday"
                    : responseValue === WARM_LEAD_FEEDBACK
                      ? "e.g. Liked my profile, will reach out about future openings"
                      : "What did they say?"}
                  value={form.responseNote}
                  onChange={set("responseNote")}
                />
              )}
            </div>
          )}

          {/* Facebook page/group detail */}
          {isFbPlatform && (
            <Field label={fbDetailLabel}>
              {(id) => (
                <input
                  id={id}
                  className={inputCls}
                  placeholder={fbDetailPlaceholder}
                  value={form.platformDetail}
                  onChange={set("platformDetail")}
                />
              )}
            </Field>
          )}

          {/* Row 3 — Job type */}
          <Field label="Job Type">
            <div className="flex flex-wrap gap-1.5">
              {JOB_TYPES.map((t) => {
                const on = form.jobTypes.includes(t);
                return (
                  <button
                    key={t}
                    type="button"
                    aria-pressed={on}
                    onClick={() => toggleJobType(t)}
                    className={`rounded-full border px-3 py-1 text-xs transition ${
                      on
                        ? "border-[var(--primary)] bg-[var(--primary)] text-white"
                        : "hover:bg-[var(--surface-2)]"
                    }`}
                  >
                    {t}
                  </button>
                );
              })}
            </div>
          </Field>

          {/* Row 4 — Location: city + country */}
          <div className="grid grid-cols-2 gap-3">
            <Field label="City">
              {(id) => (
                <input
                  id={id}
                  className={inputCls}
                  placeholder="e.g. London"
                  value={form.city}
                  onChange={set("city")}
                />
              )}
            </Field>
            <Field label="Country">
              {(id) => (
                <input
                  id={id}
                  className={inputCls}
                  placeholder="e.g. United Kingdom"
                  value={form.country}
                  onChange={set("country")}
                />
              )}
            </Field>
          </div>

          {/* Row 5 — Salary */}
          <Field label="Salary">
            <div className="flex flex-wrap items-center gap-2">
              {/* Salary type toggle */}
              <div className="flex overflow-hidden rounded-md border shrink-0">
                {SALARY_TYPES.map((t, i) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setForm((f) => ({ ...f, salaryType: t }))}
                    className={`whitespace-nowrap px-3 py-1.5 text-xs transition ${i > 0 ? "border-l" : ""} ${form.salaryType === t ? "bg-[var(--primary)] text-white" : "hover:bg-[var(--surface-2)]"}`}
                  >
                    {SALARY_TYPE_LABELS[t]}
                  </button>
                ))}
              </div>

              {/* Currency icons */}
              {hasSalaryAmount(form.salaryType) && (
                <div className="flex overflow-hidden rounded-md border shrink-0">
                  {CURRENCIES.map((c, i) => (
                    <button
                      key={c.code}
                      type="button"
                      title={c.code}
                      onClick={() => setForm((f) => ({ ...f, salaryCurrency: c.code }))}
                      className={`w-8 py-1.5 text-sm transition ${i > 0 ? "border-l" : ""} ${form.salaryCurrency === c.code ? "bg-[var(--primary)] text-white" : "hover:bg-[var(--surface-2)]"}`}
                    >
                      {c.symbol}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Amount inputs */}
            {form.salaryType === "fixed" && (
              <input
                type="text"
                aria-label="Salary amount"
                className={`${inputCls} mt-2 ${isValidAmount(form.salaryFixed) ? "" : "border-[var(--danger)]"}`}
                placeholder="Amount, e.g. 70K"
                value={form.salaryFixed}
                onChange={set("salaryFixed")}
              />
            )}
            {form.salaryType === "range" && (
              <div className="mt-2 grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-2">
                <input
                  type="text"
                  aria-label="Minimum salary"
                  className={`${inputCls} ${isValidAmount(form.salaryMin) ? "" : "border-[var(--danger)]"}`}
                  placeholder="Min, e.g. 70K"
                  value={form.salaryMin}
                  onChange={set("salaryMin")}
                />
                <span className="text-muted text-sm">—</span>
                <input
                  type="text"
                  aria-label="Maximum salary"
                  className={`${inputCls} ${isValidAmount(form.salaryMax) && isValidRange(form.salaryMin, form.salaryMax) ? "" : "border-[var(--danger)]"}`}
                  placeholder="Max, e.g. 90K"
                  value={form.salaryMax}
                  onChange={set("salaryMax")}
                />
              </div>
            )}
          </Field>

          <Field label="My expectation">
            <div className="flex flex-wrap items-center gap-2">
              <div className="flex overflow-hidden rounded-md border shrink-0">
                {EXPECTATION_MODES.map((m, i) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() =>
                      setExpectation((e) => ({
                        mode: e.mode === m ? "" : m,
                        currency: e.mode ? e.currency : form.salaryCurrency,
                      }))
                    }
                    className={`whitespace-nowrap px-3 py-1.5 text-xs transition ${i > 0 ? "border-l" : ""} ${form.expectation.mode === m ? "bg-[var(--primary)] text-white" : "hover:bg-[var(--surface-2)]"}`}
                  >
                    {EXPECTATION_MODE_LABELS[m]}
                  </button>
                ))}
              </div>
              {form.expectation.mode && form.expectation.mode !== "ask-budget" && (
                <>
                  <div className="flex overflow-hidden rounded-md border shrink-0">
                    {CURRENCIES.map((c, i) => (
                      <button
                        key={c.code}
                        type="button"
                        title={c.code}
                        onClick={() => setExpectation({ currency: c.code })}
                        className={`w-8 py-1.5 text-sm transition ${i > 0 ? "border-l" : ""} ${form.expectation.currency === c.code ? "bg-[var(--primary)] text-white" : "hover:bg-[var(--surface-2)]"}`}
                      >
                        {c.symbol}
                      </button>
                    ))}
                  </div>
                  <select
                    aria-label="Expectation period"
                    className="surface rounded-md border px-2 py-1.5 text-xs"
                    value={form.expectation.period}
                    onChange={(e) => setExpectation({ period: e.target.value as SalaryPeriod })}
                  >
                    <option value="year">per year</option>
                    <option value="month">per month</option>
                  </select>
                </>
              )}
              <button
                type="button"
                onClick={() => setCalcOpen(true)}
                className="ml-auto inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1.5 text-xs transition hover:bg-[var(--surface-2)]"
              >
                <Calculator size={13} /> Calculate
              </button>
            </div>

            {(form.expectation.mode === "amount" || form.expectation.mode === "negotiable") && (
              <input
                type="text"
                aria-label="Expected salary"
                className={`${inputCls} mt-2 ${isValidAmount(form.expectation.amount) ? "" : "border-[var(--danger)]"}`}
                placeholder={form.expectation.mode === "negotiable" ? "Around (optional), e.g. 48K" : "e.g. 48K"}
                value={form.expectation.amount}
                onChange={(e) => setExpectation({ amount: e.target.value })}
              />
            )}
            {form.expectation.mode === "range" && (
              <div className="mt-2 grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-2">
                <input
                  type="text"
                  aria-label="Expected minimum"
                  className={`${inputCls} ${isValidAmount(form.expectation.min) ? "" : "border-[var(--danger)]"}`}
                  placeholder="Min, e.g. 46K"
                  value={form.expectation.min}
                  onChange={(e) => setExpectation({ min: e.target.value })}
                />
                <span className="text-muted text-sm">—</span>
                <input
                  type="text"
                  aria-label="Expected maximum"
                  className={`${inputCls} ${isValidAmount(form.expectation.max) && isValidRange(form.expectation.min, form.expectation.max) ? "" : "border-[var(--danger)]"}`}
                  placeholder="Max, e.g. 50K"
                  value={form.expectation.max}
                  onChange={(e) => setExpectation({ max: e.target.value })}
                />
              </div>
            )}

            {form.expectation.mode && (
              <div className="mt-2">
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    aria-label="Answer to paste"
                    maxLength={500}
                    className={inputCls}
                    value={expectationAnswer}
                    onChange={(e) => setExpectation({ text: e.target.value, textEdited: true })}
                  />
                  <button
                    type="button"
                    onClick={copyExpectation}
                    disabled={!expectationAnswer}
                    aria-label="Copy answer"
                    className="shrink-0 rounded-md border p-2 transition hover:bg-[var(--surface-2)] disabled:opacity-40"
                  >
                    <Copy size={14} />
                  </button>
                </div>
                <p className="text-muted mt-1 text-[11px]">
                  The answer to paste when a form or recruiter asks for your expectations.
                  {form.expectation.textEdited && (
                    <button
                      type="button"
                      onClick={() => setExpectation({ textEdited: false })}
                      className="ml-1 underline"
                    >
                      Reset to match the fields
                    </button>
                  )}
                </p>
              </div>
            )}
          </Field>

          {calcOpen && (
            <SalaryExpectationModal
              onClose={() => setCalcOpen(false)}
              onApply={applyCalculation}
              currency={form.expectation.mode ? form.expectation.currency : form.salaryCurrency}
              posted={{
                salaryType: form.salaryType,
                salaryFixed: parseAmount(form.salaryFixed),
                salaryMin: parseAmount(form.salaryMin),
                salaryMax: parseAmount(form.salaryMax),
              }}
              postedLabel={formatSalary({
                salaryType: form.salaryType,
                salaryCurrency: form.salaryCurrency,
                salaryFixed: parseAmount(form.salaryFixed) ?? undefined,
                salaryMin: parseAmount(form.salaryMin) ?? undefined,
                salaryMax: parseAmount(form.salaryMax) ?? undefined,
              })}
              role={{
                jobTitle: form.jobTitle,
                companyName: form.companyName,
                location: formatLocation({ city: form.city, country: form.country }),
                jobDescription: form.jobDescription,
              }}
              initial={{
                mode: form.expectation.mode || "amount",
                currency: form.expectation.currency,
                period: form.expectation.period,
                inputs: form.expectation.inputs,
                estimate: form.expectation.estimate,
              }}
            />
          )}

          {/* Row 6 — Priority + how the application was made */}
          <div className="grid grid-cols-2 gap-3">
            <Field label="Priority">
              {(id) => (
                <select id={id} className={inputCls} value={form.priority} onChange={set("priority")}>
                  <option>Low</option>
                  <option>Medium</option>
                  <option>High</option>
                </select>
              )}
            </Field>
          </div>

          {mainStatus !== SUBMITTED_STATUS && (
            <div className="space-y-2">
              {submissionMethodField}
              {submissionDetailField}
            </div>
          )}

          {/* Row 7 — dates */}
          <div className="grid grid-cols-2 gap-3">
            <Field label="Applied Date & Time">
              {(id) => (
                <input
                  id={id}
                  type="datetime-local"
                  className={inputCls}
                  value={form.appliedDate}
                  onChange={set("appliedDate")}
                />
              )}
            </Field>
            <Field label="Follow-up date">
              {(id) => (
                <input
                  id={id}
                  type="date"
                  className={inputCls}
                  value={form.followUpDate}
                  onChange={set("followUpDate")}
                />
              )}
            </Field>
            <Field label="Application deadline">
              {(id) => (
                <input
                  id={id}
                  type="date"
                  className={inputCls}
                  value={form.deadline}
                  onChange={set("deadline")}
                />
              )}
            </Field>
          </div>

          {/* Contacts */}
          <div>
            <div className="mb-1 flex items-center justify-between">
              <span className="text-xs font-medium">Contacts</span>
              <button
                type="button"
                onClick={addContact}
                disabled={form.contacts.length >= MAX_CONTACTS}
                className="inline-flex items-center gap-1 rounded-md border px-2 py-1 text-xs transition hover:bg-[var(--surface-2)] disabled:opacity-40"
              >
                <Plus size={12} /> Add contact
              </button>
            </div>
            {form.contacts.length === 0 ? (
              <p className="text-muted text-xs">
                Add the recruiter, reference person or hiring manager you dealt with directly.
              </p>
            ) : (
              <div className="space-y-2">
                {form.contacts.map((c, i) => (
                  <div key={i} className="surface-muted relative rounded-md border p-3 pr-10">
                    <button
                      type="button"
                      onClick={() => removeContact(i)}
                      title="Remove contact"
                      aria-label="Remove contact"
                      className="absolute right-2 top-2 rounded-md p-1 transition hover:bg-[var(--surface-2)]"
                    >
                      <X size={14} />
                    </button>
                    <div className="grid grid-cols-2 gap-2">
                      <select
                        className={inputCls}
                        aria-label="Contact role"
                        value={c.role}
                        onChange={(e) => setContact(i, "role", e.target.value)}
                      >
                        <option value="">Role</option>
                        {CONTACT_ROLES.map((role) => (
                          <option key={role}>{role}</option>
                        ))}
                      </select>
                      <input
                        className={inputCls}
                        aria-label="Contact name"
                        placeholder="Name"
                        maxLength={120}
                        value={c.name}
                        onChange={(e) => setContact(i, "name", e.target.value)}
                      />
                      <input
                        type="email"
                        className={inputCls}
                        aria-label="Contact email"
                        placeholder="Email"
                        maxLength={200}
                        value={c.email}
                        onChange={(e) => setContact(i, "email", e.target.value)}
                      />
                      <input
                        className={inputCls}
                        aria-label="Contact phone"
                        placeholder="+44 7700 900000"
                        inputMode="tel"
                        maxLength={40}
                        value={c.phone}
                        onChange={(e) => setContact(i, "phone", e.target.value)}
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <Field label="Job Post URL">
            <div className="space-y-2">
              {form.jobPostUrls.map((url, i) => (
                <div key={i} className="flex items-center gap-2">
                  <input
                    type="url"
                    aria-label={i === 0 ? "Job post URL" : `Job post URL ${i + 1}`}
                    className={inputCls}
                    placeholder={i === 0 ? "https://..." : "Another link, e.g. the company careers page"}
                    value={url}
                    onChange={(e) => setJobPostUrl(i, e.target.value)}
                  />
                  {i === 0 && importAllowed && (
                    <button
                      type="button"
                      onClick={importFromLink}
                      disabled={importing || !url.trim()}
                      title="Read the posting and fill the empty fields"
                      className="btn-secondary shrink-0 rounded-md px-2.5 py-2 text-xs disabled:opacity-40"
                    >
                      {importing ? "Reading…" : "Import"}
                    </button>
                  )}
                  {i === 0 ? (
                    <button
                      type="button"
                      onClick={addJobPostUrl}
                      disabled={form.jobPostUrls.length >= MAX_JOB_POST_URLS}
                      title="Add another link"
                      aria-label="Add another link"
                      className="shrink-0 rounded-md border p-2 transition hover:bg-[var(--surface-2)] disabled:opacity-40"
                    >
                      <Plus size={14} />
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => removeJobPostUrl(i)}
                      title="Remove link"
                      aria-label="Remove link"
                      className="shrink-0 rounded-md border p-2 transition hover:bg-[var(--surface-2)]"
                    >
                      <X size={14} />
                    </button>
                  )}
                </div>
              ))}
            </div>
          </Field>

          {/* Job description — the text AI tailoring reads when generating for this job. */}
          <Field label="Job description">
            {(id) => (
              <>
                <textarea
                  id={id}
                  className={inputCls}
                  rows={4}
                  maxLength={24000}
                  placeholder="Paste the job posting here. Documents generated for this application are tailored against it."
                  value={form.jobDescription}
                  onChange={set("jobDescription")}
                />
                <div className="mt-1 flex flex-wrap items-center justify-between gap-2">
                  <p className="text-muted text-[11px]">
                    {form.jobDescription.trim()
                      ? form.jobDescription.length.toLocaleString() + " characters"
                      : "Optional, but tailoring is much better with it."}
                  </p>
                  {importAllowed && form.jobDescription.trim().length > 20 && (!form.companyName.trim() || !form.jobTitle.trim()) && (
                    <button type="button" onClick={fillFromDescription} className="text-primary text-[11px] hover:underline">
                      Fill company, title and place from this text
                    </button>
                  )}
                </div>
              </>
            )}
          </Field>

          {/* Notes */}
          <Field label="Notes">
            {(id) => (
              <textarea
                id={id}
                className={inputCls}
                rows={2}
                placeholder="Any notes..."
                value={form.notes}
                onChange={set("notes")}
              />
            )}
          </Field>

          {/* Documents provided */}
          <div>
            <p className="mb-1 text-xs font-medium">Documents provided</p>
            <div className="grid gap-x-4 gap-y-1.5 sm:grid-cols-2">
              {PROVIDED_DOCUMENTS.map((name) => {
                const format = form.documents[name];
                return (
                  <div key={name} className="flex items-center gap-2">
                    <label className="flex min-w-0 flex-1 cursor-pointer items-center gap-2 text-sm">
                      <input
                        type="checkbox"
                        checked={Boolean(format)}
                        onChange={() => toggleDocument(name)}
                        className="accent-[var(--primary)]"
                      />
                      <span className="truncate">{name}</span>
                    </label>
                    <select
                      aria-label={`${name} format`}
                      value={format ?? DEFAULT_DOCUMENT_FORMAT}
                      disabled={!format}
                      onChange={(e) => setDocumentFormat(name, e.target.value)}
                      className="w-28 shrink-0 rounded-md border px-2 py-1 text-xs focus:outline-none focus:ring-1 focus:ring-[var(--primary)] disabled:opacity-40"
                    >
                      {DOCUMENT_FORMATS.map((fmt) => (
                        <option key={fmt}>{fmt}</option>
                      ))}
                    </select>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Attachments */}
          <div className="border-t pt-3">
            <p className="mb-2 text-xs font-medium">Attachments</p>

            {existingAttachments.length > 0 && (
              <div className="mb-2 space-y-1">
                <p className="text-muted text-xs">Saved files</p>
                {existingAttachments.map((p) => (
                  <div
                    key={p}
                    className="surface-muted flex items-center gap-2 rounded-md px-3 py-1.5 text-sm"
                  >
                    <FileTypeIcon name={fileName(p)} />
                    <span className="flex-1 truncate text-xs">{fileName(p)}</span>
                    <button
                      type="button"
                      onClick={() => removeExisting(p)}
                      aria-label={`Remove ${fileName(p)}`}
                      className="text-muted hover:text-[var(--danger)]"
                    >
                      <X size={13} aria-hidden="true" />
                    </button>
                  </div>
                ))}
              </div>
            )}

            {pendingFiles.length > 0 && (
              <div className="mb-2 space-y-1">
                <p className="text-muted text-xs">Pending upload</p>
                {pendingFiles.map((file, i) => (
                  <div
                    key={i}
                    className="surface-muted flex items-center gap-2 rounded-md px-3 py-1.5 text-sm"
                  >
                    <FileTypeIcon name={file.name} />
                    <span className="flex-1 truncate text-xs">{file.name}</span>
                    <span className="text-muted shrink-0 text-xs">{fmtSize(file.size)}</span>
                    <button
                      type="button"
                      onClick={() => removePending(i)}
                      aria-label={`Remove ${file.name}`}
                      className="text-muted hover:text-[var(--danger)]"
                    >
                      <X size={13} aria-hidden="true" />
                    </button>
                  </div>
                ))}
              </div>
            )}

            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="flex items-center gap-1.5 rounded-md border px-3 py-1.5 text-sm transition hover:bg-[var(--surface-2)]"
            >
              <Plus size={14} aria-hidden="true" />
              Add files
            </button>
            <p className="text-muted mt-1 text-[11px]">Up to {MAX_ATTACHMENT_LABEL} per file.</p>
            <input
              ref={fileInputRef}
              type="file"
              multiple
              className="hidden"
              aria-label="Add attachments"
              accept="image/*,.pdf,.xlsx,.xls,.doc,.docx,.csv,.txt,.pptx,.ppt"
              onChange={handleFileAdd}
            />
          </div>

          {warmLeads.length > 0 && (
            <div className="status-offer rounded-md px-3 py-2 text-sm">
              <strong>Warm lead:</strong> {warmLeads[0].companyName} turned you down for{" "}
              <em>{warmLeads[0].jobTitle}</em> but asked to stay in touch
              {warmLeads[0].contacts?.[0]?.name ? ` — your contact there is ${warmLeads[0].contacts[0].name}` : ""}.
            </div>
          )}

          {/* Client-side duplicate warning (live as user types) */}
          {duplicateWarnings.length > 0 && !serverDuplicate && (
            <div className="alert alert-warning" role="status">
              <p>
                <strong>Possible duplicate:</strong> You already have {duplicateWarnings.length}{" "}
                application{duplicateWarnings.length > 1 ? "s" : ""} for{" "}
                <em>{form.jobTitle}</em> at <em>{form.companyName}</em>. You can still save.
              </p>
            </div>
          )}

          {/* Server-confirmed 409 duplicate */}
          {serverDuplicate && (
            <div className="alert alert-warning" role="alert">
              <div>
                <p className="font-medium">Duplicate confirmed by server</p>
                <p className="mt-0.5 text-xs">
                  Existing: <strong>{serverDuplicate.companyName}</strong> —{" "}
                  {serverDuplicate.jobTitle}
                  {serverDuplicate.appliedDate &&
                    ` · applied ${new Date(serverDuplicate.appliedDate).toLocaleDateString("en-GB")}`}
                  {" "}· {serverDuplicate.applicationStatus}
                </p>
                <div className="mt-2 flex gap-2">
                  <button
                    type="button"
                    onClick={saveAnyway}
                    disabled={saving}
                    className="btn-primary rounded-md px-3 py-1 text-xs disabled:opacity-60"
                  >
                    Save anyway
                  </button>
                  <button
                    type="button"
                    onClick={() => setServerDuplicate(null)}
                    className="btn-secondary rounded-md px-3 py-1 text-xs"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            </div>
          )}

          {error && <p className="text-danger text-sm" role="alert">{error}</p>}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end gap-2 border-t px-5 py-4">
          <button
            type="button"
            onClick={reset}
            className="btn-secondary rounded-md px-4 py-2 text-sm"
          >
            Reset
          </button>
          <button
            type="submit"
            disabled={saving}
            className="btn-primary rounded-md px-4 py-2 text-sm disabled:opacity-60"
          >
            {saving ? "Saving…" : isEdit ? "Update Application" : "Save Application"}
          </button>
        </div>
      </form>
    </Modal>
  );
}
