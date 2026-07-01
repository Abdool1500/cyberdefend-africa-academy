import { z } from "zod";

export const generalSettingsSchema = z.object({
  siteName: z.string().trim().min(1, "Site name is required"),
  tagline: z.string().trim().optional(),
  contactEmail: z.string().trim().email("Enter a valid email").optional().or(z.literal("")),
  contactPhone: z.string().trim().optional(),
  twitterUrl: z.string().trim().optional(),
  linkedinUrl: z.string().trim().optional(),
  instagramUrl: z.string().trim().optional(),
  facebookUrl: z.string().trim().optional(),
  maintenanceMode: z.boolean(),
});

export type GeneralSettings = z.infer<typeof generalSettingsSchema>;

export const testimonialSchema = z.object({
  id: z.string(),
  name: z.string().trim().min(1, "Name is required"),
  role: z.string().trim().min(1, "Role is required"),
  quote: z.string().trim().min(1, "Quote is required"),
});

export type Testimonial = z.infer<typeof testimonialSchema>;

export const faqSchema = z.object({
  id: z.string(),
  question: z.string().trim().min(1, "Question is required"),
  answer: z.string().trim().min(1, "Answer is required"),
});

export type Faq = z.infer<typeof faqSchema>;
