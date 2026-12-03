"use server";

import fs from "fs/promises";
import path from "path";
import { revalidatePath } from "next/cache";
import { verifyAdminSessionServer } from "@/app/actions/admin-auth";
import { createServerClient } from "@supabase/ssr";

export interface CareerJob {
  id: string;
  title: string;
  department: string;
  location: string;
  type: string;
  description: string;
  active: boolean;
  createdAt: string;
}

const DATA_FILE_PATH = path.join(process.cwd(), "src", "data", "careers-data.json");
const STORAGE_BUCKET = "room-images";
const STORAGE_PATH = "settings/careers-data.json";

function getSupabaseClient() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!;
  return createServerClient(supabaseUrl, serviceKey, {
    cookies: {
      getAll: () => [],
      setAll: () => {},
    },
  });
}

export async function getCareersData(onlyActive = false): Promise<CareerJob[]> {
  let jobs: CareerJob[] = [];
  let loadedFromStorage = false;

  try {
    const supabase = getSupabaseClient();
    const { data, error } = await supabase.storage
      .from(STORAGE_BUCKET)
      .download(STORAGE_PATH);

    if (data && !error) {
      const text = await data.text();
      const parsed = JSON.parse(text);
      if (parsed && Array.isArray(parsed.jobs)) {
        jobs = parsed.jobs;
        loadedFromStorage = true;
      }
    }
  } catch {
    // Fallback to local file
  }

  if (!loadedFromStorage) {
    try {
      const fileContent = await fs.readFile(DATA_FILE_PATH, "utf-8");
      const parsed = JSON.parse(fileContent);
      if (parsed && Array.isArray(parsed.jobs)) {
        jobs = parsed.jobs;
      }
    } catch {
      jobs = [];
    }
  }

  return onlyActive ? jobs.filter((j) => j.active !== false) : jobs;
}

async function writeCareersData(jobs: CareerJob[]) {
  const jsonContent = JSON.stringify({ jobs }, null, 2);

  try {
    const supabase = getSupabaseClient();
    const { error } = await supabase.storage
      .from(STORAGE_BUCKET)
      .upload(STORAGE_PATH, jsonContent, {
        contentType: "application/json",
        upsert: true,
      });

    if (error) {
      console.warn("Storage upload warning (careers-data.json):", error.message);
    }
  } catch (storageErr) {
    console.warn("Storage exception (careers-data.json):", storageErr);
  }

  try {
    const dir = path.dirname(DATA_FILE_PATH);
    await fs.mkdir(dir, { recursive: true });
    await fs.writeFile(DATA_FILE_PATH, jsonContent, "utf-8");
  } catch {
    // Ignore read-only filesystem on serverless
  }
}

export async function saveCareerAction(job: Omit<CareerJob, "createdAt"> & { createdAt?: string }) {
  const isAdmin = await verifyAdminSessionServer();
  if (!isAdmin) {
    return { success: false, error: "Unauthorized. Admin session required." };
  }

  if (!job.title?.trim()) {
    return { success: false, error: "Job title is required." };
  }
  if (!job.description?.trim()) {
    return { success: false, error: "Job description is required." };
  }

  try {
    const current = await getCareersData(false);
    const items = [...current];

    const existingIndex = items.findIndex((i) => i.id === job.id);
    if (existingIndex >= 0) {
      items[existingIndex] = {
        ...items[existingIndex],
        ...job,
        title: job.title.trim(),
        department: job.department?.trim() || "General Hospitality",
        location: job.location?.trim() || "Islamabad (F-8/4)",
        type: job.type?.trim() || "Full-Time",
        description: job.description.trim(),
      };
    } else {
      items.unshift({
        id: job.id || `job-${Date.now()}`,
        title: job.title.trim(),
        department: job.department?.trim() || "General Hospitality",
        location: job.location?.trim() || "Islamabad (F-8/4)",
        type: job.type?.trim() || "Full-Time",
        description: job.description.trim(),
        active: job.active ?? true,
        createdAt: new Date().toISOString(),
      });
    }

    await writeCareersData(items);

    revalidatePath("/careers");
    revalidatePath("/admin/careers");

    return { success: true, jobs: items };
  } catch (err: any) {
    console.error("Failed to save career job:", err);
    return { success: false, error: err?.message || "Failed to save job listing" };
  }
}

export async function deleteCareerAction(id: string) {
  const isAdmin = await verifyAdminSessionServer();
  if (!isAdmin) {
    return { success: false, error: "Unauthorized. Admin session required." };
  }

  try {
    const current = await getCareersData(false);
    const targetId = String(id).trim();
    const updated = current.filter((i) => String(i.id).trim() !== targetId);

    await writeCareersData(updated);

    revalidatePath("/careers");
    revalidatePath("/admin/careers");

    return { success: true, jobs: updated };
  } catch (err: any) {
    console.error("Failed to delete career job:", err);
    return { success: false, error: err?.message || "Failed to delete job listing" };
  }
}
