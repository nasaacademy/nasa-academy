-- Recurring bills: a monthly expense counts in every month from spent_on's
-- month onward, on the same day of the month.
alter table public.expenses add column if not exists monthly boolean not null default false;

insert into public.expenses (title, category, amount, spent_on, notes, monthly) values
  ('Rent',        'Rent',      6600000, '2026-11-01', '$550',                    true),
  ('Marketing',   'Marketing',  300000, '2026-11-01', 'Instagram target x2',     true),
  ('Internet',    'Utilities',  250000, '2026-11-10', 'NASA Wi-Fi',              true),
  ('Loans',       'Loans',     4400000, '2026-11-15', 'Ko''mak loyihasi',        true),
  ('Security',    'Other',      280000, '2026-11-20', '',                        true),
  ('Electricity', 'Utilities',  300000, '2026-11-25', '',                        true),
  ('Water',       'Utilities',   50000, '2026-11-25', '',                        true),
  ('Taxes',       'Taxes',      650000, '2026-11-25', '412,000 YaTT + 250,000 1%', true);
