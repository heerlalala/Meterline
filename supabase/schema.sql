-- Run once in the Supabase SQL editor. The app talks to these tables with the service-role key from the server only.
create table if not exists reports (
  id text primary key,
  created_at timestamptz not null default now(),
  input jsonb not null,        -- workload lines (no personal data)
  result jsonb not null
);

create table if not exists leads (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  report_id text not null references reports(id) on delete cascade,
  email text not null,
  company text not null default '',
  role text not null default '',
  spend_band text not null default '',
  kind text not null check (kind in ('report','price_alert','call'))
);
create index if not exists leads_report_idx on leads(report_id);

create table if not exists counters (
  key text primary key,
  value numeric not null default 0,
  updated_at timestamptz not null default now()
);

create or replace function bump_counter(p_key text, p_amount numeric) returns numeric
language plpgsql security definer as $$
declare new_value numeric;
begin
  insert into counters(key, value) values (p_key, p_amount)
  on conflict (key) do update set value = counters.value + p_amount, updated_at = now()
  returning value into new_value;
  return new_value;
end $$;

-- Lock everything: no anon access. Only the service-role key (server) can read or write.
alter table reports enable row level security;
alter table leads enable row level security;
alter table counters enable row level security;
revoke execute on function bump_counter(text, numeric) from public, anon, authenticated;
