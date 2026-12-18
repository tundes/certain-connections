create table public.regions (
  id text primary key,
  name text not null unique
);

create table public.churches (
  id text primary key,
  region_id text not null references public.regions(id),
  name text not null,
  location text not null,
  constraint churches_id_region_unique unique (id, region_id)
);

insert into public.regions (id, name) values
  ('REG-BOROUGH', 'Borough Region'),
  ('REG-PLAISTOW', 'Plaistow Region'),
  ('REG-WEST-MIDLANDS', 'West Midlands Region'),
  ('REG-EAST-MIDLANDS', 'East Midlands Region'),
  ('REG-GREATER-MANCHESTER', 'Greater Manchester Region'),
  ('REG-YORKSHIRE-HUMBER', 'Yorkshire and Humber Region'),
  ('REG-NORTH-EAST-CUMBRIA', 'North East and Cumbria Region'),
  ('REG-MERSEYSIDE-WALES', 'Merseyside and Wales Region'),
  ('REG-SCOTLAND', 'Scotland Region'),
  ('REG-UNASSIGNED', 'Unassigned / Pending Regional Confirmation'),
  ('REG-SOUTH-WEST', 'South West Region');

with church_locations(region_id, location, church_number) as (
  select 'REG-BOROUGH', locations.location, locations.church_number
  from unnest(array['Clapham', 'Hackney', 'Harlesden', 'Bournemouth', 'Portsmouth', 'Southampton', 'Salisbury', 'Isle of Wight']) with ordinality as locations(location, church_number)
  union all
  select 'REG-PLAISTOW', locations.location, locations.church_number
  from unnest(array['Plaistow', 'Tottenham', 'Chingford', 'Harlow', 'Cambridge', 'Norwich', 'Romford', 'Great Yarmouth']) with ordinality as locations(location, church_number)
  union all
  select 'REG-WEST-MIDLANDS', locations.location, locations.church_number
  from unnest(array['Birmingham', 'Dudley', 'Edgbaston', 'Telford', 'Wolverhampton', 'Walsall', 'Stoke-on-Trent', 'Worcester', 'Crewe', 'Redditch', 'Warwick']) with ordinality as locations(location, church_number)
  union all
  select 'REG-EAST-MIDLANDS', locations.location, locations.church_number
  from unnest(array['Coventry', 'Leicester', 'Derby', 'Rugby', 'Peterborough', 'Nottingham', 'Lincoln']) with ordinality as locations(location, church_number)
  union all
  select 'REG-GREATER-MANCHESTER', locations.location, locations.church_number
  from unnest(array['Reddish', 'Moston', 'Oldham', 'Wythenshawe', 'Bolton', 'Rochdale']) with ordinality as locations(location, church_number)
  union all
  select 'REG-YORKSHIRE-HUMBER', locations.location, locations.church_number
  from unnest(array['Leeds', 'Sheffield', 'Bradford', 'Huddersfield', 'Hull', 'Grimsby']) with ordinality as locations(location, church_number)
  union all
  select 'REG-NORTH-EAST-CUMBRIA', locations.location, locations.church_number
  from unnest(array['Newcastle upon Tyne', 'Sunderland', 'Middlesbrough', 'Hartlepool', 'Carlisle', 'Workington', 'Scarborough']) with ordinality as locations(location, church_number)
  union all
  select 'REG-MERSEYSIDE-WALES', locations.location, locations.church_number
  from unnest(array['Liverpool', 'Cardiff', 'Swansea', 'Newport', 'Pontypridd']) with ordinality as locations(location, church_number)
  union all
  select 'REG-SCOTLAND', locations.location, locations.church_number
  from unnest(array['Glasgow', 'Aberdeen', 'Dundee', 'Edinburgh, Granton', 'Edinburgh, Sighthill', 'Inverness', 'Motherwell']) with ordinality as locations(location, church_number)
  union all
  select 'REG-UNASSIGNED', locations.location, locations.church_number
  from unnest(array['Dulwich', 'Woolwich', 'Hounslow', 'Milton Keynes', 'Watford', 'Basildon']) with ordinality as locations(location, church_number)
  union all
  select 'REG-SOUTH-WEST', locations.location, locations.church_number
  from unnest(array['Bristol']) with ordinality as locations(location, church_number)
)
insert into public.churches (id, region_id, name, location)
select
  'CH-' || replace(region_id, 'REG-', '') || '-' || lpad(church_number::text, 2, '0'),
  region_id,
  'Deeper Life Bible Church ' || location,
  location
from church_locations;

