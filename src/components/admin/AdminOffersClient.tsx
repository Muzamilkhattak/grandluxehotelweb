"use client";

import React, { useState } from "react";
import Image from "next/image";
import {
  Plus,
  Edit3,
  Trash2,
  Upload,
  Loader2,
  Check,
  X,
  Tag,
  Eye,
  EyeOff,
  ExternalLink,
} from "lucide-react";
import Link from "next/link";
import {
  saveOfferAction,
  deleteOfferAction,
  uploadOfferImageAction,
  type OfferItem,
} from "@/app/actions/admin-offers";

export default function AdminOffersClient({
  initialOffers,
}: {
  initialOffers: OfferItem[];
}) {
  const [offers, setOffers] = useState<OfferItem[]>(initialOffers);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  const [heading, setHeading] = useState("");
  const [paragraph, setParagraph] = useState("");
  const [image, setImage] = useState("");
  const [badge, setBadge] = useState("");
  const [active, setActive] = useState(true);

  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  const resetForm = () => {
    setEditingId(null);
    setHeading("");
    setParagraph("");
    setImage("");
    setBadge("");
    setActive(true);
    setErrorMsg("");
  };

  const openCreateForm = () => {
    resetForm();
    setIsFormOpen(true);
  };

  const openEditForm = (offer: OfferItem) => {
    setEditingId(offer.id);
    setHeading(offer.heading);
    setParagraph(offer.paragraph);
    setImage(offer.image);
    setBadge(offer.badge || "");
    setActive(offer.active !== false);
    setErrorMsg("");
    setIsFormOpen(true);
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    setErrorMsg("");

    try {
      const fd = new FormData();
      fd.append("image", file);
      const res = await uploadOfferImageAction(fd);
      if (res.success && res.url) {
        setImage(res.url);
      } else {
        setErrorMsg(res.error || "Failed to upload banner image.");
      }
    } catch (err: any) {
      setErrorMsg(err?.message || "Image upload failed.");
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setErrorMsg("");
    setSuccessMsg("");

    try {
      const res = await saveOfferAction({
        id: editingId || "",
        heading,
        paragraph,
        image,
        badge,
        active,
      });

      if (res.success && res.offers) {
        setOffers(res.offers);
        setIsFormOpen(false);
        resetForm();
        setSuccessMsg(editingId ? "Offer updated successfully." : "New offer published!");
        setTimeout(() => setSuccessMsg(""), 3500);
      } else {
        setErrorMsg(res.error || "Failed to save offer.");
      }
    } catch (err: any) {
      setErrorMsg(err?.message || "Unexpected error while saving offer.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this offer?")) return;
    setDeletingId(id);
    setErrorMsg("");

    try {
      const res = await deleteOfferAction(id);
      if (res.success && res.offers) {
        setOffers(res.offers);
      } else {
        setErrorMsg(res.error || "Failed to delete offer.");
      }
    } catch (err: any) {
      setErrorMsg(err?.message || "Unexpected error deleting offer.");
    } finally {
      setDeletingId(null);
    }
  };

  const handleToggleActive = async (offer: OfferItem) => {
    const res = await saveOfferAction({
      ...offer,
      active: !(offer.active !== false),
    });
    if (res.success && res.offers) {
      setOffers(res.offers);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-zinc-200/80 shadow-xs">
        <div>
          <h1 className="text-xl font-semibold text-zinc-900 flex items-center gap-2">
            <Tag size={20} className="text-[#d7b56d]" />
            <span>Offers &amp; Packages</span>
          </h1>
          <p className="text-sm text-zinc-500 mt-1">
            Add promotional banners, text headings, and descriptions displayed on the public Offers page.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Link
            href="/offers"
            target="_blank"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-zinc-600 hover:text-zinc-900 bg-zinc-100 hover:bg-zinc-200/70 px-3.5 py-2 rounded-lg transition-colors"
          >
            <span>View Offers Page</span>
            <ExternalLink size={13} />
          </Link>
          <button
            type="button"
            onClick={openCreateForm}
            className="inline-flex items-center gap-1.5 bg-zinc-900 hover:bg-zinc-800 text-white text-xs font-medium px-4 py-2 rounded-lg transition-colors cursor-pointer shadow-xs"
          >
            <Plus size={15} className="text-[#d7b56d]" />
            <span>Add New Offer</span>
          </button>
        </div>
      </div>

      {successMsg && (
        <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-xl flex items-center gap-2.5 text-emerald-800 text-sm font-medium">
          <Check size={17} className="text-emerald-600 shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      {errorMsg && !isFormOpen && (
        <div className="p-4 bg-rose-50 border border-rose-200 rounded-xl text-rose-700 text-sm">
          {errorMsg}
        </div>
      )}

      {/* Add / Edit Offer Form */}
      {isFormOpen && (
        <div className="bg-white border border-zinc-200 rounded-2xl p-6 shadow-sm">
          <div className="flex items-center justify-between pb-4 mb-5 border-b border-zinc-100">
            <h2 className="text-base font-semibold text-zinc-900">
              {editingId ? "Edit Offer" : "Create New Offer"}
            </h2>
            <button
              type="button"
              onClick={() => {
                setIsFormOpen(false);
                resetForm();
              }}
              className="text-zinc-400 hover:text-zinc-700 p-1 rounded-lg cursor-pointer"
            >
              <X size={18} />
            </button>
          </div>

          {errorMsg && (
            <div className="mb-4 p-3 bg-rose-50 border border-rose-200 rounded-lg text-rose-700 text-xs font-medium">
              {errorMsg}
            </div>
          )}

          <form onSubmit={handleSave} className="space-y-5">
            {/* Banner / Image Upload */}
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-600 mb-2">
                Offer Banner / Image *
              </label>

              <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-start">
                <div className="md:col-span-7 space-y-3">
                  <div className="flex flex-wrap items-center gap-3">
                    <label className="inline-flex items-center gap-2 bg-zinc-900 hover:bg-zinc-800 text-white text-xs font-medium px-4 py-2.5 rounded-lg cursor-pointer transition-colors">
                      {uploading ? (
                        <Loader2 size={14} className="animate-spin text-[#d7b56d]" />
                      ) : (
                        <Upload size={14} className="text-[#d7b56d]" />
                      )}
                      <span>{uploading ? "Uploading..." : "Upload Banner Image"}</span>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleImageUpload}
                        disabled={uploading}
                        className="hidden"
                      />
                    </label>
                    <span className="text-xs text-zinc-400">or paste image URL below</span>
                  </div>

                  <input
                    type="text"
                    value={image}
                    onChange={(e) => setImage(e.target.value)}
                    placeholder="https://... or /uploads/offers/..."
                    required
                    className="w-full px-3.5 py-2.5 text-sm border border-zinc-200 rounded-lg focus:outline-none focus:border-zinc-900"
                  />
                </div>

                {/* Live Banner Preview */}
                <div className="md:col-span-5">
                  <div className="relative w-full h-36 rounded-xl overflow-hidden bg-zinc-100 border border-zinc-200 flex items-center justify-center">
                    {image ? (
                      <Image
                        src={image}
                        alt="Offer preview"
                        fill
                        className="object-cover"
                      />
                    ) : (
                      <span className="text-xs text-zinc-400">Banner Preview</span>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Text Heading & Optional Badge */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="md:col-span-2">
                <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-600 mb-1.5">
                  Offer Heading *
                </label>
                <input
                  type="text"
                  value={heading}
                  onChange={(e) => setHeading(e.target.value)}
                  placeholder="e.g. Winter Luxury Escape — 20% Off Executive Suites"
                  required
                  className="w-full px-3.5 py-2.5 text-sm border border-zinc-200 rounded-lg focus:outline-none focus:border-zinc-900"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-600 mb-1.5">
                  Badge Label (Optional)
                </label>
                <input
                  type="text"
                  value={badge}
                  onChange={(e) => setBadge(e.target.value)}
                  placeholder="e.g. Limited Time"
                  className="w-full px-3.5 py-2.5 text-sm border border-zinc-200 rounded-lg focus:outline-none focus:border-zinc-900"
                />
              </div>
            </div>

            {/* Paragraph Text */}
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-600 mb-1.5">
                Offer Paragraph / Description *
              </label>
              <textarea
                rows={4}
                value={paragraph}
                onChange={(e) => setParagraph(e.target.value)}
                placeholder="Describe the offer details, validity, inclusions (breakfast, airport transfer, dining discount, etc.)..."
                required
                className="w-full px-3.5 py-2.5 text-sm border border-zinc-200 rounded-lg focus:outline-none focus:border-zinc-900 resize-y"
              />
            </div>

            {/* Active Toggle & Submit */}
            <div className="flex flex-wrap items-center justify-between gap-4 pt-2 border-t border-zinc-100">
              <label className="inline-flex items-center gap-2.5 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={active}
                  onChange={(e) => setActive(e.target.checked)}
                  className="w-4 h-4 accent-zinc-900 rounded"
                />
                <span className="text-sm font-medium text-zinc-700">
                  Publish immediately on Offers page
                </span>
              </label>

              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    setIsFormOpen(false);
                    resetForm();
                  }}
                  className="px-4 py-2 text-xs font-medium text-zinc-600 hover:bg-zinc-100 rounded-lg cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving || uploading}
                  className="inline-flex items-center gap-2 bg-zinc-900 hover:bg-zinc-800 text-white text-xs font-medium px-5 py-2.5 rounded-lg transition-colors cursor-pointer disabled:opacity-60"
                >
                  {saving && <Loader2 size={14} className="animate-spin" />}
                  <span>{editingId ? "Update Offer" : "Save Offer"}</span>
                </button>
              </div>
            </div>
          </form>
        </div>
      )}

      {/* Existing Offers List */}
      {offers.length === 0 ? (
        <div className="bg-white border border-zinc-200/80 rounded-2xl p-12 text-center">
          <Tag size={32} className="mx-auto text-zinc-300 mb-3" />
          <h3 className="text-base font-semibold text-zinc-800">No Offers Added Yet</h3>
          <p className="text-sm text-zinc-500 mt-1 mb-5">
            Click &ldquo;Add New Offer&rdquo; to publish your first promotional banner and heading.
          </p>
          <button
            type="button"
            onClick={openCreateForm}
            className="inline-flex items-center gap-1.5 bg-zinc-900 hover:bg-zinc-800 text-white text-xs font-medium px-4 py-2 rounded-lg cursor-pointer"
          >
            <Plus size={14} className="text-[#d7b56d]" />
            <span>Add First Offer</span>
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {offers.map((offer) => {
            const isActive = offer.active !== false;
            return (
              <div
                key={offer.id}
                className="bg-white border border-zinc-200/80 rounded-2xl overflow-hidden shadow-xs flex flex-col"
              >
                <div className="relative h-48 w-full bg-zinc-100">
                  <Image
                    src={offer.image}
                    alt={offer.heading}
                    fill
                    className={`object-cover ${!isActive ? "grayscale opacity-60" : ""}`}
                  />
                  <div className="absolute top-3 left-3 flex items-center gap-2">
                    <span
                      className={`px-2.5 py-1 rounded-full text-[11px] font-semibold ${
                        isActive
                          ? "bg-emerald-500 text-white"
                          : "bg-zinc-800 text-zinc-300"
                      }`}
                    >
                      {isActive ? "Published" : "Hidden"}
                    </span>
                    {offer.badge && (
                      <span className="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-black/80 text-[#d7b56d]">
                        {offer.badge}
                      </span>
                    )}
                  </div>
                </div>

                <div className="p-5 flex-1 flex flex-col justify-between">
                  <div>
                    <h3 className="text-base font-semibold text-zinc-900 mb-2">
                      {offer.heading}
                    </h3>
                    <p className="text-sm text-zinc-600 line-clamp-3 whitespace-pre-line">
                      {offer.paragraph}
                    </p>
                  </div>

                  <div className="flex items-center justify-between pt-4 mt-4 border-t border-zinc-100">
                    <button
                      type="button"
                      onClick={() => handleToggleActive(offer)}
                      className="inline-flex items-center gap-1.5 text-xs font-medium text-zinc-600 hover:text-zinc-900 cursor-pointer"
                    >
                      {isActive ? <EyeOff size={14} /> : <Eye size={14} />}
                      <span>{isActive ? "Hide" : "Publish"}</span>
                    </button>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => openEditForm(offer)}
                        className="inline-flex items-center gap-1 text-xs font-medium text-zinc-700 hover:text-zinc-900 bg-zinc-100 hover:bg-zinc-200 px-3 py-1.5 rounded-lg cursor-pointer"
                      >
                        <Edit3 size={13} />
                        <span>Edit</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(offer.id)}
                        disabled={deletingId === offer.id}
                        className="inline-flex items-center gap-1 text-xs font-medium text-rose-600 hover:text-rose-700 bg-rose-50 hover:bg-rose-100 px-3 py-1.5 rounded-lg cursor-pointer disabled:opacity-50"
                      >
                        {deletingId === offer.id ? (
                          <Loader2 size={13} className="animate-spin" />
                        ) : (
                          <Trash2 size={13} />
                        )}
                        <span>Delete</span>
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
