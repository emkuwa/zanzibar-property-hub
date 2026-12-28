import { currentAiReferral, trackEnquiryEntry, trackWhatsAppClick } from "@/lib/gtag";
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
    detail: "ZanziInvest reviews your preferences and requests current prices, payment terms, handover dates and inclusions for suitable options.",
  },
  {
    Icon: Mail,
    title: "Choose your next step",
    detail: "Review your shortlist. We identify the relevant developer and ask your permission before sharing your contact details. Arrange independent checks before deciding.",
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
        assess your preferences and contact you about suitable options. We
        record your consent text and version, submission time and referral
        reference. Campaign identifiers may be recorded when you arrive through
        a campaign link.
      </p>
      <p>
        Selecting the consent checkbox authorises contact from ZanziInvest only. We will request separate permission before sharing your details with a selected developer. This is not a payment authorisation. Do not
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
            <a href="#enquiry">Request Private Shortlist</a>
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
            <a href="#enquiry">Request Private Shortlist</a>
            <a href="/guides">Property guides</a>
            <a href="#privacy">Privacy & contact</a>
          </nav>
        ) : null}
      </header>
      <main id="main">
        {screen === "home" ? (
          <>
            <section className="landing-hero" aria-labelledby="hero-title">
              <div className="landing-container hero-content">
                <h1 id="hero-title">
                  <span>Find your Zanzibar</span>
                  <span>apartment or villa.</span>
                </h1>
                <div className="gold-rule" aria-hidden="true" />
                <p className="hero-description">Get a private property shortlist matched to your budget, preferred location and investment goals.</p>
                <a className="primary-button hero-button" href="#enquiry" onClick={() => trackEnquiryEntry("hero")}>
                  Request My Property Shortlist <ArrowRight aria-hidden="true" />
                </a>
                <p className="hero-reassurance">One enquiry. ZanziInvest reviews your preferences first. No purchase commitment.</p>
                <a className="hero-email" href="https://wa.me/255716002790?text=Hello%20ZanziInvest%2C%20I%20would%20like%20a%20private%20property%20shortlist." target="_blank" rel="noopener noreferrer" onClick={() => trackWhatsAppClick("hero")}>Chat on WhatsApp <ArrowRight size={18} aria-hidden="true" /></a>
              </div>
            </section>
            <section className="budget-section landing-container" aria-labelledby="budget-heading">
              <h2 id="budget-heading">What would you like to buy?</h2>
              <p className="budget-intro">Compare suitable options privately. We confirm the current asking price, availability and payment plan before you decide.</p>
              <div className="budget-grid">
                <article className="budget-card">
                  <h3>Apartments &amp; duplexes</h3>
                  <p>Compare layouts, location, owner-use rules and rental management where available.</p>
                  <a href="#enquiry" onClick={() => trackEnquiryEntry("budget")}>Request apartment options <ArrowRight size={18} aria-hidden="true" /></a>
                </article>
                <article className="budget-card">
                  <h3>Villas &amp; other properties</h3>
                  <p>Explore personal-use, investment and commercial property requirements. Confirm project-specific inclusions in writing.</p>
                  <a href="#enquiry" onClick={() => trackEnquiryEntry("budget")}>Request property options <ArrowRight size={18} aria-hidden="true" /></a>
                </article>
              </div>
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
                Request Private Shortlist <ArrowRight aria-hidden="true" />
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
                <p className="form-intro">Tell ZanziInvest your budget and how to reach you. We review your enquiry privately and confirm prices, payment terms and handover details before you decide. No purchase commitment. Still exploring? Choose “Not decided”.</p>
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
              <a href="/areas/nungwi">Nungwi beachfront real estate checklist →</a>
              <a href="/guides/nungwi-beachfront-serviced-apartments">Nungwi beachfront serviced apartments →</a>
              <a href="/guides/nungwi-luxury-resort-villas">Nungwi luxury beachfront villas →</a>
              <a href="/guides/zanzibar-zipa-leasehold-and-residency">Zanzibar ZIPA leasehold, residency &amp; closing costs →</a>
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
