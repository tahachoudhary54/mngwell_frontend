import { MngWellDashboard } from "@/components/dashboard/MngWellDashboard";
import { LanguageProvider } from "@/lib/i18n";

export const metadata = {
  title: "Dashboard — MngWell",
  description:
    "Organize your personal documents, check expiry dates, track reminders, and follow India renewal guidance.",
};

export default function DashboardPage() {
  return <LanguageProvider><MngWellDashboard /></LanguageProvider>;
}

