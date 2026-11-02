-- Match the statuses and fields used by the existing backup files.
alter type public.payment_status add value if not exists 'partial';
alter type public.payment_status add value if not exists 'overdue';

alter table public.groups add column if not exists subject text not null default '';
