-- Allow the public quote form to submit through Supabase REST without an Edge Function.
-- Public roles may insert quote fields only. They cannot read, update, or delete rows.
revoke all on public.quote_requests from anon, authenticated;
grant insert (
  full_name,
  mobile,
  email,
  emirate,
  insurance_category,
  vehicle_type,
  vehicle_make,
  vehicle_model,
  manufacturing_year,
  coverage,
  additional_info
) on public.quote_requests to anon, authenticated;

drop policy if exists quote_requests_public_insert on public.quote_requests;
create policy quote_requests_public_insert
on public.quote_requests
for insert
to anon, authenticated
with check (
  char_length(full_name) between 3 and 120
  and mobile ~ '^\+?[0-9 ]{9,15}$'
  and email ~ '^[^@[:space:]]+@[^@[:space:]]+[.][^@[:space:]]+$'
  and emirate in (
    'Abu Dhabi', 'Dubai', 'Sharjah', 'Ajman', 'Fujairah',
    'Ras Al Khaimah', 'Umm Al Quwain'
  )
  and (
    (insurance_category = 'Vehicle Insurance' and vehicle_type in ('Sedan', 'Saloon', 'Station Wagon', 'MPV', 'Pickup Vehicle'))
    or (insurance_category = 'Motorcycle Insurance' and vehicle_type in ('Personal Motorcycle', 'Other Motorcycle Category'))
    or (insurance_category = 'Commercial Vehicle Insurance' and vehicle_type in ('Heavy Truck', 'Hand Truck', 'Trailer', 'Bus', 'Water Tanker', 'Other Commercial Vehicle'))
  )
  and char_length(vehicle_make) between 1 and 60
  and char_length(vehicle_model) between 1 and 60
  and manufacturing_year between 1970 and extract(year from now())::integer + 1
  and coverage in ('TPL', 'Comprehensive')
  and (additional_info is null or char_length(additional_info) <= 1000)
);
