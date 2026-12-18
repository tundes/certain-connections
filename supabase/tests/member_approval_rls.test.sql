begin;

select plan(27);

insert into auth.users (
  id, instance_id, aud, role, email, encrypted_password, email_confirmed_at,
  raw_app_meta_data, raw_user_meta_data, created_at, updated_at
)
values
  (
    '11111111-1111-4111-8111-111111111111',
    '00000000-0000-0000-0000-000000000000',
    'authenticated',
    'authenticated',
    'member.borough@example.test',
    '',
    now(),
    '{"provider":"email","providers":["email"]}',
    '{"first_name":"Borough","last_name":"Member","phone":"07700900101","city":"London","postcode":"SE15 5RS","country":"England","region_id":"REG-BOROUGH","church_id":"CH-BOROUGH-01","registration_consent":true,"role":"admin","admin_scope":"national"}',
    now(),
    now()
  ),
  (
    '22222222-2222-4222-8222-222222222222',
    '00000000-0000-0000-0000-000000000000',
    'authenticated',
    'authenticated',
    'member.plaistow@example.test',
    '',
    now(),
    '{"provider":"email","providers":["email"]}',
    '{"first_name":"Plaistow","last_name":"Member","phone":"07700900102","city":"London","postcode":"E13 0AA","country":"England","region_id":"REG-PLAISTOW","church_id":"CH-PLAISTOW-01","registration_consent":true}',
    now(),
    now()
  ),
  (
    '44444444-4444-4444-8444-444444444444',
    '00000000-0000-0000-0000-000000000000',
    'authenticated',
    'authenticated',
    'member.hackney@example.test',
    '',
    now(),
    '{"provider":"email","providers":["email"]}',
    '{"first_name":"Hackney","last_name":"Member","phone":"07700900103","city":"London","postcode":"E8 1AA","country":"England","region_id":"REG-BOROUGH","church_id":"CH-BOROUGH-02","registration_consent":true}',
    now(),
    now()
  ),
  (
    '33333333-3333-4333-8333-333333333333',
    '00000000-0000-0000-0000-000000000000',
    'authenticated',
    'authenticated',
    'admin.borough@example.test',
    '',
    now(),
    '{"provider":"email","providers":["email"]}',
    '{}',
    now(),
    now()
  ),
  (
    '55555555-5555-4555-8555-555555555555',
    '00000000-0000-0000-0000-000000000000',
    'authenticated',
    'authenticated',
    'admin.clapham@example.test',
    '',
    now(),
    '{"provider":"email","providers":["email"]}',
    '{}',
    now(),
    now()
  ),
  (
    '66666666-6666-4666-8666-666666666666',
    '00000000-0000-0000-0000-000000000000',
    'authenticated',
    'authenticated',
    'admin.national@example.test',
    '',
    now(),
    '{"provider":"email","providers":["email"]}',
    '{}',
    now(),
    now()
  );

update public.profiles
set role = 'admin',
    admin_scope = 'regional',
    assigned_region_id = 'REG-BOROUGH'
where id = '33333333-3333-4333-8333-333333333333';
update public.profiles
set role = 'admin',
    admin_scope = 'local_church',
    assigned_church_id = 'CH-BOROUGH-01'
where id = '55555555-5555-4555-8555-555555555555';
update public.profiles
set role = 'admin',
    admin_scope = 'national'
where id = '66666666-6666-4666-8666-666666666666';

select ok(
  not has_table_privilege('anon', 'public.members', 'select'),
  'anonymous users cannot read member records'
);
select ok(
  not has_table_privilege('anon', 'public.members', 'insert'),
  'anonymous users cannot insert member records'
);
select ok(
  not has_table_privilege('authenticated', 'public.members', 'insert'),
  'signed-in users cannot create member records directly'
);
select ok(
  not has_table_privilege('authenticated', 'public.members', 'delete'),
  'signed-in users cannot delete member records'
);
select ok(
  not has_table_privilege('authenticated', 'public.profiles', 'update'),
  'signed-in users cannot change profile roles or scopes'
);
select ok(
  has_column_privilege('authenticated', 'public.members', 'status', 'update'),
  'signed-in users have only the column grant required for approval'
);
select ok(
  not has_column_privilege('authenticated', 'public.members', 'user_id', 'update'),
  'signed-in users cannot change member ownership'
);

set local role anon;
select is((select count(*) from public.regions), 11::bigint, 'anonymous users can read church regions');
select ok((select count(*) > 0 from public.churches), 'anonymous users can read church locations');
reset role;

