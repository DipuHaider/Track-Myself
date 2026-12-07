export type PastedPosting = { jobTitle: string; companyName: string; location: string };

const LABELLED: { key: keyof PastedPosting; re: RegExp }[] = [
  { key: "jobTitle", re: /^(?:job\s*title|position|role|stellenbezeichnung|stellentitel|titel)\s*[:–-]\s*(.{2,150})$/i },
  { key: "companyName", re: /^(?:company|employer|organi[sz]ation|unternehmen|arbeitgeber|firma)\s*[:–-]\s*(.{2,120})$/i },
  { key: "location", re: /^(?:location|place|city|standort|arbeitsort|einsatzort|ort)\s*[:–-]\s*(.{2,120})$/i },
];

const SENTENCE = /[.!?]$|\b(we|you|our|wir|du|sie|ihr)\b/i;

/* Fills what a pasted job ad states plainly: "Company: …" style labels, or
   the header block job boards put on top when copied ("Frontend Developer" /
   "Beispiel GmbH · Hamburg, Germany (Hybrid)"). Anything it is unsure about
   stays empty for the person to type; it never guesses from the body text. */
export function parsePastedPosting(raw: string): PastedPosting {
  const lines = (raw ?? "").replace(/\r/g, "").split("\n").map((l) => l.replace(/\s+/g, " ").trim()).filter(Boolean);
  const out: PastedPosting = { jobTitle: "", companyName: "", location: "" };

  for (const line of lines.slice(0, 60)) {
    for (const { key, re } of LABELLED) {
      const m = line.match(re);
      if (m && !out[key]) out[key] = m[1].trim();
    }
  }

  const [first, second] = lines;
  if (!out.jobTitle && first && first.length <= 120 && !SENTENCE.test(first) && !first.includes(":")) {
    out.jobTitle = first;
  }
  if (second && second.length <= 140 && !second.includes(":") && !SENTENCE.test(second)) {
    const parts = second.split(/\s+[·•|]\s+/).map((p) => p.trim()).filter(Boolean);
    if (parts.length >= 2) {
      if (!out.companyName) out.companyName = parts[0];
      if (!out.location) out.location = parts[1].replace(/\s*\((?:on-?site|hybrid|remote)\)\s*$/i, "").trim();
    }
  }
  if (!out.companyName && out.jobTitle) {
    const at = out.jobTitle.match(/^(.{2,80}?)\s+(?:at|bei|@)\s+(.{2,80})$/i);
    if (at) {
      out.jobTitle = at[1].trim();
      out.companyName = at[2].trim();
    }
  }
  return {
    jobTitle: out.jobTitle.slice(0, 300),
    companyName: out.companyName.slice(0, 200),
    location: out.location.slice(0, 200),
  };
}
