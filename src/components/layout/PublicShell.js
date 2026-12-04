import { Suspense } from "react";
import Header from "./Header";
import LatestAlertsTicker from "./LatestAlertsTicker";
import Footer from "./Footer";

export default function PublicShell({ children, navLinks, footerConfig }) {
  return (
    <div className="min-h-screen flex flex-col bg-[var(--surface-background)] text-[var(--text-primary)]">
      <Suspense
        fallback={
          <div className="h-18 border-b border-[var(--border-default)] bg-[var(--surface-card)]" />
        }
      >
        <Header navLinks={navLinks} />
      </Suspense>
      <LatestAlertsTicker />
      <main className="flex-1">{children}</main>
      <Footer footerConfig={footerConfig} />
    </div>
  );
}