select set_config('request.jwt.claim.sub', '11111111-1111-4111-8111-111111111111', true);
select set_config(
  'request.jwt.claims',
  '{"sub":"11111111-1111-4111-8111-111111111111","role":"authenticated"}',
  true
);
set local role authenticated;
select is((select count(*) from public.profiles), 1::bigint, 'members can read only their own profile');
select results_eq(
  $$select role from public.profiles where id = '11111111-1111-4111-8111-111111111111'$$,
  array['member']::text[],
  'signup metadata cannot grant administrator privileges'
);
select is((select count(*) from public.members), 1::bigint, 'members can read their own registration');
select is(
  (select count(*) from public.members where user_id = '22222222-2222-4222-8222-222222222222'),
  0::bigint,
  'members cannot read another member registration'
);
select results_eq(
  $$select status from public.members where user_id = '11111111-1111-4111-8111-111111111111'$$,
  array['pending']::text[],
  'new registrations start pending'
);
update public.members
set status = 'active'
where user_id = '11111111-1111-4111-8111-111111111111';
select results_eq(
  $$select status from public.members where user_id = '11111111-1111-4111-8111-111111111111'$$,
  array['pending']::text[],
  'members cannot approve themselves'
);
select throws_ok(
  $$update public.profiles set role = 'admin' where id = '11111111-1111-4111-8111-111111111111'$$,
  '42501',
  null,
  'members cannot elevate their profile role'
);
reset role;

select set_config('request.jwt.claim.sub', '33333333-3333-4333-8333-333333333333', true);
select set_config(
  'request.jwt.claims',
  '{"sub":"33333333-3333-4333-8333-333333333333","role":"authenticated"}',
  true
);
set local role authenticated;
select is((select count(*) from public.members), 2::bigint, 'regional admins see registrations in their assigned region');
select is(
  (select count(*) from public.members where user_id = '22222222-2222-4222-8222-222222222222'),
  0::bigint,
  'regional admins cannot see registrations outside their assigned region'
);
select is(
  (
    with approved as (
      update public.members set status = 'active'
      where user_id = '11111111-1111-4111-8111-111111111111'
      returning id
    )
    select count(*) from approved
  ),
  1::bigint,
  'regional admins can approve a pending registration in their region'
);
select is(
  (
    with approved as (
      update public.members set status = 'active'
      where user_id = '22222222-2222-4222-8222-222222222222'
      returning id
    )
    select count(*) from approved
  ),
  0::bigint,
  'regional admins cannot approve registrations outside their region'
);
reset role;

select set_config('request.jwt.claim.sub', '55555555-5555-4555-8555-555555555555', true);
select set_config(
  'request.jwt.claims',
  '{"sub":"55555555-5555-4555-8555-555555555555","role":"authenticated"}',
  true
);
set local role authenticated;
select is(
  (select count(*) from public.members where church_id = 'CH-BOROUGH-01'),
  1::bigint,
  'local admins see registrations for their assigned church'
);
select is(
  (select count(*) from public.members where user_id = '44444444-4444-4444-8444-444444444444'),
  0::bigint,
  'local admins cannot see another church in the same region'
);
reset role;

select set_config('request.jwt.claim.sub', '66666666-6666-4666-8666-666666666666', true);
select set_config(
  'request.jwt.claims',
  '{"sub":"66666666-6666-4666-8666-666666666666","role":"authenticated"}',
  true
);
set local role authenticated;
select is((select count(*) from public.members), 3::bigint, 'national admins can read all registrations');
select is(
  (
    with approved as (
      update public.members set status = 'active'
      where user_id = '22222222-2222-4222-8222-222222222222'
      returning id
    )
    select count(*) from approved
  ),
  1::bigint,
  'national admins can approve registrations across regions'
);
reset role;

select set_config('request.jwt.claim.sub', '22222222-2222-4222-8222-222222222222', true);
select set_config(
  'request.jwt.claims',
  '{"sub":"22222222-2222-4222-8222-222222222222","role":"authenticated"}',
  true
);
set local role authenticated;
select is((select count(*) from public.members), 1::bigint, 'a second member still sees only their own registration');
select results_eq(
  $$select status from public.members where user_id = '22222222-2222-4222-8222-222222222222'$$,
  array['active']::text[],
  'a member can read their record after approval'
);
select is(
  (select count(*) from public.members where user_id = '11111111-1111-4111-8111-111111111111'),
  0::bigint,
  'members cannot read an approved registration belonging to someone else'
);
reset role;

select * from finish();
rollback;
