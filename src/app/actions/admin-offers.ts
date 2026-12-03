"use server";

import fs from "fs/promises";
import path from "path";
import { revalidatePath } from "next/cache";
import { verifyAdminSessionServer } from "@/app/actions/admin-auth";
import { createServerClient } from "@supabase/ssr";

export interface OfferItem {
  id: string;
  heading: string;
  paragraph: string;
  image: string;
  badge?: string;
  active: boolean;
  createdAt: string;
}

export interface OffersData {
  offers: OfferItem[];
}

const DATA_FILE_PATH = path.join(process.cwd(), "src", "data", "offers-data.json");
const UPLOAD_DIR = path.join(process.cwd(), "public", "uploads", "offers");
const STORAGE_BUCKET = "room-images";
const STORAGE_PATH = "settings/offers-data.json";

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

export async function getOffersData(onlyActive = false): Promise<OfferItem[]> {
  let offers: OfferItem[] = [];
  let loadedFromStorage = false;

  try {
    const supabase = getSupabaseClient();
    const { data, error } = await supabase.storage
      .from(STORAGE_BUCKET)
      .download(STORAGE_PATH);

    if (data && !error) {
      const text = await data.text();
      const parsed = JSON.parse(text);
      if (parsed && Array.isArray(parsed.offers)) {
        offers = parsed.offers;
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
      if (parsed && Array.isArray(parsed.offers)) {
        offers = parsed.offers;
      }
    } catch {
      offers = [];
    }
  }

  return onlyActive ? offers.filter((o) => o.active !== false) : offers;
}

async function writeOffersData(offers: OfferItem[]) {
  const jsonContent = JSON.stringify({ offers }, null, 2);

  try {
    const supabase = getSupabaseClient();
    const { error } = await supabase.storage
      .from(STORAGE_BUCKET)
      .upload(STORAGE_PATH, jsonContent, {
        contentType: "application/json",
        upsert: true,
      });

    if (error) {
      console.warn("Storage upload warning (offers-data.json):", error.message);
    }
  } catch (storageErr) {
    console.warn("Storage exception (offers-data.json):", storageErr);
  }

  try {
    const dir = path.dirname(DATA_FILE_PATH);
    await fs.mkdir(dir, { recursive: true });
    await fs.writeFile(DATA_FILE_PATH, jsonContent, "utf-8");
  } catch {
    // Ignore read-only filesystem on serverless
  }
}

export async function saveOfferAction(offer: Omit<OfferItem, "createdAt"> & { createdAt?: string }) {
  const isAdmin = await verifyAdminSessionServer();
  if (!isAdmin) {
    return { success: false, error: "Unauthorized. Admin session required." };
  }

  if (!offer.heading?.trim()) {
    return { success: false, error: "Offer heading is required." };
  }
  if (!offer.paragraph?.trim()) {
    return { success: false, error: "Offer description paragraph is required." };
  }
  if (!offer.image?.trim()) {
    return { success: false, error: "Offer banner image is required." };
  }

  try {
    const current = await getOffersData(false);
    const items = [...current];

    const existingIndex = items.findIndex((i) => i.id === offer.id);
    if (existingIndex >= 0) {
      items[existingIndex] = {
        ...items[existingIndex],
        ...offer,
        heading: offer.heading.trim(),
        paragraph: offer.paragraph.trim(),
        image: offer.image.trim(),
        badge: offer.badge?.trim() || "",
      };
    } else {
      items.unshift({
        id: offer.id || `offer-${Date.now()}`,
        heading: offer.heading.trim(),
        paragraph: offer.paragraph.trim(),
        image: offer.image.trim(),
        badge: offer.badge?.trim() || "",
        active: offer.active ?? true,
        createdAt: new Date().toISOString(),
      });
    }

    await writeOffersData(items);

    revalidatePath("/offers");
    revalidatePath("/admin/offers");

    return { success: true, offers: items };
  } catch (err: any) {
    console.error("Failed to save offer:", err);
    return { success: false, error: err?.message || "Failed to save offer" };
  }
}

export async function deleteOfferAction(id: string) {
  const isAdmin = await verifyAdminSessionServer();
  if (!isAdmin) {
    return { success: false, error: "Unauthorized. Admin session required." };
  }

  try {
    const current = await getOffersData(false);
    const targetId = String(id).trim();
    const updated = current.filter((i) => String(i.id).trim() !== targetId);

    await writeOffersData(updated);

    revalidatePath("/offers");
    revalidatePath("/admin/offers");

    return { success: true, offers: updated };
  } catch (err: any) {
    console.error("Failed to delete offer:", err);
    return { success: false, error: err?.message || "Failed to delete offer" };
  }
}

export async function uploadOfferImageAction(formData: FormData) {
  const isAdmin = await verifyAdminSessionServer();
  if (!isAdmin) {
    return { success: false, error: "Unauthorized. Admin session required." };
  }

  try {
    const file = formData.get("image") as File;
    if (!file || file.size === 0) {
      return { success: false, error: "No image file provided." };
    }

    if (!file.type.startsWith("image/")) {
      return { success: false, error: "Uploaded file must be an image." };
    }

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);
    const cleanName = file.name.replace(/[^a-zA-Z0-9.-]/g, "_");
    const fileName = `offer-${Date.now()}-${cleanName}`;

    try {
      const supabase = getSupabaseClient();
      const storagePath = `offers/${fileName}`;
      const { error: uploadError } = await supabase.storage
        .from(STORAGE_BUCKET)
        .upload(storagePath, buffer, {
          contentType: file.type,
          upsert: true,
        });

      if (!uploadError) {
        const { data: publicUrlData } = supabase.storage
          .from(STORAGE_BUCKET)
          .getPublicUrl(storagePath);

        if (publicUrlData?.publicUrl) {
          return { success: true, url: publicUrlData.publicUrl };
        }
      }
    } catch (storageErr) {
      console.warn("Storage upload failed, trying local fallback:", storageErr);
    }

    try {
      await fs.mkdir(UPLOAD_DIR, { recursive: true });
      const filePath = path.join(UPLOAD_DIR, fileName);
      await fs.writeFile(filePath, buffer);
      return { success: true, url: `/uploads/offers/${fileName}` };
    } catch {
      return { success: false, error: "Could not save image to cloud storage or local disk." };
    }
  } catch (err: any) {
    console.error("Offer image upload error:", err);
    return { success: false, error: err?.message || "Failed to upload image." };
  }
}
