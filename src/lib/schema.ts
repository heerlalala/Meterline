import { z } from "zod";
import { getModel } from "@/data/models";
import { QUALITIES, TASKS } from "./types";

export const WorkloadLineSchema = z.object({
  id: z.string().min(1).max(40),
  label: z.string().trim().min(1).max(60),
  modelId: z.string().refine((id) => !!getModel(id), "Unknown model"),
  requestsPerMonth: z.number().int().min(1).max(10_000_000_000),
  inputTokens: z.number().int().min(1).max(2_000_000),
  outputTokens: z.number().int().min(1).max(500_000),
  task: z.enum(TASKS),
  quality: z.enum(QUALITIES),
  prefixSharePct: z.number().min(0).max(100),
  batchSharePct: z.number().min(0).max(100),
});
export const ReportRequestSchema = z.object({ lines: z.array(WorkloadLineSchema).min(1).max(6) });

export const LeadSchema = z.object({
  reportId: z.string().min(4).max(40),
  email: z.string().trim().toLowerCase().email().max(200),
  company: z.string().trim().max(120).optional().default(""),
  role: z.string().trim().max(80).optional().default(""),
  spendBand: z.enum(["<1k", "1k-10k", "10k-50k", "50k+", ""]).optional().default(""),
  kind: z.enum(["report", "price_alert", "call"]),
  website: z.string().max(200).optional().default(""), // honeypot: real users leave this empty
});
export type Lead = z.infer<typeof LeadSchema>;
