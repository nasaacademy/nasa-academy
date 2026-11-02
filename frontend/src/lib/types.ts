export type PaymentStatus = "paid" | "unpaid" | "partial" | "overdue";
export type StaffRole = "owner" | "admin";

export type Mentor = {
  id: string;
  first_name: string;
  last_name: string;
  subjects: string;
  phone: string;
  share_percent: number;
  fixed_salary: number;
  notes: string;
  created_at: string;
};

export type Group = {
  id: string;
  name: string;
  mentor_id: string | null;
  subject: string;
  days: string[];
  start_time: string;
  monthly_price: number;
  created_at: string;
};

export type Student = {
  id: string;
  first_name: string;
  last_name: string;
  phone: string;
  group_id: string | null;
  monthly_payment: number;
  payment_status: PaymentStatus;
  notes: string;
  created_at: string;
};

export type Expense = {
  id: string;
  title: string;
  category: string;
  amount: number;
  spent_on: string;
  notes: string;
  /** Repeats every month from spent_on's month, on the same day. */
  monthly: boolean;
  created_at: string;
};

export type Staff = {
  email: string;
  role: StaffRole;
  created_at: string;
};

export type Tables = {
  mentors: Mentor;
  groups: Group;
  students: Student;
  expenses: Expense;
  staff: Staff;
};

export const WEEK_DAYS = ["Du", "Se", "Cho", "Pa", "Ju", "Sha", "Ya"] as const;
