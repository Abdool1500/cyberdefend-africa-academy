import { z } from "zod";

export const experienceEntrySchema = z.object({
  title: z.string().min(1, "Required"),
  company: z.string().min(1, "Required"),
  years: z.string().min(1, "Required"),
});

export const personalInfoSchema = z.object({
  fullName: z.string().min(2, "Enter your full name"),
  phone: z.string().optional(),
  address: z.string().optional(),
  emergencyContactName: z.string().optional(),
  emergencyContactPhone: z.string().optional(),
  skills: z.array(z.string()),
  experience: z.array(experienceEntrySchema),
});
export type PersonalInfoInput = z.infer<typeof personalInfoSchema>;
