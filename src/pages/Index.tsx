import { currentAiReferral, trackEnquiryEntry } from "@/lib/gtag";
import { HOME_QUESTIONS as questions } from "@/content/business";
import BrandFacts from "@/components/seo/BrandFacts";
import { useEffect, useRef, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  ChevronDown,
  FileText,
  Mail,
  Menu,
  Share2,
  X,
} from "lucide-react";
import { BUDGETS } from "@/lib/referral-contract";
import ReferralForm from "@/components/referral/ReferralForm";
const hero = "/project-images/residences.webp";
import "@/components/referral/referral.css";
import "@/components/seo/seo.css";

const steps = [
  {
    Icon: FileText,
    title: "Property options for your budget",
    detail: "Tell us your budget and whether you want an apartment, villa or are open to options. You can start while living abroad.",
  },
  {
    Icon: Share2,
    title: "Ask for the numbers that matter",
    detail: "Request current prices, deposit requirements, instalment dates, expected handover and included features from participating developers.",
  },
  {
    Icon: Mail,
    title: "Choose your next step",
    detail: "Compare the information, ask for a video viewing and arrange independent checks before deciding. Your enquiry does not commit you to buy.",
  },
];

function PaymentCalculator({ onBudget }: { onBudget: (price: number) => void }) {
  const calculatorRef = useRef<HTMLElement>(null);
  const viewed = useRef(false);
  const started = useRef(false);
  function trackCalculator(event: "calculator_view" | "calculator_start" | "calculator_enquiry_click") {
    const engine = currentAiReferral();
    window.gtag?.("event", event, { placement: "calculator", ...(engine ? { ai_referral_engine: engine } : {}) });
  }
  useEffect(() => {
    const node = calculatorRef.current;
    if (!node || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(entries => {
      if (!viewed.current && entries.some(entry => entry.isIntersecting)) {
        viewed.current = true;
        trackCalculator("calculator_view");
        observer.disconnect();
      }
    }, { threshold: 0.1 });
    observer.observe(node);
    return () => observer.disconnect();
  }, []);
  function startCalculator() {
    if (started.current) return;
    started.current = true;
    trackCalculator("calculator_start");
  }
  const [price, setPrice] = useState(150000);
  const [deposit, setDeposit] = useState(30);
  const [months, setMonths] = useState(24);
  const money = (n: number) => new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 2 }).format(n);
  const upfront = price * deposit / 100;
  return (
    <section ref={calculatorRef} onChange={startCalculator} id="calculator" className="budget-section landing-container" aria-labelledby="calculator-heading">
      <p className="eyebrow">Plan your investment</p>
      <h2 id="calculator-heading">Zanzibar property payment plan calculator</h2>
      <p className="budget-intro">Estimate a deposit and equal monthly instalments for your own apartment or villa budget. These are illustrative assumptions, not developer offers.</p>
      <div className="budget-grid">
        <article className="budget-card" style={{display:"grid",gap:"1rem"}}>
          <label>Property budget (USD)<input type="number" min={0} max={100000000} step={1000} value={price} onChange={e => setPrice(Math.max(0, Math.min(100000000, Number(e.target.value) || 0)))} style={{display:"block",width:"100%",padding:"0.75rem",border:"1px solid currentColor",borderRadius:8,background:"transparent"}} /></label>
          <label>Deposit: {deposit}%<input type="range" min={0} max={100} step={5} value={deposit} onChange={e => setDeposit(Number(e.target.value))} style={{display:"block",width:"100%"}} /></label>
          <label>Payment period: {months} months<input type="range" min={6} max={60} step={6} value={months} onChange={e => setMonths(Number(e.target.value))} style={{display:"block",width:"100%"}} /></label>
        </article>
        <article className="budget-card" aria-live="polite">
          <h3>Illustrative monthly payment</h3><p className="budget-price">{money((price-upfront)/months)}</p>
          <p>Initial deposit: {money(upfront)}</p><p>Remaining balance: {money(price-upfront)}</p>
          <p>Excludes taxes, fees, interest and milestone payments. Confirm actual terms in writing.</p>
          <a href="#enquiry" onClick={() => { onBudget(price); trackCalculator("calculator_enquiry_click"); trackEnquiryEntry("budget"); }}>Request actual prices &amp; payment plans <ArrowRight size={18} aria-hidden="true" /></a>
        </article>
      </div>
    </section>
  );
}

