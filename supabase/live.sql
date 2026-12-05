-- =====================================================================
--  شريط «أون لاين» في صفحة الألعاب
--  يسمح لجهاز الطالب أن يسجّل أنه ينتظر صديقاً في لعبة جماعية،
--  ويسمح لكل الفصل (والمعلم) بقراءة ذلك.
--  الصق هذا الملف كاملاً في: SQL Editor ← New query ← Run
--  آمن لإعادة التشغيل (لا يحذف بياناتك).
-- =====================================================================

drop policy if exists docs_live_read on public.docs;
create policy docs_live_read on public.docs for select to authenticated using (
  col = 'live' and (public.is_teacher() or public.my_student_id() is not null));

drop policy if exists docs_live_insert on public.docs;
create policy docs_live_insert on public.docs for insert to authenticated with check (
  col = 'live' and sid = public.my_student_id());

drop policy if exists docs_live_update on public.docs;
create policy docs_live_update on public.docs for update to authenticated
  using (col = 'live' and sid = public.my_student_id())
  with check (col = 'live' and sid = public.my_student_id());
