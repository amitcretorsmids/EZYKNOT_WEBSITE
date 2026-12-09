import { Suspense } from "react";
import Header from "./Header";
import LatestAlertsTicker from "./LatestAlertsTicker";
import Footer from "./Footer";

export default function PublicShell({ children, navLinks, footerConfig }) {
  return (
    <div className="min-h-screen flex flex-col bg-[var(--surface-background)] text-[var(--text-primary)]">
      <Suspense
        fallback={
          <div className="h-16 md:h-20 border-b border-[var(--border-default)] bg-[#faf8f4] px-4 flex items-center">
            <img src="/logos/ezyknot-logo.png" alt="EzyKnot Careers" className="h-10 w-auto object-contain" />
          </div>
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
