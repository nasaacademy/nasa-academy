-- Local development seed. Runs on `supabase db reset`.
-- Replace the owner email with your own before using it.

insert into public.staff (email, role) values
  ('dostonnabotov@gmail.com', 'owner');

insert into public.mentors (id, first_name, last_name, subjects, phone, share_percent) values
  ('00000000-0000-0000-0000-000000000001', 'Behruz',       'Bahodirov',    'Ingliz tili',     '93-144-46-44', 40),
  ('00000000-0000-0000-0000-000000000002', 'Doston',       'Farmonov',     'Tarix',           '93-860-55-35', 40),
  ('00000000-0000-0000-0000-000000000003', 'Doston',       'Nabotov',      'Ingliz tili, IT', '97-302-05-80', 50),
  ('00000000-0000-0000-0000-000000000004', 'Mirobid',      'Rustamov',     'Matematika',      '91-828-98-98', 40),
  ('00000000-0000-0000-0000-000000000005', 'Ozodbek',      'Davronov',     'Kimyo',           '93-004-61-49', 40),
  ('00000000-0000-0000-0000-000000000006', 'Shaxnozabonu', 'Abdusalomova', 'Biologiya',       '94-641-64-67', 40),
  ('00000000-0000-0000-0000-000000000007', 'Surayyo',      'Hamidova',     'Rus tili',        '91-828-98-96', 40);

insert into public.groups (id, name, mentor_id, days, start_time, monthly_price) values
  ('10000000-0000-0000-0000-000000000001', 'Biologiya',                '00000000-0000-0000-0000-000000000006', '{Du,Cho,Ju}',        '15:00', 300000),
  ('10000000-0000-0000-0000-000000000002', 'Ingliz tili – 21-maktab',  '00000000-0000-0000-0000-000000000007', '{Du,Cho,Ju}',        '14:00', 300000),
  ('10000000-0000-0000-0000-000000000003', 'Ingliz tili – Beginner',   '00000000-0000-0000-0000-000000000001', '{Du,Cho,Ju}',        '15:00', 300000),
  ('10000000-0000-0000-0000-000000000004', 'Ingliz tili – CEFR',       '00000000-0000-0000-0000-000000000001', '{Se,Pa,Sha}',        '15:00', 400000),
  ('10000000-0000-0000-0000-000000000005', 'Ingliz tili – Elementary', '00000000-0000-0000-0000-000000000001', '{Du,Cho,Ju}',        '14:00', 250000),
  ('10000000-0000-0000-0000-000000000006', 'Ingliz tili – IELTS',      '00000000-0000-0000-0000-000000000003', '{Du,Se,Cho,Pa,Ju}',  '17:00', 500000),
  ('10000000-0000-0000-0000-000000000007', 'IT',                       '00000000-0000-0000-0000-000000000003', '{Se,Pa,Sha}',        '15:00', 500000),
  ('10000000-0000-0000-0000-000000000008', 'Kimyo',                    '00000000-0000-0000-0000-000000000005', '{Sha,Ya}',           '14:00', 300000),
  ('10000000-0000-0000-0000-000000000009', 'Matematika – Boshlang''ich','00000000-0000-0000-0000-000000000004', '{Se,Pa,Sha}',       '16:00', 300000),
  ('10000000-0000-0000-0000-000000000010', 'Tarix / Huquq',            '00000000-0000-0000-0000-000000000002', '{Du,Cho,Ju}',        '16:00', 600000);

insert into public.students (first_name, last_name, phone, group_id, monthly_payment, payment_status) values
  ('Abduqahhor',   'Axtamov',      '90-111-22-93', '10000000-0000-0000-0000-000000000007', 500000, 'unpaid'),
  ('Abduqahhor',   'Axtamov',      '90-111-22-93', '10000000-0000-0000-0000-000000000004', 400000, 'unpaid'),
  ('Abdurahmon',   'Nasrullayev',  '93-555-12-51', '10000000-0000-0000-0000-000000000003', 300000, 'paid'),
  ('Abdusharif',   'Faxriddinov',  '91-234-55-05', '10000000-0000-0000-0000-000000000003', 300000, 'unpaid'),
  ('Adizbek',      'Adizov',       '94-777-10-63', '10000000-0000-0000-0000-000000000002', 300000, 'unpaid'),
  ('Afruza',       'Soxibova',     '93-410-20-16', '10000000-0000-0000-0000-000000000005', 250000, 'paid'),
  ('Alisher',      'Anvarov',      '93-620-22-30', '10000000-0000-0000-0000-000000000003', 300000, 'paid'),
  ('Alisher',      'Ahmedov',      '91-820-80-78', '10000000-0000-0000-0000-000000000005', 250000, 'paid'),
  ('Alisher',      'Baxtiyorev',   '90-413-61-67', '10000000-0000-0000-0000-000000000010', 600000, 'unpaid'),
  ('Alisher',      'Anvarov',      '93-620-22-30', '10000000-0000-0000-0000-000000000001', 300000, 'paid'),
  ('Amirbek',      'Amirqulov',    '97-300-44-21', '10000000-0000-0000-0000-000000000003', 300000, 'unpaid');

insert into public.expenses (title, category, amount, spent_on) values
  ('Office rent',      'Rent',      3000000, date_trunc('month', current_date)::date),
  ('Internet',         'Utilities',  250000, date_trunc('month', current_date)::date + 2),
  ('Printer paper',    'Supplies',   120000, date_trunc('month', current_date)::date + 5);
