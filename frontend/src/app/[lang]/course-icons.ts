import { CodeXml, Dna, FlaskConical, Award, Landmark, Languages, MessagesSquare, Sigma, type LucideIcon } from "lucide-react";
import type { CourseKey } from "./site";

export const COURSE_ICONS: Record<CourseKey, LucideIcon> = {
  english: Languages,
  ielts: Award,
  math: Sigma,
  it: CodeXml,
  chemistry: FlaskConical,
  biology: Dna,
  russian: MessagesSquare,
  history: Landmark,
};
