-- Run on an isolated staging database after referral-setup, owner-notifications and owner-first migration.
-- All synthetic records are rolled back. No real customer data or external sends.
begin;
do $$
declare
  rid uuid := gen_random_uuid();
  marker text := 'owner-first-test-' || rid::text;
  result jsonb; result2 jsonb; lead uuid;
begin
  insert into public.zi_developer_partners(name,email,active,agreement_reference,agreement_confirmed_at)
  values ('Synthetic active partner', marker || '@example.test', true, marker, now());
  result := public.zi_register_referral(rid,marker,marker,jsonb_build_object(
    'consent',true,'consentVersion','zanziinvest-intake-2026-12-27','consentText','Synthetic consent for owner contact only',
    'fullName','Synthetic Test','email','buyer@example.test','whatsapp','+255700000000','purpose','Rental income'));
  lead := (result->>'lead_id')::uuid;
  if (result->>'deliveries')::int <> 0 or exists(select 1 from public.zi_referral_deliveries where lead_id=lead) then
    raise exception 'Initial contact generated an external delivery';
  end if;
  if not exists(select 1 from public.zi_owner_notifications where lead_id=lead) then raise exception 'Missing owner notice'; end if;
  result2 := public.zi_register_referral(rid,marker,marker,jsonb_build_object('consent',true));
  if not (result2->>'duplicate')::boolean or result2->>'reference' <> result->>'reference' then raise exception 'Duplicate retry failed'; end if;
  if public.zi_claim_deliveries(20) <> '[]'::jsonb then raise exception 'External dispatcher not disabled'; end if;
end $$;
rollback;
