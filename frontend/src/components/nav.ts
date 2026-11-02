import {
  Archive,
  Banknote,
  LayoutGrid,
  ShieldCheck,
  UserRound,
  Users,
  GraduationCap,
} from "lucide-react";

export const NAV = [
  { href: "/admin", label: "Overview", icon: LayoutGrid, key: "1" },
  { href: "/admin/students", label: "Students", icon: GraduationCap, key: "2" },
  { href: "/admin/groups", label: "Groups", icon: Users, key: "3" },
  { href: "/admin/mentors", label: "Mentors", icon: UserRound, key: "4" },
  { href: "/admin/expenses", label: "Expenses", icon: Banknote, key: "5" },
  { href: "/admin/backup", label: "Backup", icon: Archive, key: "6" },
  { href: "/admin/access", label: "Access", icon: ShieldCheck, key: "7" },
] as const;
