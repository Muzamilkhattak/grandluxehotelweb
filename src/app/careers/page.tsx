import { Metadata } from "next";
import { getCareersData } from "@/app/actions/admin-careers";
import CareersClient from "./CareersClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Careers & Opportunities",
  description:
    "Explore open career opportunities and join the hospitality team at Signature Art Hotel in Islamabad.",
  alternates: {
    canonical: "/careers",
  },
  openGraph: {
    title: "Careers & Opportunities | Signature Art Hotel",
    description:
      "Explore open career opportunities and join the hospitality team at Signature Art Hotel in Islamabad.",
    url: "/careers",
  },
};

export default async function CareersPage() {
  const jobs = await getCareersData(true);

  return (
    <main className="flex-1 flex flex-col relative w-full overflow-hidden bg-[#FFFFFF]">
      <CareersClient jobs={jobs} />
    </main>
  );
}
