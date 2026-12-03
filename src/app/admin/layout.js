import { Suspense } from "react";
import AdminShell from "@/components/admin/AdminShell";
import { Skeleton } from "@/components/common/Skeleton";

export const metadata = {
  title: "Admin Panel",
};

export default function AdminLayout({ children }) {
  return (
    <Suspense fallback={<Skeleton className="m-8 h-64" />}>
      <AdminShell>{children}</AdminShell>
    </Suspense>
  );
}
