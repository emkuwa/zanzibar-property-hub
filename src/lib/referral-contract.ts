import { z } from "zod";

export const CONSENT_VERSION = "zanziinvest-intake-2026-12-27";
export const CONSENT_TEXT =
  "I agree that ZanziInvest by Zanzibaba may use my enquiry and contact details to assess my preferences and contact me about suitable property options. This does not authorise sharing my details with a developer. ZanziInvest will ask for separate consent before any selected developer introduction.";
export const BUDGETS = [
  "Under $50,000",
  "$50,000–$100,000",
  "$100,000–$150,000",
  "$150,000–$250,000",
  "$250,000–$500,000",
  "$500,000+",
  "Not decided",
] as const;
export const PROPERTY_TYPES = [
  "Apartment",
  "Duplex apartment",
  "Villa",
  "Commercial",
  "Land",
  "Hotel / resort",
  "Open to options",
] as const;
export const PURPOSES = [
  "Personal use / holiday home",
  "Rental income",
  "Long-term appreciation",
  "Mixed or undecided",
] as const;
export const TIMELINES = [
  "Within 3 months",
  "3–6 months",
  "6–12 months",
  "Exploring options",
] as const;
export const AREAS = [
  "Paje / Jambiani",
  "Nungwi / Kendwa",
  "Fumba / west coast",
  "Matemwe / Kiwengwa",
  "Any area",
] as const;
export const referralSchema = z
  .object({
    requestId: z.string().uuid(),
    fullName: z.string().trim().min(2, "Enter your full name.").max(120),
    email: z
      .string()
      .trim()
      .email("Enter a valid email address.")
      .max(254)
      .transform((s) => s.toLowerCase()),
    whatsapp: z
      .string()
      .trim()
      .regex(
        /^\+[1-9][\d ()-]{6,24}$/,
        "Include your country code, for example +255…",
      )
      .refine(
        (s) =>
          s.replace(/\D/g, "").length >= 8 && s.replace(/\D/g, "").length <= 15,
        "Enter a valid international number.",
      ),
    budget: z.enum(BUDGETS),
    propertyType: z.enum(PROPERTY_TYPES),
    area: z.enum(AREAS),
    timeline: z.enum(TIMELINES),
    purpose: z.enum(PURPOSES).optional(),
    consent: z.literal(true, {
      errorMap: () => ({
        message: "Please agree to contact from ZanziInvest before submitting.",
      }),
    }),
    consentVersion: z.literal(CONSENT_VERSION),
    website: z.string().max(0),
    attribution: z
      .object({
        source: z.string().max(120).optional(),
        medium: z.string().max(120).optional(),
        campaign: z.string().max(120).optional(),
      })
      .optional(),
  })
  .strict();
export type ReferralInput = z.infer<typeof referralSchema>;
