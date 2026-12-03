import { Metadata } from "next";
import { getOffersData } from "@/app/actions/admin-offers";
import OffersClient from "./OffersClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Exclusive Offers & Packages",
  description:
    "Discover curated seasonal offers, luxury suite packages, and exclusive dining privileges at Signature Art Hotel in Islamabad.",
  alternates: {
    canonical: "/offers",
  },
  openGraph: {
    title: "Exclusive Offers & Packages | Signature Art Hotel",
    description:
      "Discover curated seasonal offers, luxury suite packages, and exclusive dining privileges at Signature Art Hotel in Islamabad.",
    url: "/offers",
  },
};

export default async function OffersPage() {
  const offers = await getOffersData(true);

  return (
    <main className="flex-1 flex flex-col relative w-full overflow-hidden bg-[#FFFFFF]">
      <OffersClient offers={offers} />
    </main>
  );
}
