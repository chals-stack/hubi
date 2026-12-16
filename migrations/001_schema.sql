create table "user" (
  id text primary key,
  name text not null,
  email text not null unique,
  "emailVerified" boolean not null default false,
  image text,
  "createdAt" timestamptz not null default now(),
  "updatedAt" timestamptz not null default now(),
  role text not null default 'visiteur',
  "communityId" text,
  constraint user_role_check check (role in ('admin', 'responsable', 'visiteur'))
);

create table "session" (
  id text primary key,
  "expiresAt" timestamptz not null,
  token text not null unique,
  "createdAt" timestamptz not null default now(),
  "updatedAt" timestamptz not null default now(),
  "ipAddress" text,
  "userAgent" text,
  "userId" text not null references "user"(id) on delete cascade
);

create table "account" (
  id text primary key,
  "accountId" text not null,
  "providerId" text not null,
  "userId" text not null references "user"(id) on delete cascade,
  "accessToken" text,
  "refreshToken" text,
  "idToken" text,
  "accessTokenExpiresAt" timestamptz,
  "refreshTokenExpiresAt" timestamptz,
  scope text,
  password text,
  "createdAt" timestamptz not null default now(),
  "updatedAt" timestamptz not null default now(),
  unique ("providerId", "accountId")
);

create table "verification" (
  id text primary key,
  identifier text not null,
  value text not null,
  "expiresAt" timestamptz not null,
  "createdAt" timestamptz not null default now(),
  "updatedAt" timestamptz not null default now()
);

create table app_secrets (
  name text primary key,
  value text not null,
  created_at timestamptz not null default now()
);

create table demo_accounts (
  email text primary key,
  password text not null,
  role_label text not null,
  person_name text not null
);

create table communities (
  id text primary key,
  name text not null,
  slug text not null unique,
  summary text not null,
  description text not null,
  domains text[] not null,
  status text not null,
  neighborhood text not null,
  audience text not null,
  is_public boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint communities_status_check check (status in ('active', 'pause', 'archive'))
);

create table referents (
  id text primary key,
  community_id text not null references communities(id),
  full_name text not null,
  role_title text not null,
  phone text,
  email text,
  consent boolean not null,
  consent_at timestamptz,
  consent_text text not null,
  created_at timestamptz not null default now(),
  constraint referents_consent_check check (consent = true)
);

create table events (
  id text primary key,
  community_id text not null references communities(id),
  title text not null,
  summary text not null,
  description text not null,
  starts_at timestamptz not null,
  ends_at timestamptz not null,
  location text not null,
  status text not null,
  attendance_count integer not null default 0,
  youth_count integer not null default 0,
  notes text not null default '',
  report text not null default '',
  report_source text not null default '',
  is_public boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint events_status_check check (status in ('planned', 'done', 'cancelled'))
);

create table registrations (
  id text primary key,
  event_id text not null references events(id),
  display_name text not null,
  consent boolean not null,
  consent_at timestamptz not null,
  source text not null,
  status text not null,
  created_at timestamptz not null default now(),
  constraint registrations_consent_check check (consent = true),
  constraint registrations_status_check check (status in ('registered', 'attended', 'cancelled'))
);

create table conventions (
  id text primary key,
  community_id text not null references communities(id),
  title text not null,
  reference_code text not null,
  signed_on date not null,
  starts_on date not null,
  expires_on date not null,
  summary text not null,
  document_name text not null,
  document_text text not null,
  alert_days integer not null default 45,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table audit_log (
  id text primary key,
  actor_id text,
  actor_label text not null,
  action text not null,
  entity text not null,
  entity_id text,
  detail text,
  created_at timestamptz not null default now()
);

create table integration_events (
  id text primary key,
  provider text not null,
  action text not null,
  status text not null,
  summary text not null,
  created_at timestamptz not null default now()
);

create table whatsapp_threads (
  phone text primary key,
  step text not null default 'menu',
  event_id text,
  updated_at timestamptz not null default now()
);

create table whatsapp_messages (
  id text primary key,
  phone text not null,
  direction text not null,
  body text not null,
  created_at timestamptz not null default now()
);

create table app_settings (
  key text primary key,
  value text not null
);

create index events_community_starts_idx on events (community_id, starts_at);
create index registrations_event_idx on registrations (event_id);
create index referents_community_idx on referents (community_id);
create index conventions_expires_idx on conventions (expires_on);
create index audit_log_created_idx on audit_log (created_at desc);
create index whatsapp_messages_phone_idx on whatsapp_messages (phone, created_at);
