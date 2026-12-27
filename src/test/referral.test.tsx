import { afterEach, describe, expect, it, vi } from "vitest";
import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react";
import { CONSENT_VERSION, referralSchema } from "../lib/referral-contract";
import ReferralForm from "../components/referral/ReferralForm";
import { createReferralHandler, type ApiRequest } from "../../api/referral";
import { dispatchReferrals } from "../../server/referral-dispatch";

const uuid = "11111111-1111-4111-8111-111111111111";
const valid = {
  requestId: uuid,
  fullName: "Test Buyer",
  email: "buyer@example.test",
  whatsapp: "+255 716 000 000",
  budget: "$100,000–$150,000",
  propertyType: "Villa",
  area: "Any area",
  timeline: "3–6 months",
  consent: true,
  consentVersion: CONSENT_VERSION,
  website: "",
};
const env = {
  SUPABASE_URL: "https://example.supabase.co",
  SUPABASE_SERVICE_ROLE_KEY: "test-server-only",
};
function response() {
  const res = {
    code: 0,
    body: null as unknown,
    headers: {} as Record<string, string>,
    status(code: number) {
      this.code = code;
      return this;
    },
    json(body: unknown) {
      this.body = body;
      return this;
    },
    setHeader(k: string, v: string) {
      this.headers[k] = v;
    },
  };
  return res;
}
function request(body: unknown = valid): ApiRequest {
  return {
    method: "POST",
    headers: {
      "content-type": "application/json",
      origin: "https://www.zanziinvest.com",
      "x-forwarded-for": "192.0.2.1",
    },
    body,
  };
}
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe("server-side consent and saving", () => {
  it("rejects absent, old and unchecked consent as well as invalid contact data", () => {
    for (const patch of [
      { consent: false },
      { consent: undefined },
      { consentVersion: "old" },
      { email: "bad" },
      { whatsapp: "0716000000" },
      { website: "spam.example" },
    ]) {
      expect(referralSchema.safeParse({ ...valid, ...patch }).success).toBe(
        false,
      );
    }
  });
  it("never dispatches without consent", async () => {
    const fetcher = vi.fn();
    const res = response();
    await createReferralHandler(env, fetcher)(
      request({ ...valid, consent: false }),
      res,
    );
    expect(res.code).toBe(400);
    expect(fetcher).not.toHaveBeenCalled();
  });
  it("does not return success when durable storage fails", async () => {
    const fetcher = vi.fn().mockResolvedValue(
      new Response(JSON.stringify({ message: "storage down" }), {
        status: 500,
      }),
    );
    const res = response();
    await createReferralHandler(env, fetcher)(request(), res);
    expect(res.code).toBe(503);
    expect(res.body).toMatchObject({ success: false });
  });
  it("records exact consent and returns a saved reference without exposing recipients", async () => {
    const fetcher = vi.fn().mockResolvedValue(
      new Response(
        JSON.stringify({
          reference: "ZI-TEST",
          lead_id: uuid,
          deliveries: 0,
          duplicate: false,
        }),
        { status: 200 },
      ),
    );
    const res = response();
    await createReferralHandler(env, fetcher)(request(), res);
    expect(res.code).toBe(201);
    expect(res.body).toEqual({
      success: true,
      reference: "ZI-TEST",
      distributionStatus: "owner_review",
    });
    const stored = JSON.parse(fetcher.mock.calls[0][1].body);
    expect(stored.p_payload.consentText).toContain(
      "does not authorise sharing my details with a developer",
    );
    expect(stored.p_rate_key).not.toContain("192.0.2.1");
  });
  it("rejects untrusted origins, malformed bodies, and changed idempotency payloads", async () => {
    const fetcher = vi.fn();
    const forbidden = response();
    await createReferralHandler(env, fetcher)(
      {
        ...request(),
        headers: { ...request().headers, origin: "https://attacker.example" },
      },
      forbidden,
    );
    expect(forbidden.code).toBe(403);
    expect(fetcher).not.toHaveBeenCalled();
    const malformed = response();
    await createReferralHandler(env, fetcher)(request("{"), malformed);
    expect(malformed.code).toBe(400);
    fetcher.mockResolvedValue(
      new Response(JSON.stringify({ message: "request_conflict" }), {
        status: 400,
      }),
    );
    const conflict = response();
    await createReferralHandler(env, fetcher)(request(), conflict);
    expect(conflict.code).toBe(409);
  });
});

it("uses isolated edge storage when Vercel holds no database secret", async () => {
  const fetcher = vi.fn().mockResolvedValue(new Response(JSON.stringify({ reference: "ZI-EDGE", lead_id: uuid, deliveries: 0, duplicate: false }), { status: 201 }));
  const res = response();
  await createReferralHandler({ SUPABASE_EDGE_URL: "https://example.supabase.co/functions/v1/zanziinvest-referral", SUPABASE_EDGE_ANON_KEY: "test-anon" }, fetcher)(request(), res);
  expect(res.code).toBe(201);
  expect(res.body).toMatchObject({ reference: "ZI-EDGE", distributionStatus: "owner_review" });
  expect(fetcher.mock.calls[0][0]).toContain("/functions/v1/zanziinvest-referral");
  expect(JSON.parse(fetcher.mock.calls[0][1].body).input.consent).toBe(true);
});

