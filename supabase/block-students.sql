-- =====================================================================
--  منصة فصل الأبطال — حظر طالب (يدخل ويجد كل شيء مغلقاً) — تحديث ديسمبر 2026
--  الصقه في Supabase: SQL Editor ← New query ← Run
--  آمن لإعادة التشغيل، ولا يحذف أي بيانات.
-- =====================================================================
alter table public.students add column if not exists blocked boolean not null default false;
alter table public.students add column if not exists block_note text;

-- الطالب الموقوف لا يُعدّ مسجّلاً: يفقد الوصول فوراً حتى لو كان داخلاً
create or replace function public.my_student_id() returns text
language sql stable security definer set search_path = public as $$
  select ss.student_id from public.student_sessions ss join public.students s on s.id = ss.student_id
  where ss.uid = auth.uid() and not s.blocked;
$$;

create or replace function public.student_login(p_username text, p_pin text) returns json
language plpgsql security definer set search_path = public as $$
declare s public.students; ku text := 'u:' || lower(trim(coalesce(p_username, ''))); kd text := 'd:' || coalesce(auth.uid()::text, '');
begin
  if auth.uid() is null then return json_build_object('ok', false, 'error', 'no_session'); end if;
  if public._locked(ku) or public._locked(kd) then return json_build_object('ok', false, 'error', 'locked'); end if;
  select * into s from public.students where username = lower(trim(p_username)) and pin = trim(p_pin);
  if s.id is null then
    perform public._fail(ku); perform public._fail(kd);
    return json_build_object('ok', false, 'error', 'bad');
  end if;
  delete from public.login_attempts where key in (ku, kd);
  perform public._bind(s.id);
  return json_build_object('ok', true, 'id', s.id, 'blocked', s.blocked);
end $$;

create or replace function public.student_login_qr(p_token text) returns json
language plpgsql security definer set search_path = public as $$
declare s public.students; kd text := 'd:' || coalesce(auth.uid()::text, '');
begin
  if auth.uid() is null then return json_build_object('ok', false, 'error', 'no_session'); end if;
  if public._locked(kd) then return json_build_object('ok', false, 'error', 'locked'); end if;
  select * into s from public.students where qr = trim(p_token) and length(trim(p_token)) >= 16;
  if s.id is null then perform public._fail(kd); return json_build_object('ok', false, 'error', 'bad'); end if;
  perform public._bind(s.id);
  return json_build_object('ok', true, 'id', s.id, 'blocked', s.blocked);
end $$;

-- الطالب المحظور يدخل لكن يجد كل شيء مغلقاً: يعرف حالته فقط (لا يصل لأي بيانات)
create or replace function public.my_block() returns json
language sql stable security definer set search_path = public as $$
  select json_build_object('blocked', s.blocked, 'note', coalesce(s.block_note, ''), 'name', s.name, 'id', s.id)
  from public.student_sessions ss join public.students s on s.id = ss.student_id where ss.uid = auth.uid();
$$;
grant execute on function public.my_block() to authenticated;
