create extension if not exists pgcrypto;

create table if not exists public.quote_requests (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  full_name text not null check (char_length(full_name) between 3 and 120),
  mobile text not null check (char_length(mobile) between 9 and 16),
  email text not null check (char_length(email) <= 254),
  emirate text not null check (emirate in (
    'Abu Dhabi', 'Dubai', 'Sharjah', 'Ajman', 'Fujairah',
    'Ras Al Khaimah', 'Umm Al Quwain'
  )),
  insurance_category text not null check (insurance_category in (
    'Vehicle Insurance', 'Motorcycle Insurance', 'Commercial Vehicle Insurance'
  )),
  vehicle_type text not null,
  vehicle_make text not null check (char_length(vehicle_make) <= 60),
  vehicle_model text not null check (char_length(vehicle_model) <= 60),
  manufacturing_year integer not null check (manufacturing_year between 1970 and 2100),
  coverage text not null check (coverage in ('TPL', 'Comprehensive')),
  additional_info text check (char_length(additional_info) <= 1000),
  sheet_synced_at timestamptz,
  sheet_sync_error text
);

alter table public.quote_requests
  add column if not exists sheet_synced_at timestamptz,
  add column if not exists sheet_sync_error text;

alter table public.quote_requests enable row level security;

revoke all on public.quote_requests from anon, authenticated;
grant select, insert, update on public.quote_requests to service_role;
