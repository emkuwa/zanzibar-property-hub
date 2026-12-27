import { BUSINESS, HOME_QUESTIONS, REVIEWED } from "@/content/business";
export default function BrandFacts() {
  return <section className="landing-container privacy-section" aria-label="Service information">
    <details className="service-details"><summary>About ZanziInvest and service details</summary><div data-answer-section="landing">
    <h2 id="brand-facts-heading">About ZanziInvest</h2>
    <p>ZanziInvest by Zanzibaba is operated by Zanzibaba Company Limited. Share your property preferences privately with ZanziInvest. Any selected developer introduction requires separate consent; this does not reserve a property.</p>
    <div className="seo-table-wrap"><table><caption>ZanziInvest service facts</caption><tbody>
      <tr><th scope="row">Operator</th><td>{BUSINESS.name}</td></tr>
      <tr><th scope="row">Service area</th><td>{BUSINESS.area}</td></tr>
      <tr><th scope="row">Your preferences and contacts</th><td>Property type, budget, preferred area, purpose, timeline, name, email and WhatsApp number, plus permission for ZanziInvest contact.</td></tr>
      <tr><th scope="row">After submission</th><td>Your preferences are saved with a reference for ZanziInvest review. No automatic developer sharing takes place.</td></tr>
      <tr><th scope="row">Prices and commitment</th><td>No payment or reservation is made through the preferences form. Confirm property prices, availability, charges and contract terms directly with the developer.</td></tr>
      <tr><th scope="row">Contact</th><td><a href={`mailto:${BUSINESS.email}`}>{BUSINESS.email}</a></td></tr>
    </tbody></table></div>
    <p>The team assesses suitable options first and asks for separate permission for each developer introduction. Confirm the unit, charges and contract with the developer before making a reservation decision; this form does not perform those checks.</p>
    <div className="faq-list">{HOME_QUESTIONS.slice(3).map(([question, answer]) => <details key={question}><summary>{question}</summary><p>{answer}</p></details>)}</div>
    <p>Last updated: <time dateTime={REVIEWED}>{new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }).format(new Date(REVIEWED + "T00:00:00Z"))}</time></p>
    </div></details>
  </section>;
}
