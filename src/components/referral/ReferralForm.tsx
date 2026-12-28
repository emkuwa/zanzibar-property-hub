import { enquiryContext, whatsappLinkFor } from "@/lib/enquiry-context";
import { currentAiReferral, trackWhatsAppClick } from "@/lib/gtag";
import { fetchWithTimeout } from "@/lib/fetch-timeout";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { ArrowUpRight, Check, Info, Loader2, MessageCircle } from "lucide-react";
import {
  AREAS,
  BUDGETS,
  CONSENT_TEXT,
  CONSENT_VERSION,
  PROPERTY_TYPES,
  PURPOSES,
  TIMELINES,
  referralSchema,
} from "@/lib/referral-contract";

export default function ReferralForm({
  onSubmitted,
  initialBudget,
}: { onSubmitted?: () => void; initialBudget?: (typeof BUDGETS)[number] } = {}) {
  const [context] = useState(() => enquiryContext(typeof window === "undefined" ? "" : window.location.search));
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [reference, setReference] = useState("");
  const requestId = useRef<string>();
  const inFlight = useRef(false);
  const formStarted = useRef(false);

  useEffect(() => {
    window.gtag?.("event", "enquiry_form_view", { form_name: "developer_network" });
  }, []);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (inFlight.current) return;
    const form = new FormData(event.currentTarget);
    requestId.current ??= crypto.randomUUID();
    const params = new URLSearchParams(window.location.search);
    const parsed = referralSchema.safeParse({
      requestId: requestId.current,
      fullName: form.get("fullName"),
      email: form.get("email"),
      whatsapp: form.get("whatsapp"),
      budget: form.get("budget"),
      propertyType: form.get("propertyType"),
      area: form.get("area"),
      timeline: form.get("timeline"),
      purpose: form.get("purpose") || undefined,
      consent: form.get("consent") === "on",
      consentVersion: CONSENT_VERSION,
      website: form.get("website") || "",
      attribution: {
        source: params.get("utm_source")?.slice(0, 120) || undefined,
        medium: params.get("utm_medium")?.slice(0, 120) || undefined,
        campaign: params.get("utm_campaign")?.slice(0, 120) || undefined,
      },
    });
    if (!parsed.success) {
      window.gtag?.("event", "enquiry_validation_error", {
        form_name: "developer_network",
        field: String(parsed.error.issues[0].path[0] || "form"),
      });
      setError(parsed.error.issues[0].message);
      return;
    }
    setError("");
    setBusy(true);
    inFlight.current = true;
    window.gtag?.("event", "referral_submit_started", {
      form_name: "developer_network",
      ...(context ? { enquiry_guide: context.path } : {}),
    });
    try {
      const response = await fetchWithTimeout(
        "/api/referral",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(parsed.data),
        },
        25_000,
      );
      const data = await response.json();
      if (data.message === "Preview only: no enquiry was saved.") {
        setError(data.message);
        return;
      }
      if (
        !response.ok ||
        data.success !== true ||
        typeof data.reference !== "string"
      ) {
        if (response.status === 409) requestId.current = undefined;
        throw new Error(
          response.status === 409
            ? "Your preferences changed. Please submit again."
            : "We could not save your preferences. Please try again.",
        );
      }
      if (data.distributionStatus !== "owner_review") throw new Error("Unexpected referral status.");
      setReference(data.reference);
      onSubmitted?.();
      // No names, email addresses, phone numbers or reference IDs go to analytics.
      window.gtag?.("event", "generate_lead", {
        ...(currentAiReferral() ? { ai_referral_engine: currentAiReferral() } : {}),
        form_name: "developer_network",
        method: "referral_form",
        ...(context ? { enquiry_guide: context.path } : {}),
      });
    } catch (err) {
      window.gtag?.("event", "enquiry_submit_error", { form_name: "developer_network" });
      setError(
        err instanceof Error && err.message.startsWith("Your preferences changed")
          ? err.message
          : "We could not confirm your submission. Please retry; your reference prevents duplicate referrals.",
      );
    } finally {
      setBusy(false);
      inFlight.current = false;
    }
  }

  if (reference)
    return (
      <div className="referral-success" role="status" tabIndex={-1}>
        <span className="success-mark">
          <Check aria-hidden="true" />
        </span>
        <p className="eyebrow">Your preferences are saved</p>
        <div className="gold-rule" aria-hidden="true" />
        <h2>
          Your next chapter
          <br />
          starts here.
        </h2>
        <p>
          Your preferences are saved with ZanziInvest for review. This submission has not automatically shared your details with any developer.
        </p>
        <div className="reference-box">
          <span>Your referral reference</span>
          <strong>{reference}</strong>
        </div>
        <div className="success-contact-note">
          <Info aria-hidden="true" />
          <span>
            ZanziInvest will review your preferences first. We will request separate consent before introducing you to a selected developer.
          </span>
        </div>
        <a
          className="primary-button"
          href={whatsappLinkFor(context?.path, reference)}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() => trackWhatsAppClick("enquiry_success", context?.path)}
        >
          <MessageCircle size={18} aria-hidden="true" /> Continue on WhatsApp with Reference
        </a>
        <a className="back-home-link" href="#home">
          Back to home
        </a>
        <p className="small-note">
          Keep this reference for your conversation with our team. Submitting your preferences does not reserve a property or commit you to
          a purchase.
        </p>
      </div>
    );

  return (
    <form
      onSubmit={submit}
      onChange={() => {
        if (!formStarted.current) {
          formStarted.current = true;
          const engine = currentAiReferral();
          window.gtag?.("event", "enquiry_form_started", {
            form_name: "developer_network",
            ...(context ? { enquiry_guide: context.path } : {}),
            ...(engine ? { ai_referral_engine: engine } : {}),
          });
        }
        if (!inFlight.current) requestId.current = undefined;
      }}
      className="referral-form"
      aria-label="Property preferences"
      aria-busy={busy}
    >
      <div className="form-heading">
        <span className="eyebrow">Your next chapter starts here</span>
        <h2>What are you looking for?</h2>
        <p>Start with your budget and contact details. Add property preferences if you already have them.</p>
      </div>
      {context ? <p className="field-help">
        Started from the <a href={context.path}>{context.label}</a>. Review and change any preference before submitting.
      </p> : null}
      <fieldset disabled={busy}>
        <legend className="sr-only">
          Your property preferences and contact details
        </legend>
        <div className="form-grid">
          <label>
            Budget in USD
            <select name="budget" required defaultValue={initialBudget || ""}>
              <option value="" disabled>
                Select your budget
              </option>
              {BUDGETS.map((v) => (
                <option key={v}>{v}</option>
              ))}
            </select>
          </label>
          <label className="full-width">
            Full name
            <input
              name="fullName"
              autoComplete="name"
              required
              minLength={2}
              maxLength={120}
              placeholder="Your full name"
            />
          </label>
          <label>
            Email address
            <input
              name="email"
              type="email"
              autoComplete="email"
              required
              maxLength={254}
              placeholder="you@example.com"
            />
          </label>
          <label>
            WhatsApp number
            <input
              name="whatsapp"
              type="tel"
              autoComplete="tel"
              inputMode="tel"
              required
              maxLength={25}
              placeholder="+255 …"
              aria-describedby="phone-help"
            />
          </label>
        </div>
        <p id="phone-help" className="field-help">
          Include your country code for property follow-up.
        </p>
        <details className="optional-preferences" open={context?.propertyType || context?.area ? true : undefined}>
          <summary>Add property preferences (optional)</summary>
          <p className="field-help">Not sure yet? Keep the default options.</p>
          <div className="form-grid">
          <label>
            Property type
            <select name="propertyType" defaultValue={context?.propertyType || "Open to options"}>
              <option value="" disabled>
                Select property type
              </option>
              {PROPERTY_TYPES.map((v) => (
                <option key={v}>{v}</option>
              ))}
            </select>
          </label>
          <label>
            Preferred area
            <select name="area" required defaultValue={context?.area || "Any area"}>
              {AREAS.map((v) => (
                <option key={v}>{v}</option>
              ))}
            </select>
          </label>
          <label>
            Purchase timeline
            <select name="timeline" required defaultValue="Exploring options">
              <option value="" disabled>
                Select your timeline
              </option>
              {TIMELINES.map((v) => (
                <option key={v}>{v}</option>
              ))}
            </select>
          </label>
          <label>
            Purchase purpose
            <select name="purpose" defaultValue="Mixed or undecided">
              {PURPOSES.map((v) => <option key={v}>{v}</option>)}
            </select>
          </label>
          </div>
        </details>
        <div className="honeypot" aria-hidden="true">
          <label>
            Website
            <input name="website" tabIndex={-1} autoComplete="off" />
          </label>
        </div>
        <label className="consent-label">
          <input
            name="consent"
            type="checkbox"
            required
            aria-describedby="privacy-note"
          />
          <span>{CONSENT_TEXT}</span>
        </label>
        <p id="privacy-note" className="field-help">
          Read <a href="#privacy">how your information is used</a>. ZanziInvest reviews your request privately before any selected introduction. Submitting does not guarantee prices, a response, or a property reservation.
        </p>
        {error ? (
          <div className="form-error" role="alert">
            <p>{error}</p>
            <a href="mailto:info@zanzibaba.com" onClick={() => window.gtag?.("event", "enquiry_email_click", { placement: "form_error" })}>Email your enquiry instead</a>
          </div>
        ) : null}
        <button className="primary-button submit-button" type="submit">
          {busy ? (
            <>
              <Loader2 className="spin" aria-hidden="true" /> Saving your
              preferences…
            </>
          ) : (
            <>
              Request My Property Shortlist <ArrowUpRight aria-hidden="true" />
            </>
          )}
        </button>
      </fieldset>
    </form>
  );
}