function InvestorTrust() {
  return (
    <section id="investor-trust" className="how-section landing-container" aria-labelledby="trust-heading">
      <p className="eyebrow">Invest with informed decisions</p>
      <h2 id="trust-heading">Your Zanzibar connection, wherever you live</h2>
      <div className="steps-grid">
        <article className="step-card"><div className="step-copy"><h3>Local company</h3><p>ZanziInvest is operated by Zanzibaba Company Limited in Zanzibar, Tanzania. <a href="/about">Learn about ZanziInvest and agency partnerships.</a> Contact our team at <a href="mailto:info@zanzibaba.com">info@zanzibaba.com</a>.</p></div></article>
        <article className="step-card"><div className="step-copy"><h3>Start remotely</h3><p>Request written prices, payment schedules, layouts and a video viewing before deciding whether to visit. <a href="/guides/buying-zanzibar-property-from-abroad">Read the overseas buyer guide.</a></p></div></article>
        <article className="step-card"><div className="step-copy"><h3>Check before committing</h3><p>Arrange independent legal checks of title, approvals and contract terms. Confirm total costs and handover obligations. <a href="/guides/zanzibar-off-plan-handover-checklist">Read the handover checklist.</a> <a href="/reviews">See our buyer verification checklist.</a></p></div></article>
      </div>
      <p className="budget-source">An enquiry takes no payment and reserves no property. Zanzibaba may receive a developer referral commission. No ownership, rental return or residency outcome is guaranteed. <a href="/contact">Contact ZanziInvest about your enquiry.</a></p>
    </section>
  );
}

