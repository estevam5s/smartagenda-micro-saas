-- ============================================================================
-- SmartAgenda · SaaS Multi-Tenant — Esquema de produção (PostgreSQL 17 / Supabase)
-- ----------------------------------------------------------------------------
-- SUPERSET do schema do APP MOBILE: mantém 100% as tabelas/colunas/enums/RLS que
-- o app já consome (tenants/users/clients/services/products/barbers/appointments/
-- sales/sale_items/payments/stock_movements/audit_logs) — para o app apontar para
-- este backend sem mudanças — e ADICIONA as camadas SaaS (franquias/unidades,
-- planos/billing, fidelidade, marketing, IA, admin, notificações).
-- Compatível com get_user_tenant_id() usado pelo app.
-- ============================================================================

create extension if not exists "uuid-ossp" with schema extensions;
create extension if not exists pgcrypto    with schema extensions;
create extension if not exists vector       with schema extensions;
create extension if not exists pg_trgm      with schema extensions;
create extension if not exists unaccent     with schema extensions;
set search_path = public, extensions, pg_catalog;

-- ----------------------------------------------------------------------------
-- ENUMS (do app + SaaS)
-- ----------------------------------------------------------------------------
do $$ begin create type user_role as enum ('admin','barber','attendant'); exception when duplicate_object then null; end $$;
do $$ begin create type appointment_status as enum ('scheduled','confirmed','in_progress','completed','cancelled','no_show'); exception when duplicate_object then null; end $$;
do $$ begin create type payment_method as enum ('cash','credit_card','debit_card','pix','other'); exception when duplicate_object then null; end $$;
do $$ begin create type stock_movement_type as enum ('purchase','sale','adjustment','return'); exception when duplicate_object then null; end $$;
do $$ begin create type plan_tier as enum ('free','starter','professional','business','enterprise'); exception when duplicate_object then null; end $$;
do $$ begin create type subscription_status as enum ('trialing','active','past_due','canceled','incomplete','incomplete_expired','unpaid','paused'); exception when duplicate_object then null; end $$;
do $$ begin create type platform_role as enum ('user','admin','superadmin'); exception when duplicate_object then null; end $$;

create or replace function update_updated_at() returns trigger as $$ begin new.updated_at = now(); return new; end; $$ language plpgsql;
create or replace function normalize_text(t text) returns text language sql immutable as $$
  select lower(extensions.unaccent('extensions.unaccent'::regdictionary, coalesce(t, '')));
$$;

-- ============================================================================
-- TENANTS (com extensão SaaS: plan, stripe, trial, franquia)
-- ============================================================================
create table if not exists tenants (
  id uuid primary key default uuid_generate_v4(),
  name varchar(255) not null,
  slug varchar(100) unique not null,
  logo_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  settings jsonb default '{
    "business_hours":{"monday":{"open":"09:00","close":"18:00"},"tuesday":{"open":"09:00","close":"18:00"},"wednesday":{"open":"09:00","close":"18:00"},"thursday":{"open":"09:00","close":"18:00"},"friday":{"open":"09:00","close":"18:00"},"saturday":{"open":"09:00","close":"14:00"},"sunday":{"open":null,"close":null}},
    "default_appointment_duration":30,"low_stock_threshold":10,"currency":"BRL","timezone":"America/Sao_Paulo"
  }'::jsonb,
  -- camada SaaS (aditiva — o app ignora estas colunas)
  plan plan_tier not null default 'free',
  owner_id uuid,
  franchise_id uuid,
  stripe_customer_id text unique,
  trial_ends_at timestamptz default (now() + interval '14 days'),
  is_franchisor boolean not null default false,
  business_type varchar(50) default 'barbearia'
);
create index if not exists idx_tenants_slug on tenants(slug);
drop trigger if exists update_tenants_updated_at on tenants;
create trigger update_tenants_updated_at before update on tenants for each row execute function update_updated_at();

