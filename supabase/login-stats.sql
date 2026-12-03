-- =====================================================================
--  منصة فصل الأبطال — إحصائية دخول الطلاب — تحديث ديسمبر 2026
--  الصقه في Supabase: SQL Editor ← New query ← Run
--  آمن لإعادة التشغيل، ولا يحذف أي بيانات.
--  يسجّل كل دخول للطالب (بالاسم والرقم السري أو الباركود، أو عند فتح المنصة وهو داخل).
--  الدخول المتكرر خلال 20 دقيقة يُحسب مرة واحدة، وتُحذف السجلات الأقدم من 400 يوم.
-- =====================================================================
create table if not exists public.login_log (
  id bigserial primary key,
  student_id text not null references public.students(id) on delete cascade,
  at timestamptz not null default now()
);
create index if not exists login_log_at_idx on public.login_log (at);
create index if not exists login_log_sid_idx on public.login_log (student_id, at);
alter table public.login_log enable row level security;
revoke all on public.login_log from anon, authenticated;

create or replace function public._log_login(p_sid text) returns void
language plpgsql security definer set search_path = public as $$
begin
  if p_sid is null then return; end if;
  if exists (select 1 from public.login_log where student_id = p_sid and at > now() - interval '20 minutes') then return; end if;
  insert into public.login_log (student_id) values (p_sid);
  delete from public.login_log where at < now() - interval '400 days';
end $$;

-- كل دخول ناجح (اسم مستخدم أو باركود) يمر من هنا، فيُسجَّل تلقائياً
create or replace function public._bind(p_sid text) returns void
language plpgsql security definer set search_path = public as $$
begin
  insert into public.student_sessions (uid, student_id) values (auth.uid(), p_sid)
  on conflict (uid) do update set student_id = excluded.student_id, created_at = now();
  perform public._log_login(p_sid);
end $$;

-- الطالب الذي يفتح المنصة وهو ما زال داخلاً
create or replace function public.student_visit() returns void
language sql security definer set search_path = public as $$
  select public._log_login(public.my_student_id());
$$;

-- للمعلم فقط: سجلات الدخول لآخر عدد من الأيام (حتى 120 يوماً)
create or replace function public.login_stats(p_days int default 30) returns json
language plpgsql stable security definer set search_path = public as $$
begin
  if not public.is_teacher() then return null; end if;
  return coalesce((select json_agg(json_build_object('s', student_id, 't', (extract(epoch from at) * 1000)::bigint) order by at)
    from public.login_log where at > now() - make_interval(days => least(greatest(coalesce(p_days, 30), 1), 120))), '[]'::json);
end $$;

revoke all on function public._log_login(text) from public, anon, authenticated;
revoke all on function public._bind(text) from public, anon, authenticated;
revoke all on function public.student_visit() from public, anon;
revoke all on function public.login_stats(int) from public, anon;
grant execute on function public.student_visit(), public.login_stats(int) to authenticated;
