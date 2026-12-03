import { getOffersData } from "@/app/actions/admin-offers";
import AdminOffersClient from "@/components/admin/AdminOffersClient";

export const dynamic = "force-dynamic";

export default async function AdminOffersPage() {
  const offers = await getOffersData(false);

  return (
    <div className="max-w-6xl mx-auto">
      <AdminOffersClient initialOffers={offers} />
    </div>
  );
}
