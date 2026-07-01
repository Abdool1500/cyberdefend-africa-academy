import { z } from "zod";

export const courseSchema = z.object({
  slug: z
    .string()
    .min(2, "Slug is required")
    .regex(/^[a-z0-9-]+$/, "Lowercase letters, numbers, and hyphens only"),
  title: z.string().min(2, "Title is required"),
  tagline: z.string().optional(),
  description: z.string().optional(),
  duration: z.string().optional(),
  level: z.string().optional(),
  certificateName: z.string().optional(),
});
export type CourseInput = z.infer<typeof courseSchema>;

export const offeringSchema = z.object({
  semester: z.string().min(2, "Semester is required"),
  credits: z.coerce.number().int().min(1).max(30),
  capacity: z.coerce.number().int().min(1).optional(),
  status: z.enum(["open", "closed", "in_progress", "completed"]),
  startsOn: z.string().optional(),
  endsOn: z.string().optional(),
});
export type OfferingInput = z.infer<typeof offeringSchema>;
