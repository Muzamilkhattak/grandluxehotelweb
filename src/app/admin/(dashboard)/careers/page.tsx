import { getCareersData } from "@/app/actions/admin-careers";
import AdminCareersClient from "@/components/admin/AdminCareersClient";

export const dynamic = "force-dynamic";

export default async function AdminCareersPage() {
  const jobs = await getCareersData(false);

  return (
    <div className="max-w-6xl mx-auto">
      <AdminCareersClient initialJobs={jobs} />
    </div>
  );
}