describe("owner-only intake", () => {
  it("does not dispatch any developer deliveries, even with sender credentials", async () => {
    const fetcher = vi.fn();
    expect(await dispatchReferrals({ ...env, RESEND_API_KEY: "test", REFERRAL_FROM_EMAIL: "sender@example.test" }, fetcher)).toEqual({ sent: 0, failed: 0, configured: false });
    expect(fetcher).not.toHaveBeenCalled();
  });
  it("rejects preview submissions before calling storage", async () => {
    const fetcher = vi.fn();
    const res = response();
    await createReferralHandler({ ...env, VERCEL_ENV: "preview" }, fetcher)(request(), res);
    expect(res.code).toBe(503);
    expect(fetcher).not.toHaveBeenCalled();
  });
  it("does not report success when storage returns an unexpected developer queue", async () => {
    const fetcher = vi.fn().mockResolvedValue(new Response(JSON.stringify({ reference: "ZI-TEST", lead_id: uuid, deliveries: 1, duplicate: false }), { status: 200 }));
    const res = response();
    await createReferralHandler(env, fetcher)(request(), res);
    expect(res.code).toBe(503);
    expect(fetcher.mock.calls.every(call => !String(call[0]).includes("zi_claim_deliveries"))).toBe(true);
  });
});

function fillForm() {
  fireEvent.change(screen.getByLabelText("Property type"), {
    target: { value: "Villa" },
  });
  fireEvent.change(screen.getByLabelText("Budget in USD"), {
    target: { value: valid.budget },
  });
  fireEvent.change(screen.getByLabelText("Purchase timeline"), {
    target: { value: valid.timeline },
  });
  fireEvent.change(screen.getByLabelText("Full name"), {
    target: { value: valid.fullName },
  });
  fireEvent.change(screen.getByLabelText("Email address"), {
    target: { value: valid.email },
  });
  fireEvent.change(screen.getByLabelText("WhatsApp number"), {
    target: { value: valid.whatsapp },
  });
}
describe("customer enquiry form", () => {
  it("saves a short enquiry without opening optional preferences and measures only confirmed leads", async () => {
    vi.stubGlobal("crypto", { randomUUID: () => uuid });
    const gtag = vi.fn();
    const previous = window.gtag;
    window.gtag = gtag;
    try {
      const fetcher = vi.fn().mockResolvedValue(new Response(JSON.stringify({
        success: true, reference: "ZI-SHORT", distributionStatus: "owner_review",
      }), { status: 201 }));
      vi.stubGlobal("fetch", fetcher);
      render(<ReferralForm />);
      expect(screen.getByText("Add property preferences (optional)").closest("details")).not.toHaveAttribute("open");
      for (const [label, value] of [["Full name", valid.fullName], ["Email address", valid.email], ["WhatsApp number", valid.whatsapp], ["Budget in USD", valid.budget]]) {
        fireEvent.change(screen.getByLabelText(label), { target: { value } });
      }
      fireEvent.click(screen.getByRole("checkbox"));
      fireEvent.submit(screen.getByRole("form", { name: "Property preferences" }));
      await waitFor(() => expect(screen.getByText("ZI-SHORT")).toBeInTheDocument());
      expect(JSON.parse(fetcher.mock.calls[0][1].body)).toMatchObject({
        propertyType: "Open to options", area: "Any area", timeline: "Exploring options", consent: true,
      });
      expect(gtag.mock.calls.filter(args => args[1] === "generate_lead")).toHaveLength(1);
      expect(JSON.stringify(gtag.mock.calls)).not.toContain(valid.email);
      expect(screen.getByText(/has not automatically shared your details with any developer/)).toBeInTheDocument();
    } finally { window.gtag = previous; }
  });

  it("requires an explicit unchecked consent and only shows confirmation after saving", async () => {
    vi.stubGlobal("crypto", { randomUUID: () => uuid });
    const fetcher = vi.fn().mockResolvedValue(
      new Response(JSON.stringify({ success: true, reference: "ZI-TEST", distributionStatus: "owner_review" }), {
        status: 201,
      }),
    );
    vi.stubGlobal("fetch", fetcher);
    render(<ReferralForm />);
    fillForm();
    const consent = screen.getByRole("checkbox");
    expect(consent).not.toBeChecked();
    fireEvent.submit(screen.getByRole("form", { name: "Property preferences" }));
    expect(fetcher).not.toHaveBeenCalled();
    fireEvent.click(consent);
    fireEvent.submit(screen.getByRole("form", { name: "Property preferences" }));
    await waitFor(() =>
      expect(screen.getByText("ZI-TEST")).toBeInTheDocument(),
    );
    expect(fetcher).toHaveBeenCalledTimes(1);
    expect(screen.getByText(/separate consent before introducing you/)).toBeInTheDocument();
  });
  it("keeps a failed enquiry retryable and does not show false success", async () => {
    vi.stubGlobal("crypto", { randomUUID: () => uuid });
    const fetcher = vi.fn().mockRejectedValue(new Error("offline"));
    vi.stubGlobal("fetch", fetcher);
    render(<ReferralForm />);
    fillForm();
    fireEvent.click(screen.getByRole("checkbox"));
    fireEvent.submit(screen.getByRole("form", { name: "Property preferences" }));
    await waitFor(() =>
      expect(screen.getByRole("alert")).toHaveTextContent(/retry/),
    );
    expect(screen.queryByText("Your preferences are saved")).not.toBeInTheDocument();
    fireEvent.submit(screen.getByRole("form", { name: "Property preferences" }));
    await waitFor(() => expect(fetcher).toHaveBeenCalledTimes(2));
    expect(JSON.parse(fetcher.mock.calls[0][1].body).requestId).toBe(
      JSON.parse(fetcher.mock.calls[1][1].body).requestId,
    );
  });
});
