import { Suspense } from "react";
import { StudentsView } from "./students-view";

export default function StudentsPage() {
  return (
    <Suspense>
      <StudentsView />
    </Suspense>
  );
}
