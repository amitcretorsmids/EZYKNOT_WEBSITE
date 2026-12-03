import "./globals.css";
import { AuthProvider } from "@/context/AuthContext";
import { SITE_CONFIG } from "@/config/site";

export const metadata = {
  title: {
    default: `${SITE_CONFIG.name} — Courses, Internships, Rank Predictor & Verified Certificates`,
    template: `%s | ${SITE_CONFIG.name}`,
  },
  description: SITE_CONFIG.description,
  openGraph: {
    title: SITE_CONFIG.name,
    description: SITE_CONFIG.description,
    type: "website",
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full flex flex-col">
        <AuthProvider>{children}</AuthProvider>
      </body>
    </html>
  );
}
