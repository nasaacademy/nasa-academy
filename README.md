# NASA Academy dashboard

```
backend/   Supabase — database schema, security rules, seed data
frontend/  Next.js — public site (/uz, /ru, /en) and staff dashboard (/admin)
```

## 1. Backend (Supabase)

**Hosted (recommended):** create a project at supabase.com, then from `backend/`:

```bash
npx supabase login
npx supabase link --project-ref <your-project-ref>
npx supabase db push          # creates tables, security rules, functions
```

Then give yourself access. In the Supabase SQL editor:

```sql
insert into public.staff (email, role) values ('you@example.com', 'owner');
```

**Local (needs Docker):** `npx supabase start` from `backend/`. It applies the migration and `supabase/seed.sql`
(sample mentors, groups and students from the old dashboard). Edit the owner email in `seed.sql` first.

## 2. Frontend (Next.js)

```bash
cd frontend
cp .env.example .env.local    # fill in URL + anon key (Project Settings → API, or `supabase status`)
npm install
npm run dev                   # site: http://localhost:3000 · dashboard: http://localhost:3000/admin
```

Sign in with "Create an account" using the email you added to `staff`.

## How access works

Every table is protected by row level security. A signed-in user sees **nothing** unless their email is in
`public.staff`. Owners can add or remove people on the **Access** page; admins can do everything else.

## Keyboard shortcuts

| Key        | Action                                   |
| ---------- | ---------------------------------------- |
| `Ctrl K`   | Search pages, students, groups, mentors  |
| `1` – `7`  | Overview, Students, Groups, Mentors, Expenses, Backup, Access |
| `N`        | Add new (student / group / mentor / expense) |
| `/`        | Focus the search box on the page         |
| `H`        | Show / hide earnings                     |

## How money is calculated

- **Expected** — sum of every student's monthly payment
- **Collected** — sum for students marked paid
- **Mentor income** — fixed salary + share % of all monthly payments in their groups (paid or not)
- **Net** — collected − mentor payroll − this month's expenses

At the start of each month, press **New month** on the Students page to mark everyone unpaid.
