-- Kedi çıkartmaları ve günlük ruh hali

alter table public.messages drop constraint if exists messages_kind_check;
alter table public.messages add constraint messages_kind_check check (kind in ('text', 'poke', 'sticker'));

alter table public.journal_entries
  add column if not exists mood text
  check (mood in ('mutlu', 'coskulu', 'asik', 'sakin', 'uykulu', 'saskin', 'uzgun', 'yorgun'));
