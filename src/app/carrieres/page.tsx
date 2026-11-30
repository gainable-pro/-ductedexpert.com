import { Metadata } from "next";
import { CareersPageContent } from "@/components/pages/careers-page-content";

export const metadata: Metadata = {
  title: "Careers & Opportunities | DuctedExpert.com",
  description: "Join DuctedExpert.com. Discover career opportunities, become an independent sales consultant, and help shape the international HVAC digital ecosystem.",
  alternates: {
    canonical: "https://www.ductedexpert.com/carrieres",
  },
};

export default function CareersPage() {
  return <CareersPageContent initialLocale="en" />;
}
