-- Apply only after reviewing this migration and draining/stopping all external developer dispatchers.
-- Preserves historic leads, consent versions and sent-delivery evidence.
-- Accepts the legacy consent version during a staggered rollout, but never auto-queues.
begin;
create or replace function public.zi_register_referral(p_request_id uuid,p_fingerprint text,p_rate_key text,p_payload jsonb)
returns jsonb language plpgsql security invoker set search_path = '' as $$
declare v_lead public.zi_referral_leads; v_count int; v_requests int;
begin
  perform pg_advisory_xact_lock(hashtextextended(p_request_id::text,0));
  select * into v_lead from public.zi_referral_leads where request_id=p_request_id;
  if found then
    if v_lead.fingerprint <> p_fingerprint then raise exception 'request_conflict'; end if;
    select count(*) into v_count from public.zi_referral_deliveries where lead_id=v_lead.id;
    return jsonb_build_object('reference',v_lead.reference,'lead_id',v_lead.id,'deliveries',v_count,'duplicate',true);
  end if;
  if p_payload->>'consent' is distinct from 'true' or coalesce(p_payload->>'consentVersion','') not in ('developer-network-2026-11-07','zanziinvest-intake-2026-12-27') or nullif(p_payload->>'consentText','') is null then raise exception 'consent_required'; end if;
  delete from public.zi_referral_rate_limits where expires_at < now();
  insert into public.zi_referral_rate_limits(rate_key,requests) values(p_rate_key,1)
  on conflict(rate_key) do update set requests=public.zi_referral_rate_limits.requests+1 returning requests into v_requests;
  if v_requests>5 then raise exception 'rate_limited'; end if;
  insert into public.zi_referral_leads(request_id,fingerprint,payload,consent_version,consent_text)
  values(p_request_id,p_fingerprint,p_payload,p_payload->>'consentVersion',p_payload->>'consentText') returning * into v_lead;
  -- Owner-only intake. Never create a developer delivery from initial consent.
  v_count := 0;
  return jsonb_build_object('reference',v_lead.reference,'lead_id',v_lead.id,'deliveries',v_count,'duplicate',false);
end $$;
revoke all on function public.zi_register_referral(uuid,text,text,jsonb) from public,anon,authenticated;
grant execute on function public.zi_register_referral(uuid,text,text,jsonb) to service_role;

create or replace function public.zi_claim_deliveries(p_limit int default 20)
returns jsonb language plpgsql security invoker set search_path = '' as $$
begin
  -- Manual individual consent and review are required; no automated claims.
  return '[]'::jsonb;
end $$;
revoke all on function public.zi_claim_deliveries(int) from public,anon,authenticated;
grant execute on function public.zi_claim_deliveries(int) to service_role;
-- Quarantine outstanding automatic deliveries. No historic consent is rewritten.
update public.zi_referral_deliveries
set status='needs_review', lease_token=null, leased_at=null, error_code='owner_review_required'
where status in ('pending','sending');
commit;
