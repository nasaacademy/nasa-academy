import { CodeXml, FlaskConical, Landmark, Languages, MessagesSquare, Sigma, type LucideIcon } from "lucide-react";
import type { CourseKey } from "./site";

export const COURSE_ICONS: Record<CourseKey, LucideIcon> = {
  english: Languages,
  it: CodeXml,
  math: Sigma,
  science: FlaskConical,
  languages: MessagesSquare,
  history: Landmark,
};