-- FRANCHISES / UNITS (camada SaaS)
create table if not exists franchises (
  id uuid primary key default uuid_generate_v4(),
  tenant_id uuid not null references tenants(id) on delete cascade,
  name varchar(255) not null, code varchar(50), royalty_pct numeric(5,2) default 0,
  created_at timestamptz not null default now()
);
create table if not exists units (
  id uuid primary key default uuid_generate_v4(),
  tenant_id uuid not null references tenants(id) on delete cascade,
  franchise_id uuid references franchises(id) on delete set null,
  name varchar(255) not null, slug varchar(100) not null,
  address jsonb default '{}'::jsonb, phone varchar(20), is_active boolean not null default true,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now(),
  unique (tenant_id, slug)
);

-- ============================================================================
-- USERS (app: id=auth.uid, tenant_id, role) + platform_role p/ admin do SaaS
-- ============================================================================
create table if not exists users (
  id uuid primary key references auth.users(id) on delete cascade,
  tenant_id uuid references tenants(id) on delete cascade,
  email varchar(255) not null,
  full_name varchar(255) not null,
  role user_role not null default 'attendant',
  avatar_url text,
  is_active boolean not null default true,
  platform_role platform_role not null default 'user',  -- aditivo: admin do SaaS
  phone varchar(20),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (tenant_id, email)
);
create index if not exists idx_users_tenant on users(tenant_id);
create index if not exists idx_users_role on users(role);
drop trigger if exists update_users_updated_at on users;
create trigger update_users_updated_at before update on users for each row execute function update_updated_at();

