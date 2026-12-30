import { z } from "zod";

// Client-safe schema shared by the contact form and its server function.
export const contactSchema = z.object({
  name: z.string().trim().min(1).max(100),
  email: z.string().trim().toLowerCase().email().max(255),
  message: z.string().trim().min(10).max(3000),
  lang: z.enum(["en", "de"]).catch("en"),
  // Hidden field people leave empty; bots tend to fill it.
  website: z.string().max(200).default(""),
});

export type ContactInput = z.input<typeof contactSchema>;
export type ContactMessage = z.output<typeof contactSchema>;