create sequence public.member_number_seq;

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null unique,
  role text not null default 'member' check (role in ('member', 'admin')),
  admin_scope text check (admin_scope in ('national', 'regional', 'local_church')),
  assigned_region_id text references public.regions(id),
  assigned_church_id text references public.churches(id),
  created_at timestamptz not null default now(),
  constraint profiles_role_scope_check check (
    (role = 'member' and admin_scope is null and assigned_region_id is null and assigned_church_id is null)
    or (role = 'admin' and (
      (admin_scope = 'national' and assigned_region_id is null and assigned_church_id is null)
      or (admin_scope = 'regional' and assigned_region_id is not null and assigned_church_id is null)
      or (admin_scope = 'local_church' and assigned_region_id is null and assigned_church_id is not null)
    ))
  )
);

create table public.members (
  id text primary key default (
    'DLUK-' || to_char(current_date, 'YYYY') || '-' ||
    lpad(nextval('public.member_number_seq')::text, 6, '0')
  ),
  user_id uuid not null unique references public.profiles(id) on delete cascade,
  first_name text not null check (length(trim(first_name)) between 1 and 80),
  last_name text not null check (length(trim(last_name)) between 1 and 80),
  email text not null unique,
  phone text not null check (
    length(trim(phone)) between 1 and 30
    and trim(phone) ~* '^([+]44[[:space:]]?|0)([0-9][[:space:]]?){9,10}$'
  ),
  date_of_birth date,
  city text not null check (length(trim(city)) between 1 and 100),
  postcode text not null check (
    length(trim(postcode)) between 1 and 16
    and trim(postcode) ~* '^([A-Z]{1,2}[0-9][A-Z0-9]?[[:space:]]?[0-9][A-Z]{2}|GIR[[:space:]]?0AA)$'
  ),
  country text not null check (country in ('England', 'Scotland', 'Wales', 'Northern Ireland')),
  region_id text not null,
  church_id text not null,
  status text not null default 'pending' check (status in ('pending', 'active', 'inactive')),
  joined date not null default current_date,
  created_at timestamptz not null default now(),
  constraint members_church_region_fkey
    foreign key (church_id, region_id)
    references public.churches(id, region_id)
);

create function public.handle_new_auth_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  metadata jsonb := coalesce(new.raw_user_meta_data, '{}'::jsonb);
begin
  insert into public.profiles (id, email)
  values (new.id, lower(new.email));

  if metadata ?& array[
    'first_name',
    'last_name',
    'phone',
    'city',
    'postcode',
    'country',
    'region_id',
    'church_id'
  ] and metadata->>'registration_consent' = 'true' then
    insert into public.members (
      user_id,
      first_name,
      last_name,
      email,
      phone,
      date_of_birth,
      city,
      postcode,
      country,
      region_id,
      church_id
    )
    values (
      new.id,
      trim(metadata->>'first_name'),
      trim(metadata->>'last_name'),
      lower(new.email),
      trim(metadata->>'phone'),
      nullif(metadata->>'date_of_birth', '')::date,
      trim(metadata->>'city'),
      upper(trim(metadata->>'postcode')),
      metadata->>'country',
      metadata->>'region_id',
      metadata->>'church_id'
    );
  end if;

  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_auth_user();

create function public.can_manage_member(member_region_id text, member_church_id text)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.profiles as profile
    where profile.id = (select auth.uid())
      and profile.role = 'admin'
      and (
        profile.admin_scope = 'national'
        or (profile.admin_scope = 'regional' and profile.assigned_region_id = member_region_id)
        or (profile.admin_scope = 'local_church' and profile.assigned_church_id = member_church_id)
      )
  );
$$;

revoke all on function public.handle_new_auth_user() from public, anon, authenticated;
revoke all on function public.can_manage_member(text, text) from public, anon, authenticated;
grant execute on function public.can_manage_member(text, text) to authenticated;

alter table public.regions enable row level security;
alter table public.churches enable row level security;
alter table public.profiles enable row level security;
alter table public.members enable row level security;

revoke all on table public.regions, public.churches from anon, authenticated;
revoke all on table public.profiles, public.members from anon, authenticated;

grant select on table public.regions, public.churches to anon, authenticated;
grant select on table public.profiles to authenticated;
grant select on table public.members to authenticated;
grant update (status) on table public.members to authenticated;

create policy "Public can read regions"
  on public.regions for select
  to anon, authenticated
  using (true);

create policy "Public can read churches"
  on public.churches for select
  to anon, authenticated
  using (true);

create policy "Users can read their own profile"
  on public.profiles for select
  to authenticated
  using (id = (select auth.uid()));

create policy "Members and scoped admins can read member records"
  on public.members for select
  to authenticated
  using (
    user_id = (select auth.uid())
    or (select public.can_manage_member(region_id, church_id))
  );

create policy "Scoped admins can approve pending members"
  on public.members for update
  to authenticated
  using (
    status = 'pending'
    and (select public.can_manage_member(region_id, church_id))
  )
  with check (
    status = 'active'
    and (select public.can_manage_member(region_id, church_id))
  );