-- ============================================================================
-- CLIENTS (app) + fidelidade (aditivo)
-- ============================================================================
create table if not exists clients (
  id uuid primary key default uuid_generate_v4(),
  tenant_id uuid not null references tenants(id) on delete cascade,
  name varchar(255) not null, phone varchar(20), email varchar(255),
  birth_date date, is_vip boolean not null default false, notes text,
  loyalty_points int not null default 0, cashback_balance numeric(10,2) not null default 0,
  avatar_url text, total_spent numeric(12,2) not null default 0, visits_count int not null default 0,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create index if not exists idx_clients_tenant on clients(tenant_id);
create index if not exists idx_clients_name on clients(tenant_id, name);
create index if not exists idx_clients_phone on clients(tenant_id, phone);
create index if not exists idx_clients_name_trgm on clients using gin(normalize_text(name) gin_trgm_ops);
drop trigger if exists update_clients_updated_at on clients;
create trigger update_clients_updated_at before update on clients for each row execute function update_updated_at();

-- SERVICES (app) + categoria
create table if not exists services (
  id uuid primary key default uuid_generate_v4(),
  tenant_id uuid not null references tenants(id) on delete cascade,
  name varchar(255) not null, description text,
  price decimal(10,2) not null check (price >= 0),
  duration_minutes integer not null default 30 check (duration_minutes > 0),
  is_active boolean not null default true, category varchar(100),
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create index if not exists idx_services_tenant on services(tenant_id);
drop trigger if exists update_services_updated_at on services;
create trigger update_services_updated_at before update on services for each row execute function update_updated_at();

-- PRODUCTS (app)
create table if not exists products (
  id uuid primary key default uuid_generate_v4(),
  tenant_id uuid not null references tenants(id) on delete cascade,
  name varchar(255) not null, description text, sku varchar(100), category varchar(100),
  price decimal(10,2) not null check (price >= 0), cost decimal(10,2) check (cost >= 0),
  stock_quantity integer not null default 0 check (stock_quantity >= 0),
  low_stock_alert integer default 10, is_active boolean not null default true, image_url text,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now(),
  unique (tenant_id, sku)
);
create index if not exists idx_products_tenant on products(tenant_id);
create index if not exists idx_products_low_stock on products(tenant_id) where stock_quantity <= low_stock_alert;
drop trigger if exists update_products_updated_at on products;
create trigger update_products_updated_at before update on products for each row execute function update_updated_at();

-- BARBERS (app) + metas/folgas (aditivo)
create table if not exists barbers (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references users(id) on delete cascade,
  tenant_id uuid not null references tenants(id) on delete cascade,
  specialty text, commission_rate decimal(5,2) default 0 check (commission_rate >= 0 and commission_rate <= 100),
  is_active boolean not null default true, monthly_goal numeric(10,2) default 0,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now(),
  unique (user_id)
);
create index if not exists idx_barbers_tenant on barbers(tenant_id);
drop trigger if exists update_barbers_updated_at on barbers;
create trigger update_barbers_updated_at before update on barbers for each row execute function update_updated_at();

-- APPOINTMENTS (app)
create table if not exists appointments (
  id uuid primary key default uuid_generate_v4(),
  tenant_id uuid not null references tenants(id) on delete cascade,
  client_id uuid not null references clients(id) on delete cascade,
  barber_id uuid not null references barbers(id) on delete cascade,
  service_id uuid not null references services(id) on delete restrict,
  scheduled_at timestamptz not null, duration_minutes integer not null default 30,
  status appointment_status not null default 'scheduled',
  notes text, reminder_sent boolean not null default false,
  created_by uuid references users(id),
  created_at timestamptz not null default now(), updated_at timestamptz not null default now(),
  end_at timestamptz
);
create index if not exists idx_appointments_tenant on appointments(tenant_id);
create index if not exists idx_appointments_barber_date on appointments(barber_id, scheduled_at);
create index if not exists idx_appointments_date_range on appointments(tenant_id, scheduled_at);
create index if not exists idx_appointments_status on appointments(tenant_id, status);
create unique index if not exists idx_appointments_no_conflicts on appointments(barber_id, scheduled_at) where status not in ('cancelled','no_show');
drop trigger if exists update_appointments_updated_at on appointments;
create trigger update_appointments_updated_at before update on appointments for each row execute function update_updated_at();

create or replace function set_appointment_end_at() returns trigger as $$
begin new.end_at = new.scheduled_at + (new.duration_minutes || ' minutes')::interval; return new; end;
$$ language plpgsql;
drop trigger if exists trigger_set_appointment_end_at on appointments;
create trigger trigger_set_appointment_end_at before insert or update on appointments for each row execute function set_appointment_end_at();

-- SALES / SALE_ITEMS / PAYMENTS / STOCK_MOVEMENTS / AUDIT_LOGS (app)
create table if not exists sales (
  id uuid primary key default uuid_generate_v4(),
  tenant_id uuid not null references tenants(id) on delete cascade,
  client_id uuid references clients(id) on delete set null,
  appointment_id uuid references appointments(id) on delete set null,
  sale_date timestamptz not null default now(),
  subtotal decimal(10,2) not null default 0, discount_amount decimal(10,2) not null default 0 check (discount_amount >= 0),
  total decimal(10,2) not null default 0, notes text, receipt_url text,
  created_by uuid references users(id),
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create index if not exists idx_sales_tenant on sales(tenant_id);
create index if not exists idx_sales_date on sales(tenant_id, sale_date);
drop trigger if exists update_sales_updated_at on sales;
create trigger update_sales_updated_at before update on sales for each row execute function update_updated_at();

create table if not exists sale_items (
  id uuid primary key default uuid_generate_v4(),
  tenant_id uuid not null references tenants(id) on delete cascade,
  sale_id uuid not null references sales(id) on delete cascade,
  service_id uuid references services(id) on delete restrict,
  product_id uuid references products(id) on delete restrict,
  barber_id uuid references barbers(id) on delete set null,
  item_name varchar(255) not null, quantity integer not null default 1 check (quantity > 0),
  unit_price decimal(10,2) not null, total_price decimal(10,2) not null,
  created_at timestamptz not null default now(),
  constraint check_item_type check ((service_id is not null and product_id is null) or (service_id is null and product_id is not null))
);
create index if not exists idx_sale_items_sale on sale_items(sale_id);
create index if not exists idx_sale_items_barber on sale_items(barber_id);

create table if not exists payments (
  id uuid primary key default uuid_generate_v4(),
  tenant_id uuid not null references tenants(id) on delete cascade,
  sale_id uuid not null references sales(id) on delete cascade,
  payment_method payment_method not null, amount decimal(10,2) not null check (amount > 0),
  payment_date timestamptz not null default now(), created_at timestamptz not null default now()
);
create index if not exists idx_payments_tenant on payments(tenant_id);
create index if not exists idx_payments_sale on payments(sale_id);

create table if not exists stock_movements (
  id uuid primary key default uuid_generate_v4(),
  tenant_id uuid not null references tenants(id) on delete cascade,
  product_id uuid not null references products(id) on delete cascade,
  movement_type stock_movement_type not null, quantity integer not null,
  reference_id uuid, reference_type varchar(50), notes text,
  created_by uuid references users(id), created_at timestamptz not null default now()
);
create index if not exists idx_stock_movements_product on stock_movements(product_id);

create table if not exists audit_logs (
  id uuid primary key default uuid_generate_v4(),
  tenant_id uuid not null references tenants(id) on delete cascade,
  user_id uuid references users(id) on delete set null,
  action varchar(100) not null, entity_type varchar(100) not null, entity_id uuid,
  old_data jsonb, new_data jsonb, ip_address inet, user_agent text,
  created_at timestamptz not null default now()
);
create index if not exists idx_audit_logs_tenant on audit_logs(tenant_id);
create index if not exists idx_audit_logs_entity on audit_logs(entity_type, entity_id);

-- Triggers de negócio do app (estoque + total da venda)
create or replace function handle_product_sale() returns trigger as $$
begin
  if new.product_id is not null then
    update products set stock_quantity = stock_quantity - new.quantity where id = new.product_id and tenant_id = new.tenant_id;
    insert into stock_movements (tenant_id, product_id, movement_type, quantity, reference_id, reference_type, created_at)
    values (new.tenant_id, new.product_id, 'sale', -new.quantity, new.sale_id, 'sale_item', now());
  end if;
  return new;
end; $$ language plpgsql;
drop trigger if exists trigger_product_sale on sale_items;
create trigger trigger_product_sale after insert on sale_items for each row execute function handle_product_sale();

create or replace function recalculate_sale_total() returns trigger as $$
begin
  update sales set
    subtotal = (select coalesce(sum(total_price),0) from sale_items where sale_id = coalesce(new.sale_id, old.sale_id)),
    total = (select coalesce(sum(total_price),0) - discount_amount from sale_items where sale_id = coalesce(new.sale_id, old.sale_id))
  where id = coalesce(new.sale_id, old.sale_id);
  return coalesce(new, old);
end; $$ language plpgsql;
drop trigger if exists trigger_recalc_sale_total on sale_items;
create trigger trigger_recalc_sale_total after insert or update or delete on sale_items for each row execute function recalculate_sale_total();

-- ============================================================================
-- CAMADA SaaS: planos, assinaturas, pagamentos do SaaS, uso
-- ============================================================================
create table if not exists plans (
  id uuid primary key default gen_random_uuid(),
  slug plan_tier unique not null, name text not null, description text,
  price_monthly numeric(10,2) not null default 0, price_yearly numeric(10,2) not null default 0,
  currency text not null default 'BRL',
  stripe_price_id_monthly text, stripe_price_id_yearly text, stripe_product_id text,
  features jsonb not null default '[]'::jsonb, limits jsonb not null default '{}'::jsonb,
  is_active boolean not null default true, is_featured boolean not null default false, sort_order int not null default 0,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
drop trigger if exists update_plans_updated_at on plans;
create trigger update_plans_updated_at before update on plans for each row execute function update_updated_at();

create table if not exists subscriptions (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid references tenants(id) on delete cascade,
  plan_id uuid references plans(id) on delete set null, plan_slug plan_tier not null default 'free',
  stripe_customer_id text, stripe_subscription_id text unique,
  status subscription_status not null default 'trialing', interval text not null default 'month',
  current_period_start timestamptz, current_period_end timestamptz,
  cancel_at_period_end boolean not null default false, trial_ends_at timestamptz, canceled_at timestamptz,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create index if not exists idx_subs_tenant on subscriptions(tenant_id);
drop trigger if exists update_subs_updated_at on subscriptions;
create trigger update_subs_updated_at before update on subscriptions for each row execute function update_updated_at();

create table if not exists saas_payments (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid references tenants(id) on delete set null,
  subscription_id uuid references subscriptions(id) on delete set null,
  stripe_invoice_id text, amount numeric(10,2) not null default 0, currency text not null default 'BRL',
  status text not null default 'paid', is_refunded boolean not null default false, refunded_at timestamptz,
  invoice_url text, created_at timestamptz not null default now()
);

create table if not exists usage_counters (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references tenants(id) on delete cascade,
  metric text not null, period text not null default to_char(now(),'YYYY-MM'), value int not null default 0,
  updated_at timestamptz not null default now(), unique (tenant_id, metric, period)
);

-- Fidelidade / Marketing / IA / Notificações / Admin
create table if not exists coupons (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references tenants(id) on delete cascade,
  code varchar(50) not null, kind varchar(20) not null default 'percent', value numeric(10,2) not null default 0,
  expires_at timestamptz, max_uses int, used_count int not null default 0, is_active boolean not null default true,
  created_at timestamptz not null default now(), unique (tenant_id, code)
);
create table if not exists marketing_campaigns (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references tenants(id) on delete cascade,
  name text not null, channel varchar(20) not null default 'whatsapp', segment varchar(50),
  message text, status varchar(20) not null default 'draft', scheduled_at timestamptz,
  sent_count int not null default 0, created_at timestamptz not null default now()
);
create table if not exists ai_usage (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid references tenants(id) on delete cascade, user_id uuid references users(id) on delete set null,
  feature varchar(50) not null, model text, tokens_in int default 0, tokens_out int default 0,
  created_at timestamptz not null default now()
);
create index if not exists idx_ai_usage_tenant on ai_usage(tenant_id, created_at desc);
create table if not exists ai_insights (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references tenants(id) on delete cascade,
  kind varchar(50) not null, title text not null, body text, data jsonb default '{}'::jsonb,
  created_at timestamptz not null default now()
);
create table if not exists notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references users(id) on delete cascade, tenant_id uuid references tenants(id) on delete cascade,
  type text not null default 'info', title text not null, body text, link text,
  is_read boolean not null default false, created_at timestamptz not null default now()
);
create index if not exists idx_notifications_user on notifications(user_id, is_read);
create table if not exists devices (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references users(id) on delete cascade, tenant_id uuid references tenants(id) on delete cascade,
  push_token text not null, platform varchar(20), created_at timestamptz not null default now(),
  unique (push_token)
);
create table if not exists integrations (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references tenants(id) on delete cascade,
  provider text not null, status text not null default 'disconnected', config jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(), unique (tenant_id, provider)
);
create table if not exists feature_flags (
  key text primary key, description text, is_enabled boolean not null default false,
  rollout jsonb not null default '{}'::jsonb, updated_at timestamptz not null default now()
);
create table if not exists app_settings (
  key text primary key, value jsonb not null default '{}'::jsonb, updated_at timestamptz not null default now()
);
create table if not exists support_tickets (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid references tenants(id) on delete set null, user_id uuid references users(id) on delete set null,
  email text, subject text not null, message text not null, status text not null default 'open',
  priority text not null default 'medium', created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table if not exists cron_run_log (
  id uuid primary key default gen_random_uuid(), job text not null, status text not null default 'ok', detail text, ran_at timestamptz not null default now()
);

-- ============================================================================
-- FUNÇÕES DE SEGURANÇA (compatíveis com o app + SaaS)
-- ============================================================================
create or replace function get_user_tenant_id() returns uuid language sql stable security definer set search_path = public as $$
  select tenant_id from users where id = auth.uid();
$$;
create or replace function get_user_role() returns user_role language sql stable security definer set search_path = public as $$
  select role from users where id = auth.uid();
$$;
create or replace function is_platform_admin(uid uuid default auth.uid()) returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from users where id = uid and platform_role in ('admin','superadmin'));
$$;

-- Trigger: cria registro em public.users ao criar usuário no auth (admin do SaaS)
create or replace function handle_new_user() returns trigger language plpgsql security definer set search_path = public as $$
declare admin_email text := 'contato@estevamsouza.com.br';
begin
  -- só popula platform_role; o vínculo a tenant acontece no onboarding
  insert into public.users (id, tenant_id, email, full_name, role, platform_role)
  values (new.id, null, new.email,
    coalesce(new.raw_user_meta_data->>'full_name', new.raw_user_meta_data->>'name', split_part(new.email,'@',1)),
    'admin',
    case when new.email = admin_email then 'superadmin'::platform_role else 'user'::platform_role end)
  on conflict (id) do update set email = excluded.email;
  return new;
end; $$;
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users for each row execute function handle_new_user();

-- Onboarding: cria tenant + vincula user(admin) + barber + assinatura trial + seeds
create or replace function create_tenant(p_name text, p_slug text, p_business_type text default 'barbearia')
returns uuid language plpgsql security definer set search_path = public as $$
declare uid uuid := auth.uid(); tid uuid; bid uuid;
begin
  if uid is null then raise exception 'not authenticated'; end if;
  insert into tenants (name, slug, owner_id, business_type) values (p_name, p_slug, uid, p_business_type) returning id into tid;
  update users set tenant_id = tid, role = 'admin' where id = uid;
  insert into barbers (user_id, tenant_id, specialty, commission_rate) values (uid, tid, 'Geral', 50) returning id into bid;
  insert into subscriptions (tenant_id, plan_slug, status, trial_ends_at) values (tid, 'free', 'trialing', now() + interval '14 days');
  insert into services (tenant_id, name, price, duration_minutes) values
    (tid,'Corte Masculino',45,30),(tid,'Barba',35,20),(tid,'Corte + Barba',70,45),(tid,'Pézinho',15,10);
  return tid;
end; $$;

-- ============================================================================
-- VIEWS (app + admin)
-- ============================================================================
create or replace view daily_revenue as
  select s.tenant_id, date(s.sale_date) as sale_date, count(distinct s.id) as total_sales,
    sum(s.total) as total_revenue, avg(s.total) as avg_ticket, sum(s.discount_amount) as total_discounts
  from sales s group by s.tenant_id, date(s.sale_date);

create or replace view barber_performance as
  select si.tenant_id, b.id as barber_id, u.full_name as barber_name,
    count(distinct si.sale_id) as total_sales, count(si.id) as total_items,
    sum(si.total_price) as total_revenue, avg(si.total_price) as avg_item_value
  from sale_items si join barbers b on si.barber_id = b.id join users u on b.user_id = u.id
  group by si.tenant_id, b.id, u.full_name;

create or replace view admin_overview as
  select
    (select count(*) from users) as total_users,
    (select count(*) from tenants) as total_tenants,
    (select count(*) from tenants where created_at > now()-interval '7 days') as new_tenants_7d,
    (select count(*) from appointments) as total_appointments,
    (select count(*) from subscriptions where status='active') as active_subscriptions,
    (select count(*) from subscriptions where status='trialing') as trialing,
    (select coalesce(sum(amount),0) from saas_payments where is_refunded=false) as gross_revenue,
    (select count(*) from ai_usage where created_at > now()-interval '30 days') as ai_calls_30d;

-- ============================================================================
-- RLS
-- ============================================================================
alter table tenants enable row level security;
alter table users enable row level security;
alter table clients enable row level security;
alter table services enable row level security;
alter table products enable row level security;
alter table barbers enable row level security;
alter table appointments enable row level security;
alter table sales enable row level security;
alter table sale_items enable row level security;
alter table payments enable row level security;
alter table stock_movements enable row level security;
alter table audit_logs enable row level security;
alter table franchises enable row level security;
alter table units enable row level security;
alter table plans enable row level security;
alter table subscriptions enable row level security;
alter table saas_payments enable row level security;
alter table usage_counters enable row level security;
alter table coupons enable row level security;
alter table marketing_campaigns enable row level security;
alter table ai_usage enable row level security;
alter table ai_insights enable row level security;
alter table notifications enable row level security;
alter table devices enable row level security;
alter table integrations enable row level security;
alter table feature_flags enable row level security;
alter table app_settings enable row level security;
alter table support_tickets enable row level security;

-- Tenant isolation (app-compatível) + admin do SaaS pode ver tudo
do $$
declare t text;
  tenant_tables text[] := array['clients','services','products','barbers','appointments','sales','sale_items',
    'payments','stock_movements','franchises','units','coupons','marketing_campaigns','ai_insights','integrations'];
begin
  foreach t in array tenant_tables loop
    execute format('drop policy if exists tenant_isolation_%I on %I;', t, t);
    execute format('create policy tenant_isolation_%I on %I for all using (tenant_id = get_user_tenant_id() or is_platform_admin()) with check (tenant_id = get_user_tenant_id() or is_platform_admin());', t, t);
  end loop;
end $$;

drop policy if exists tenant_isolation_tenants on tenants;
create policy tenant_isolation_tenants on tenants for all using (id = get_user_tenant_id() or is_platform_admin()) with check (id = get_user_tenant_id() or is_platform_admin());
drop policy if exists tenant_isolation_users on users;
create policy tenant_isolation_users on users for all using (tenant_id = get_user_tenant_id() or id = auth.uid() or is_platform_admin()) with check (tenant_id = get_user_tenant_id() or id = auth.uid() or is_platform_admin());
drop policy if exists tenant_isolation_audit on audit_logs;
create policy tenant_isolation_audit on audit_logs for all using (tenant_id = get_user_tenant_id() or is_platform_admin());

-- Billing (leitura por membro do tenant)
drop policy if exists subs_select on subscriptions;
create policy subs_select on subscriptions for select using (tenant_id = get_user_tenant_id() or is_platform_admin());
drop policy if exists saas_payments_select on saas_payments;
create policy saas_payments_select on saas_payments for select using (tenant_id = get_user_tenant_id() or is_platform_admin());
drop policy if exists usage_select on usage_counters;
create policy usage_select on usage_counters for select using (tenant_id = get_user_tenant_id() or is_platform_admin());

-- Planos públicos
drop policy if exists plans_select on plans;
create policy plans_select on plans for select using (true);
drop policy if exists plans_admin on plans;
create policy plans_admin on plans for all using (is_platform_admin()) with check (is_platform_admin());

-- User-scoped
drop policy if exists notif_all on notifications;
create policy notif_all on notifications for all using (user_id = auth.uid() or is_platform_admin()) with check (user_id = auth.uid() or is_platform_admin());
drop policy if exists devices_all on devices;
create policy devices_all on devices for all using (user_id = auth.uid() or is_platform_admin()) with check (user_id = auth.uid());
drop policy if exists ai_usage_all on ai_usage;
create policy ai_usage_all on ai_usage for all using (tenant_id = get_user_tenant_id() or is_platform_admin()) with check (tenant_id = get_user_tenant_id());
drop policy if exists support_all on support_tickets;
create policy support_all on support_tickets for all using (user_id = auth.uid() or tenant_id = get_user_tenant_id() or is_platform_admin()) with check (user_id = auth.uid() or is_platform_admin() or tenant_id = get_user_tenant_id());

-- Admin-only
drop policy if exists flags_select on feature_flags;
create policy flags_select on feature_flags for select using (true);
drop policy if exists flags_admin on feature_flags;
create policy flags_admin on feature_flags for all using (is_platform_admin()) with check (is_platform_admin());
drop policy if exists settings_admin on app_settings;
create policy settings_admin on app_settings for all using (is_platform_admin()) with check (is_platform_admin());

-- ============================================================================
-- SEED — planos, settings, flags, tenant demo (compat app)
-- ============================================================================
insert into plans (slug,name,description,price_monthly,price_yearly,is_featured,sort_order,features,limits) values
('free','Free','Sistema Web para começar — sem aplicativo',0,0,false,0,
 '["Sistema Web","Agenda básica","Até 1 profissional","Até 50 clientes","Relatórios básicos"]'::jsonb,
 '{"units":1,"users":1,"clients":50,"appointments_month":100,"ai_actions":10,"mobile_app":false}'::jsonb),
('starter','Starter','Sistema Web + Agenda Online',49,490,false,1,
 '["Tudo do Free","Agenda online (link público)","Profissionais ilimitados","Clientes ilimitados","Lembretes por e-mail"]'::jsonb,
 '{"units":1,"users":3,"clients":-1,"appointments_month":-1,"ai_actions":50,"mobile_app":false}'::jsonb),
('professional','Professional','Web + App Mobile + Notificações + Financeiro',97,970,true,2,
 '["Tudo do Starter","Aplicativo Mobile (iOS/Android)","Sincronização completa","Push notifications","Financeiro e comissões","IA: insights e previsões","Fidelidade e cashback"]'::jsonb,
 '{"units":1,"users":10,"clients":-1,"appointments_month":-1,"ai_actions":1000,"mobile_app":true}'::jsonb),
('business','Business','Tudo do Pro + Múltiplas unidades + Marketing + IA',197,1970,false,3,
 '["Tudo do Professional","Múltiplas unidades","Marketing (WhatsApp/SMS/Email)","BI avançado","IA avançada","Relatórios consolidados","Permissões granulares"]'::jsonb,
 '{"units":10,"users":-1,"clients":-1,"appointments_month":-1,"ai_actions":-1,"mobile_app":true}'::jsonb),
('enterprise','Enterprise','Franquias + API + Integrações + White Label',397,3970,false,4,
 '["Tudo do Business","Franquias e redes","API REST + Webhooks","Integrações (Zapier/Make/n8n)","White Label","SLA e suporte prioritário"]'::jsonb,
 '{"units":-1,"users":-1,"clients":-1,"appointments_month":-1,"ai_actions":-1,"mobile_app":true}'::jsonb)
on conflict (slug) do update set name=excluded.name, description=excluded.description, price_monthly=excluded.price_monthly,
  price_yearly=excluded.price_yearly, features=excluded.features, limits=excluded.limits, is_featured=excluded.is_featured, sort_order=excluded.sort_order, updated_at=now();

insert into app_settings (key,value) values
('branding','{"name":"SmartAgenda","primary":"#1E40AF","logo":"📅"}'::jsonb),
('billing','{"trial_days":14,"refund_days":7,"currency":"BRL"}'::jsonb),
('ai','{"default_model":"claude-haiku-4-5","embedding_dim":1536}'::jsonb)
on conflict (key) do nothing;

insert into feature_flags (key,description,is_enabled) values
('mobile_app','Aplicativo mobile habilitado',true),
('ai_insights','Insights e previsões com IA',true),
('marketing','Campanhas de marketing',true),
('loyalty','Fidelidade e cashback',true),
('multi_unit','Múltiplas unidades e franquias',true)
on conflict (key) do nothing;

-- Tenant demo (compatível com o app que já existe)
insert into tenants (id, name, slug) values ('00000000-0000-0000-0000-000000000001','Barbearia Demo','demo')
on conflict (slug) do nothing;
insert into subscriptions (tenant_id, plan_slug, status, trial_ends_at)
  select '00000000-0000-0000-0000-000000000001','professional','trialing', now()+interval '14 days'
  where not exists (select 1 from subscriptions where tenant_id='00000000-0000-0000-0000-000000000001');

-- ============================================================================
-- FIM
-- ============================================================================
