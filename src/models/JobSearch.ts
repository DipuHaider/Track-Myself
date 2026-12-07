import mongoose, { Schema, type InferSchemaType } from "mongoose";

import {
  ADZUNA_COUNTRIES, EMPLOYMENT_TYPES, JOB_SOURCES, POSTING_LANGUAGES, SEARCH_FREQUENCIES, SENIORITY_LEVELS,
} from "@/lib/jobs/constants";

const JobSearchSchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    name: { type: String, required: true, trim: true, maxlength: 80 },
    keywords: { type: String, required: true, trim: true, maxlength: 200 },
    roles: { type: [String], default: [] },
    employmentTypes: { type: [String], enum: [...EMPLOYMENT_TYPES], default: [] },
    seniority: { type: [String], enum: [...SENIORITY_LEVELS], default: [] },
    languages: { type: [String], enum: [...POSTING_LANGUAGES], default: [] },
    excludeAgencies: { type: Boolean, default: false },
    skilledOnly: { type: Boolean, default: false },
    adzunaCountry: { type: String, enum: [...ADZUNA_COUNTRIES], default: "de" },
    frequency: { type: String, enum: [...SEARCH_FREQUENCIES], default: "daily" },
    weekday: { type: Number, min: 0, max: 6, default: 1 },
    location: { type: String, trim: true, maxlength: 120, default: "" },
    radiusKm: { type: Number, min: 0, max: 200, default: 25 },
    remote: { type: Boolean, default: false },
    sources: { type: [String], enum: [...JOB_SOURCES], default: ["ba", "adzuna"] },
    maxAgeDays: { type: Number, min: 1, max: 14, default: 3 },
    excludeCompanies: { type: [String], default: [] },
    extensionUrls: { type: [String], default: [] },
    active: { type: Boolean, default: true },
    lastRunAt: { type: Date, default: null },
    lastRunSummary: { type: Schema.Types.Mixed, default: null },
  },
  { timestamps: true },
);

JobSearchSchema.index({ userId: 1, active: 1 });

export type JobSearchDocument = InferSchemaType<typeof JobSearchSchema>;

export default mongoose.models.JobSearch ||
  mongoose.model<JobSearchDocument>("JobSearch", JobSearchSchema);
