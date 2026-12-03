import { Suspense } from "react";
import StudentShell from "@/components/student/StudentShell";
import { Skeleton } from "@/components/common/Skeleton";

export const metadata = {
  title: "Student Dashboard",
};

export default function StudentLayout({ children }) {
  return (
    <Suspense fallback={<Skeleton className="m-8 h-64" />}>
      <StudentShell>{children}</StudentShell>
    </Suspense>
  );
}
