-- 請在 Supabase Dashboard → SQL Editor 執行一次此檔案，建立 submissions 資料表。
create table if not exists public.submissions (
  id              uuid primary key default gen_random_uuid(),
  student_name    text        not null,
  topic_type      text        not null,
  prompt_question text        not null,
  essay_content   text        not null,
  score           integer     not null,
  feedback        jsonb       not null,   -- 完整 AI 批改結果（總評、內容分、語言分、內容建議等）
  format_errors   jsonb       not null default '[]'::jsonb,
  created_at      timestamptz not null default now()
);

-- 授予 anon 角色存取權限（缺少此步驟會出現 42501 permission denied）
grant usage on schema public to anon;
grant select, insert on public.submissions to anon;

alter table public.submissions enable row level security;

-- 本專案以 anon key 由後端 API 讀寫；如日後加入正式登入，請收緊以下政策。
drop policy if exists "anon can insert submissions" on public.submissions;
create policy "anon can insert submissions"
  on public.submissions for insert to anon with check (true);

drop policy if exists "anon can read submissions" on public.submissions;
create policy "anon can read submissions"
  on public.submissions for select to anon using (true);
