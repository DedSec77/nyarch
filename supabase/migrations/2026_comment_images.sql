-- ╔══════════════════════════════════════════════════════════════╗
-- ║  nyarch migration — add image support to comments             ║
-- ║  Run this once in the Supabase SQL Editor if you created the   ║
-- ║  database before comment images existed.                       ║
-- ╚══════════════════════════════════════════════════════════════╝

-- 1) allow image-only comments
alter table public.comments
  add column if not exists image_url text;

-- body becomes optional (was NOT NULL); keep the length cap
alter table public.comments
  alter column body drop not null;

-- replace the old length check with one that allows text and/or image
do $$
begin
  -- drop the legacy body length constraint if present (name may vary)
  if exists (
    select 1 from information_schema.constraint_column_usage
    where table_name = 'comments' and column_name = 'body'
  ) then
    -- best effort: ignore if already gone
    begin
      alter table public.comments drop constraint if exists comments_body_check;
    exception when others then null;
    end;
  end if;
end$$;

alter table public.comments
  add constraint comments_body_len check (char_length(body) <= 5000);

alter table public.comments
  drop constraint if exists comments_has_content;
alter table public.comments
  add constraint comments_has_content
  check (coalesce(nullif(btrim(body), ''), null) is not null or image_url is not null);

-- 2) update get_comments to return image_url
create or replace function public.get_comments(p_post uuid)
returns table (
  id uuid, post_id uuid, author_id uuid, parent_id uuid, body text, image_url text, created_at timestamptz,
  author_username text, author_display_name text, author_avatar_url text,
  score bigint, my_vote int
)
language sql stable security definer set search_path = public as $$
  select
    cm.id, cm.post_id, cm.author_id, cm.parent_id, cm.body, cm.image_url, cm.created_at,
    pr.username, pr.display_name, pr.avatar_url,
    coalesce((select sum(v.value) from votes v where v.comment_id = cm.id), 0),
    coalesce((select v.value from votes v where v.comment_id = cm.id and v.user_id = auth.uid()), 0)
  from comments cm
  join profiles pr on pr.id = cm.author_id
  where cm.post_id = p_post
  order by cm.created_at asc;
$$;

-- 3) add the comment-images storage bucket + reuse existing policies
insert into storage.buckets (id, name, public)
values ('comment-images', 'comment-images', true)
on conflict (id) do nothing;

-- The existing nyarch storage policies already use an IN (...) list.
-- If your policies were created before this bucket existed, recreate them
-- to include 'comment-images' (see supabase/storage.sql for the full set):

drop policy if exists "public read nyarch buckets" on storage.objects;
create policy "public read nyarch buckets"
on storage.objects for select
using (bucket_id in ('avatars','banners','post-images','message-images','comment-images'));

drop policy if exists "auth upload own folder" on storage.objects;
create policy "auth upload own folder"
on storage.objects for insert to authenticated
with check (
  bucket_id in ('avatars','banners','post-images','message-images','comment-images')
  and (storage.foldername(name))[1] = auth.uid()::text
);

-- 4) English category descriptions + slug-based icon keys (UI maps key -> SVG)
update public.categories set description = 'Languages, algorithms, patterns, code review', icon = 'code'     where slug = 'programming';
update public.categories set description = 'Distros, kernel, configs, dotfiles',           icon = 'terminal' where slug = 'linux';
update public.categories set description = 'Microcontrollers, circuits, soldering, PCB',   icon = 'chip'     where slug = 'electronics';
update public.categories set description = 'CI/CD, containers, k8s, infrastructure',        icon = 'gear'     where slug = 'devops';
update public.categories set description = 'Pentest, cryptography, OSINT, CTF',            icon = 'shield'   where slug = 'security';
update public.categories set description = 'Hardware, builds, overclocking, repair',        icon = 'wrench'   where slug = 'hardware';
update public.categories set description = 'Frontend, backend, API, frameworks',           icon = 'globe'    where slug = 'web';
update public.categories set description = 'Neural nets, LLMs, datasets, inference',        icon = 'cpu'      where slug = 'ai-ml';
