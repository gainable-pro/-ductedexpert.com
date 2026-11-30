import { Metadata } from "next";
import { CommercialJobContent } from "@/components/pages/commercial-job-content";

export const metadata: Metadata = {
  title: "Independent B2B Sales Consultant — PropTech & HVAC SaaS (M/F) | DuctedExpert.com",
  description: "Independent B2B Sales Consultant Career Opportunity at DuctedExpert.com. High commissions from 10% to 17% with performance elevation on €750 & €1,200 subscription packages.",
  alternates: {
    canonical: "https://www.ductedexpert.com/carrieres/commercial-independant",
  },
};

export default function CommercialJobPage() {
  return <CommercialJobContent initialLocale="en" />;
}
