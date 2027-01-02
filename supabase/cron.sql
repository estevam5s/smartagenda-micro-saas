-- ============================================================================
-- SmartAgenda — Cron Jobs (pg_cron). Prefixo: smag_
-- ============================================================================
create extension if not exists pg_cron;

create or replace function _log_cron(p_job text, p_detail text default null, p_status text default 'ok')
returns void language sql as $$ insert into cron_run_log (job, status, detail) values (p_job, p_status, p_detail); $$;

-- Trial sweep: expira trials vencidos → free + notifica 1 dia antes
create or replace function cron_trial_sweep() returns void language plpgsql security definer set search_path = public as $$
declare n int; begin
  update subscriptions set status = 'free', plan_slug = 'free', updated_at = now() where status = 'trialing' and trial_ends_at < now();
  get diagnostics n = row_count;
  update tenants t set plan = 'free' where t.trial_ends_at < now() and not exists (select 1 from subscriptions s where s.tenant_id = t.id and s.status = 'active');
  insert into notifications (user_id, tenant_id, type, title, body, link)
  select t.owner_id, t.id, 'trial', 'Seu teste termina amanhã', 'Assine o Professional para manter o app, IA e financeiro.', '/app/billing'
  from tenants t where t.owner_id is not null and t.trial_ends_at between now() and now() + interval '1 day'
    and not exists (select 1 from notifications x where x.tenant_id = t.id and x.type = 'trial' and x.created_at > now() - interval '2 days');
  perform _log_cron('trial_sweep', format('trials expirados: %s', n));
end; $$;

-- Lembretes de agendamento (24h antes) → marca reminder_sent + notifica dono
create or replace function cron_appointment_reminders() returns void language plpgsql security definer set search_path = public as $$
declare n int; begin
  insert into notifications (user_id, tenant_id, type, title, body, link)
  select t.owner_id, a.tenant_id, 'reminder', 'Lembrete de agendamento',
    format('%s às %s', c.name, to_char(a.scheduled_at, 'DD/MM HH24:MI')), '/app/agenda'
  from appointments a join tenants t on t.id = a.tenant_id join clients c on c.id = a.client_id
  where a.reminder_sent = false and a.status in ('scheduled','confirmed') and t.owner_id is not null
    and a.scheduled_at between now() + interval '23 hours' and now() + interval '25 hours';
  get diagnostics n = row_count;
  update appointments set reminder_sent = true where reminder_sent = false and status in ('scheduled','confirmed')
    and scheduled_at between now() + interval '23 hours' and now() + interval '25 hours';
  perform _log_cron('appointment_reminders', format('lembretes: %s', n));
end; $$;

-- Aniversários do dia → notifica o dono
create or replace function cron_birthdays() returns void language plpgsql security definer set search_path = public as $$
declare n int; begin
  insert into notifications (user_id, tenant_id, type, title, body, link)
  select t.owner_id, c.tenant_id, 'birthday', 'Aniversariante hoje 🎂', c.name || ' faz aniversário hoje. Que tal um mimo?', '/app/clientes'
  from clients c join tenants t on t.id = c.tenant_id
  where c.birth_date is not null and t.owner_id is not null
    and to_char(c.birth_date, 'MM-DD') = to_char(now(), 'MM-DD');
  get diagnostics n = row_count;
  perform _log_cron('birthdays', format('aniversariantes: %s', n));
end; $$;

-- Métricas diárias (MRR)
create or replace function cron_daily_metrics() returns void language plpgsql security definer set search_path = public as $$
declare m jsonb; begin
  select jsonb_build_object('date', current_date,
    'tenants', (select count(*) from tenants),
    'appointments_today', (select count(*) from appointments where scheduled_at >= current_date),
    'active_subs', (select count(*) from subscriptions where status='active'),
    'mrr', (select coalesce(sum(case when s.interval='year' then p.price_yearly/12 else p.price_monthly end),0) from subscriptions s join plans p on p.id = s.plan_id where s.status='active')
  ) into m;
  insert into app_settings (key, value) values ('metrics_daily', m) on conflict (key) do update set value = m, updated_at = now();
  perform _log_cron('daily_metrics', m::text);
end; $$;

-- Limpeza
create or replace function cron_cleanup() returns void language plpgsql security definer set search_path = public as $$
begin
  delete from audit_logs where created_at < now() - interval '180 days';
  delete from notifications where is_read = true and created_at < now() - interval '60 days';
  delete from cron_run_log where ran_at < now() - interval '30 days';
  perform _log_cron('cleanup', 'ok');
end; $$;

-- Agendamento (idempotente)
do $$ declare j record; begin for j in select jobname from cron.job where jobname like 'smag_%' loop perform cron.unschedule(j.jobname); end loop; end $$;
select cron.schedule('smag_trial_sweep',         '0 * * * *',   $$select cron_trial_sweep();$$);
select cron.schedule('smag_appt_reminders',      '0 * * * *',   $$select cron_appointment_reminders();$$);
select cron.schedule('smag_birthdays',           '0 9 * * *',   $$select cron_birthdays();$$);
select cron.schedule('smag_daily_metrics',       '5 0 * * *',   $$select cron_daily_metrics();$$);
select cron.schedule('smag_cleanup',             '0 3 * * *',   $$select cron_cleanup();$$);
