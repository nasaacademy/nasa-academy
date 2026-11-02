import { Suspense } from "react";
import { MentorsView } from "./mentors-view";

export default function MentorsPage() {
  return (
    <Suspense>
      <MentorsView />
    </Suspense>
  );
}
