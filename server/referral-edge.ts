import { fetchWithTimeout } from "../src/lib/fetch-timeout.js";
import type { ReferralInput } from "../src/lib/referral-contract.js";
import { StoreError, type Registration, type Env } from "./referral-store.js";

// Read server-only credentials from the caller's runtime environment.
export async function registerThroughEdge(input: ReferralInput, ip: string, fetcher = fetch, env: Env = process.env): Promise<Registration> {
 const EDGE_URL = env.SUPABASE_EDGE_URL || "";
 const ANON_KEY = env.SUPABASE_EDGE_ANON_KEY || "";
 if (!EDGE_URL || !ANON_KEY) throw new StoreError(503, "Edge referral storage is not configured.");
 const response=await fetchWithTimeout(EDGE_URL,{method:"POST",headers:{"Content-Type":"application/json",Authorization:`Bearer ${ANON_KEY}`,apikey:ANON_KEY},body:JSON.stringify({input,ip})},15000,fetcher);
 if(!response.ok)throw new StoreError([400,409,429].includes(response.status)?response.status:503,"Referral storage unavailable.");
 const data=await response.json();
 if(typeof data.reference!=="string"||typeof data.lead_id!=="string"||data.deliveries!==0)throw new StoreError(503,"Invalid storage response.");
 return data;
}
