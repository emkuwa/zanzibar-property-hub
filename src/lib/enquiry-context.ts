import type { ReferralInput } from "./referral-contract";

type EnquiryContext = {
  label: string;
  propertyType?: ReferralInput["propertyType"];
  area?: ReferralInput["area"];
};
/** Reviewed defaults only: comparison and budget guides deliberately make no choice. */
export const ENQUIRY_CONTEXTS: Record<string, EnquiryContext> = {
  "/guides/zanzibar-property-costs": { label: "Buying and ownership costs guide" },
  "/guides/zanzibar-furnished-vs-unfurnished": { label: "Furnishing comparison guide" },
  "/guides/zanzibar-property-payment-plans": { label: "Payment plan comparison guide" },
  "/guides/zanzibar-property-video-viewing": { label: "Video viewing guide" },
  "/guides/zanzibar-off-plan-floor-plan": { label: "Off-plan floor plan and longer-stay layout guide" },
  "/guides/zanzibar-off-plan-handover-checklist": { label: "Off-plan handover and care checklist" },
  "/guides/zanzibar-off-plan-property": { label: "Off-plan property guide" },
  "/guides/buying-zanzibar-property-from-abroad": { label: "Buying from abroad and document planning guide" },
  "/guides/zanzibar-managed-holiday-homes": { label: "Holiday-home owner use and management guide" },
  "/guides/nungwi-beachfront-serviced-apartments": {
    label: "Nungwi serviced apartments guide",
    propertyType: "Apartment",
    area: "Nungwi / Kendwa",
  },
  "/guides/nungwi-luxury-resort-villas": {
    label: "Nungwi luxury villas guide",
    propertyType: "Villa",
    area: "Nungwi / Kendwa",
  },
  "/guides/zanzibar-zipa-leasehold-and-residency": {
    label: "ZIPA leasehold, residency and closing costs guide",
  },
  "/guides/zanzibar-apartments": { label: "Zanzibar apartments guide", propertyType: "Apartment" },
  "/guides/zanzibar-villas": { label: "Zanzibar villas guide", propertyType: "Villa" },
  "/areas/paje": { label: "Paje property guide", area: "Paje / Jambiani" },
  "/areas/jambiani": { label: "Jambiani property guide", area: "Paje / Jambiani" },
  "/areas/nungwi": { label: "Nungwi property guide", area: "Nungwi / Kendwa" },
  "/areas/kendwa": { label: "Kendwa property guide", area: "Nungwi / Kendwa" },
  "/areas/fumba": { label: "Fumba property guide", area: "Fumba / west coast" },
  "/areas/matemwe": { label: "Matemwe property guide", area: "Matemwe / Kiwengwa" },
};

export const WHATSAPP_NUMBER = "255716002790";

export function enquiryLinkFor(path: string): string {
  return Object.prototype.hasOwnProperty.call(ENQUIRY_CONTEXTS, path)
    ? `/?from=${encodeURIComponent(path)}#enquiry`
    : "/#enquiry";
}
export function enquiryContext(search: string) {
  const path = new URLSearchParams(search).get("from");
  if (!path || !Object.prototype.hasOwnProperty.call(ENQUIRY_CONTEXTS, path)) return undefined;
  return { ...ENQUIRY_CONTEXTS[path], path };
}

export function whatsappLinkFor(path?: string, reference?: string): string {
  if (reference) {
    const text = `Hello ZanziInvest, my enquiry reference is ${reference}. Please share my private shortlist and verified payment plan details.`;
    return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`;
  }
  const ctx = path && Object.prototype.hasOwnProperty.call(ENQUIRY_CONTEXTS, path)
    ? ENQUIRY_CONTEXTS[path]
    : undefined;
  if (ctx?.area && ctx?.propertyType) {
    const text = `Hello ZanziInvest, I was reading your ${ctx.label}. Please share a private shortlist of ${ctx.propertyType.toLowerCase()} options in ${ctx.area}, including verified payment plans and ROI brief steps.`;
    return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`;
  }
  if (ctx?.area) {
    const text = `Hello ZanziInvest, I was reading your ${ctx.label}. Please share a private shortlist for ${ctx.area} matched to my budget, property type and timeline.`;
    return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`;
  }
  if (ctx) {
    const text = `Hello ZanziInvest, I was reading your ${ctx.label}. Please help me request a private Zanzibar property shortlist and verified payment plans.`;
    return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`;
  }
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent("Hello ZanziInvest, I would like a private Zanzibar property shortlist matched to my budget and goals.")}`;
}