function PrivacyNotice() {
  return (
    <section
      id="privacy"
      className="privacy-section landing-container"
      aria-labelledby="privacy-heading"
    >
      <p className="eyebrow">Your information</p>
      <h2 id="privacy-heading">Privacy & contact</h2>
      <details className="service-details"><summary>How your details are used</summary>
      <p>
        ZanziInvest is operated by Zanzibaba Company Limited, Zanzibar. We
        collect your name, email, WhatsApp number and property preferences to
        record your preferences and share your details with participating partner developers. We
        record your consent text and version, submission time and referral
        reference. Campaign identifiers may be recorded when you arrive through
        a campaign link.
      </p>
      <p>
        Selecting the consent checkbox authorises sharing with all participating
        developers for property follow-up. Several developers may contact you by
        WhatsApp, phone or email. This is not a payment authorisation. Do not
        submit banking information, identity documents or other sensitive
        documents through this form.
      </p>
      <p>
        For access, correction, deletion or an end to further sharing, email{" "}
        <a href="mailto:info@zanzibaba.com">info@zanzibaba.com</a>. Developers
        who already received your details may keep their own records; you can
        also request that they stop contacting you directly.
      </p>
      </details>
    </section>
  );
}
export default function Index() {
  const [screen, setScreen] = useState<"home" | "enquiry">(() =>
    typeof window !== "undefined" && window.location.hash === "#enquiry"
      ? "enquiry"
      : "home",
  );
  const [calculatorBudget, setCalculatorBudget] = useState<number | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  useEffect(() => {
    function navigate() {
      const hash = window.location.hash;
      setMenuOpen(false);
      if (hash === "#enquiry") {
        setScreen("enquiry");
        window.scrollTo(0, 0);
      } else if (!hash || hash === "#home") {
        setScreen("home");
        setSubmitted(false);
        window.scrollTo(0, 0);
      }
      // Privacy links stay in the current screen, preserving an unfinished form.
    }
    window.addEventListener("hashchange", navigate);
    return () => window.removeEventListener("hashchange", navigate);
  }, []);
  return (
    <div
      className={`referral-landing ${screen === "enquiry" ? "enquiry-view" : "home-view"} ${submitted ? "success-view" : ""}`}
    >
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <header className="referral-header">
        <div className="landing-container header-inner">
          <a
            href="#home"
            className="wordmark"
            aria-label="ZanziInvest by Zanzibaba home"
          >
            ZanziInvest<small>BY ZANZIBABA</small>
          </a>
          <nav className="desktop-nav" aria-label="Main navigation">
            <a href="#home">Home</a>
            <a href="#enquiry">Request Prices &amp; Payment Plans</a>
            <a href="/guides">Guides</a>
            <a href="#privacy">Privacy</a>
          </nav>
          <button
            type="button"
            className="menu-button"
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            aria-expanded={menuOpen}
            aria-controls="mobile-navigation"
            onClick={() => setMenuOpen(!menuOpen)}
          >
            {menuOpen ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}
          </button>
        </div>
        {menuOpen ? (
          <nav
            id="mobile-navigation"
            className="mobile-nav"
            aria-label="Mobile navigation"
            onClick={() => setMenuOpen(false)}
          >
            <a href="#home">Home</a>
            <a href="#enquiry">Request Prices &amp; Payment Plans</a>
            <a href="/guides">Property guides</a>
            <a href="#privacy">Privacy & contact</a>
          </nav>
        ) : null}
      </header>
      <main id="main">
        {screen === "home" ? (
          <>
            <section className="landing-hero" aria-labelledby="hero-title">
              <img
                className="landing-hero-image"
                src={hero}
                srcSet="/project-images/residences-640.webp 640w, /project-images/residences.webp 1000w"
                sizes="(max-width: 700px) 100vw, 60vw"
                {...{ fetchpriority: "high" }}
                decoding="async"
                alt="Artist’s impression of contemporary residences with landscaped gardens"
                loading="eager"
                width={1000}
                height={1000}
              />
              <span className="project-image-label">Artist’s impression</span>
              <div className="landing-container hero-content">
                <h1 id="hero-title">
                  <span>Own a Piece of Paradise</span>
                  <span>in Zanzibar.</span>
                </h1>
                <div className="gold-rule" aria-hidden="true" />
                <p className="hero-description">Off-plan apartments &amp; villas. Your island home starts here.</p>
                <a className="primary-button hero-button" href="#enquiry" onClick={() => trackEnquiryEntry("hero")}>
                  Get Prices &amp; Payment Plans <ArrowRight aria-hidden="true" />
                </a>
              </div>
            </section>
            <section className="budget-section landing-container" aria-labelledby="budget-heading">
              <p className="eyebrow">A starting point for your budget</p>
              <h2 id="budget-heading">What could your Zanzibar home cost?</h2>
              <p className="budget-intro">These developer brochure examples help you frame an enquiry. Request a current quote for your preferred unit and payment plan.</p>
              <div className="budget-grid">
                <article className="budget-card">
                  <h3>Serviced apartment</h3>
                  <p className="budget-price">From USD 88,333</p>
                  <p>Brochure example: 33 m² net area. Managed operation or self-use options are described in the developer material.</p>
                  <a href="#enquiry" onClick={() => trackEnquiryEntry("budget")}>Ask for apartment prices <ArrowRight size={18} aria-hidden="true" /></a>
                </article>
                <article className="budget-card">
                  <h3>Semi-detached villa</h3>
                  <p className="budget-price">From USD 385,800</p>
                  <p>Brochure example: 55 m² gross area and 97 m² garden area. Ask for the selected villa’s layout, inclusions and payment terms.</p>
                  <a href="#enquiry" onClick={() => trackEnquiryEntry("budget")}>Ask for villa prices <ArrowRight size={18} aria-hidden="true" /></a>
                </article>
              </div>
              <p className="budget-source">Source: Skylong developer brochure, reviewed 26 November 2026. Brochure examples are not live availability or a current quotation. Confirm unit price, taxes, fees, inclusions and handover directly with the developer.</p>
            </section>
            <section className="project-gallery landing-container" aria-labelledby="project-gallery-title">
              <p className="eyebrow">Picture your island life</p>
              <h2 id="project-gallery-title">A glimpse of what’s possible.</h2>
              <div className="project-gallery-grid" aria-label="Paje villa design inspiration">
                <figure><img src="/project-images/paje-pool-villa.webp" srcSet="/project-images/paje-pool-villa-640.webp 640w, /project-images/paje-pool-villa.webp 1200w" sizes="(max-width: 700px) calc(100vw - 40px), (max-width: 1200px) 45vw, 540px" alt="Artist’s impression: a pitched-roof villa with a glass facade and pool framed by palms" width="1200" height="900" loading="lazy" decoding="async" /><figcaption>Tropical pool villa · Artist’s impression</figcaption></figure>
                <figure><img src="/project-images/paje-garden-villas.webp" srcSet="/project-images/paje-garden-villas-640.webp 640w, /project-images/paje-garden-villas.webp 1200w" sizes="(max-width: 700px) calc(100vw - 40px), (max-width: 1200px) 45vw, 540px" alt="Artist’s impression: two-storey villas on a palm-lined street" width="1200" height="900" loading="lazy" decoding="async" /><figcaption>Garden villas · Artist’s impression</figcaption></figure>
                <figure><img src="/project-images/paje-courtyard-villa.webp" srcSet="/project-images/paje-courtyard-villa-640.webp 640w, /project-images/paje-courtyard-villa.webp 1200w" sizes="(max-width: 700px) calc(100vw - 40px), (max-width: 1200px) 45vw, 540px" alt="Artist’s impression: a contemporary courtyard villa with a private pool" width="1200" height="900" loading="lazy" decoding="async" /><figcaption>Contemporary courtyard villa · Artist’s impression</figcaption></figure>
                <figure><img src="/project-images/paje-villa-interior.webp" srcSet="/project-images/paje-villa-interior-640.webp 640w, /project-images/paje-villa-interior.webp 1200w" sizes="(max-width: 700px) calc(100vw - 40px), (max-width: 1200px) 45vw, 540px" alt="Artist’s impression: an open-plan living and dining space with a mezzanine" width="1200" height="900" loading="lazy" decoding="async" /><figcaption>Open-plan villa interior · Artist’s impression</figcaption></figure>
              </div>
              <p className="project-gallery-note">Design renders from a Paje off-plan villa brochure. Finishes and layouts may change. These images do not confirm current prices or unit availability.</p>
              <a className="primary-button" href="#enquiry" onClick={() => trackEnquiryEntry("project-gallery")}>Request Prices &amp; Payment Plans <ArrowRight aria-hidden="true" /></a>
              <details className="project-gallery-more">
                <summary>See more property styles</summary>
                <div className="project-gallery-grid">
                  <figure><img src="/project-images/villa-interior.webp" srcSet="/project-images/villa-interior-640.webp 640w, /project-images/villa-interior.webp 1200w" sizes="(max-width: 700px) calc(100vw - 40px), (max-width: 1200px) 45vw, 540px" alt="Double-height living area with warm contemporary interiors" width="1200" height="675" loading="lazy" decoding="async" /><figcaption>Contemporary interiors · Project imagery</figcaption></figure>
                  <figure><img src="/project-images/private-pool-deck.webp" srcSet="/project-images/private-pool-deck-640.webp 640w, /project-images/private-pool-deck.webp 1200w" sizes="(max-width: 700px) calc(100vw - 40px), (max-width: 1200px) 45vw, 540px" alt="Overhead view of a villa pool deck with timber loungers" width="1200" height="675" loading="lazy" decoding="async" /><figcaption>Private pool deck · Project imagery</figcaption></figure>
                  <figure><img src="/project-images/resort-courtyard.webp" srcSet="/project-images/resort-courtyard-640.webp 640w, /project-images/resort-courtyard.webp 1200w" sizes="(max-width: 700px) calc(100vw - 40px), (max-width: 1200px) 45vw, 540px" alt="Aerial view of a landscaped resort pool courtyard" width="1200" height="675" loading="lazy" decoding="async" /><figcaption>Resort-style courtyard · Project imagery</figcaption></figure>
                  <figure><img src="/project-images/residences.webp" srcSet="/project-images/residences-640.webp 640w, /project-images/residences.webp 1000w" sizes="(max-width: 700px) calc(100vw - 40px), (max-width: 1200px) 45vw, 540px" alt="Artist’s impression of residences with curved balconies and tropical gardens" width="1000" height="1000" loading="lazy" decoding="async" /><figcaption>Contemporary residences · Artist’s impression</figcaption></figure>
                  <figure><img src="/project-images/rooftop.webp" srcSet="/project-images/rooftop-640.webp 640w, /project-images/rooftop.webp 1080w" sizes="(max-width: 700px) calc(100vw - 40px), (max-width: 1200px) 45vw, 540px" alt="Project image showing a rooftop pool and terrace overlooking the coast" width="1080" height="1080" loading="lazy" decoding="async" /><figcaption>Rooftop living · Project imagery</figcaption></figure>
                  <figure><img src="/project-images/ocean-pool.webp" srcSet="/project-images/ocean-pool-640.webp 640w, /project-images/ocean-pool.webp 1400w" sizes="(max-width: 700px) calc(100vw - 40px), (max-width: 1200px) 45vw, 540px" alt="Artist’s impression of an ocean-facing pool terrace with sun loungers and palm trees" width="1400" height="933" loading="lazy" decoding="async" /><figcaption>Ocean-facing pool terrace · Artist’s impression</figcaption></figure>
                  <figure><img src="/project-images/pool-sunset.webp" srcSet="/project-images/pool-sunset-640.webp 640w, /project-images/pool-sunset.webp 1400w" sizes="(max-width: 700px) calc(100vw - 40px), (max-width: 1200px) 45vw, 540px" alt="Artist’s impression of a pool terrace with palm trees at sunset" width="1400" height="933" loading="lazy" decoding="async" /><figcaption>Poolside evenings · Artist’s impression</figcaption></figure>
                  <figure><img src="/project-images/lounge.webp" srcSet="/project-images/lounge-640.webp 640w, /project-images/lounge.webp 1400w" sizes="(max-width: 700px) calc(100vw - 40px), (max-width: 1200px) 45vw, 540px" alt="Artist’s impression of a lounge interior with curved seating and sculptural ceiling details" width="1400" height="934" loading="lazy" decoding="async" /><figcaption>Lounge interiors · Artist’s impression</figcaption></figure>
                  <figure><img src="/project-images/coastal-overview.webp" srcSet="/project-images/coastal-overview-640.webp 640w, /project-images/coastal-overview.webp 1400w" sizes="(max-width: 700px) calc(100vw - 40px), (max-width: 1200px) 45vw, 540px" alt="Artist’s impression of a coastal development with villas, apartment buildings and landscaped grounds" width="1400" height="788" loading="lazy" decoding="async" /><figcaption>Coastal development · Artist’s impression</figcaption></figure>
                </div>
                <p className="project-gallery-note">Images from different projects, for illustration. Designs, amenities and inclusions vary; confirm the details for your chosen property.</p>
              </details>
            </section>
            <PaymentCalculator onBudget={setCalculatorBudget} />
            <InvestorTrust />
            <section
              id="how-it-works"
              className="how-section landing-container"
              aria-labelledby="how-heading"
            >
              <p className="eyebrow">From interest to an informed decision</p>
              <h2 id="how-heading">Compare your Zanzibar property options before you commit.</h2>
              <div className="steps-grid">
                {steps.map(({ Icon, title, detail }) => (
                  <article key={title} className="step-card">
                    <span className="step-icon">
                      <Icon aria-hidden="true" />
                    </span>
                    <div className="step-copy">
                      <h3>{title}</h3>
                      <p>{detail}</p>
                    </div>
                  </article>
                ))}
              </div>
            </section>
            <section
              id="questions"
              className="faq-section landing-container"
              aria-labelledby="faq-heading"
            >
              <p className="eyebrow">Before you get started</p>
              <h2 id="faq-heading">Buying from abroad? Start here.</h2>
              <div className="faq-list">
                {questions.map(([q, a]) => (
                  <details key={q}>
                    <summary>
                      {q}
                      <ChevronDown size={18} aria-hidden="true" />
                    </summary>
                    <p>{a}</p>
                  </details>
                ))}
              </div>
              <a className="primary-button closing-button" href="#enquiry" onClick={() => trackEnquiryEntry("faq")}>
                Request Prices &amp; Payment Plans <ArrowRight aria-hidden="true" />
              </a>
            </section>
          </>
        ) : (
          <section
            className="enquiry-screen"
            aria-label={
              submitted ? "Preferences confirmation" : "Property preferences form"
            }
          >
            {!submitted ? (
              <>
                <a href="#home" className="back-link">
                  <ArrowLeft size={20} aria-hidden="true" /> Back
                </a>
                <h1>
                  Let’s find your
                  <br />
                  Zanzibar starting point.
                </h1>
                <div className="gold-rule" aria-hidden="true" />
                <p className="form-intro">Tell us your budget and how to reach you to request property options, current prices, payment terms and handover details. No purchase commitment. Still exploring? Choose “Not decided”.</p>
              </>
            ) : null}
            <ReferralForm
              initialBudget={calculatorBudget === null ? undefined : BUDGETS[calculatorBudget < 50000 ? 0 : calculatorBudget < 100000 ? 1 : calculatorBudget < 150000 ? 2 : calculatorBudget < 250000 ? 3 : calculatorBudget < 500000 ? 4 : 5]}
              onSubmitted={() => {
                setSubmitted(true);
                window.scrollTo(0, 0);
              }}
            />
          </section>
        )}
        {screen === "home" ? (
          <section
            className="seo-discovery landing-container"
            aria-labelledby="guides-heading"
          >
            <p className="eyebrow">Explore before you choose</p>
            <h2 id="guides-heading">Explore Zanzibar property guides</h2>
            <div className="seo-discovery-grid">
              <a href="/guides/zanzibar-off-plan-property">Off-plan property investment in Zanzibar →</a>
              <a href="/guides/buying-zanzibar-property-from-abroad">Buying Zanzibar property from abroad →</a>
              <a href="/guides/zanzibar-managed-holiday-homes">Holiday homes &amp; rental management →</a>
              <a href="/guides/zanzibar-property-costs">
                Plan your full buying budget →
              </a>
              <a href="/guides/zanzibar-property-payment-plans">
                Compare Zanzibar property payment plans →
              </a>
              <a href="/blog/paje-vs-fumba">Paje vs Fumba →</a>
              <a href="/areas/nungwi">Nungwi real estate buying guide →</a>
              <a href="/blog/gross-vs-net-rental-yield">Compare Zanzibar rental yield and running costs →</a>
              <a href="/pricing">Zanzibar property prices &amp; payment plans →</a>
            </div>
            <p>
              <a href="/areas">All area guides</a>
              <a href="/guides">All buying guides</a>
              <a href="/blog">Property insights</a>
            </p>
          </section>
        ) : null}
        <BrandFacts />
        <PrivacyNotice />
      </main>
      <footer className="landing-footer">
        <div className="landing-container footer-inner">
          <a href="#home" className="wordmark">
            ZanziInvest<small>BY ZANZIBABA</small>
          </a>
          <p>
            Your Zanzibar property connection.
            <br />
            Operated by Zanzibaba Company Limited.
            <br />
            Zanzibar, Tanzania
          </p>
          <a href="mailto:info@zanzibaba.com">info@zanzibaba.com</a>
        </div>
        <div className="landing-container footer-bottom">
          <span>© {new Date().getFullYear()} Zanzibaba Company Limited</span>
          <a href="/pricing">Pricing</a> <a href="/about">About</a> <a href="/contact">Contact</a> <a href="/reviews">Reviews &amp; proof</a> <a href="#privacy">Privacy & contact preferences</a>
        </div>
      </footer>
    </div>
  );
}
