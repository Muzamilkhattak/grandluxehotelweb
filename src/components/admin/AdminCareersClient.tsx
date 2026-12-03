"use client";

import React, { useState } from "react";
import {
  Plus,
  Edit3,
  Trash2,
  Loader2,
  Check,
  X,
  Briefcase,
  Eye,
  EyeOff,
  ExternalLink,
  MapPin,
  Clock,
} from "lucide-react";
import Link from "next/link";
import {
  saveCareerAction,
  deleteCareerAction,
  type CareerJob,
} from "@/app/actions/admin-careers";

export default function AdminCareersClient({
  initialJobs,
}: {
  initialJobs: CareerJob[];
}) {
  const [jobs, setJobs] = useState<CareerJob[]>(initialJobs);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  const [title, setTitle] = useState("");
  const [department, setDepartment] = useState("Front Office");
  const [location, setLocation] = useState("Islamabad (F-8/4)");
  const [type, setType] = useState("Full-Time");
  const [description, setDescription] = useState("");
  const [active, setActive] = useState(true);

  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  const resetForm = () => {
    setEditingId(null);
    setTitle("");
    setDepartment("Front Office");
    setLocation("Islamabad (F-8/4)");
    setType("Full-Time");
    setDescription("");
    setActive(true);
    setErrorMsg("");
  };

  const openCreateForm = () => {
    resetForm();
    setIsFormOpen(true);
  };

  const openEditForm = (job: CareerJob) => {
    setEditingId(job.id);
    setTitle(job.title);
    setDepartment(job.department);
    setLocation(job.location);
    setType(job.type);
    setDescription(job.description);
    setActive(job.active !== false);
    setErrorMsg("");
    setIsFormOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setErrorMsg("");
    setSuccessMsg("");

    try {
      const res = await saveCareerAction({
        id: editingId || "",
        title,
        department,
        location,
        type,
        description,
        active,
      });

      if (res.success && res.jobs) {
        setJobs(res.jobs);
        setIsFormOpen(false);
        resetForm();
        setSuccessMsg(editingId ? "Job listing updated." : "Job listing published!");
        setTimeout(() => setSuccessMsg(""), 3500);
      } else {
        setErrorMsg(res.error || "Failed to save job listing.");
      }
    } catch (err: any) {
      setErrorMsg(err?.message || "Unexpected error saving job listing.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this job listing?")) return;
    setDeletingId(id);
    setErrorMsg("");

    try {
      const res = await deleteCareerAction(id);
      if (res.success && res.jobs) {
        setJobs(res.jobs);
      } else {
        setErrorMsg(res.error || "Failed to delete job listing.");
      }
    } catch (err: any) {
      setErrorMsg(err?.message || "Unexpected error deleting job.");
    } finally {
      setDeletingId(null);
    }
  };

  const handleToggleActive = async (job: CareerJob) => {
    const res = await saveCareerAction({
      ...job,
      active: !(job.active !== false),
    });
    if (res.success && res.jobs) {
      setJobs(res.jobs);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-zinc-200/80 shadow-xs">
        <div>
          <h1 className="text-xl font-semibold text-zinc-900 flex items-center gap-2">
            <Briefcase size={20} className="text-[#d7b56d]" />
            <span>Careers &amp; Job Listings</span>
          </h1>
          <p className="text-sm text-zinc-500 mt-1">
            Post and manage open positions displayed on the public Careers page.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Link
            href="/careers"
            target="_blank"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-zinc-600 hover:text-zinc-900 bg-zinc-100 hover:bg-zinc-200/70 px-3.5 py-2 rounded-lg transition-colors"
          >
            <span>View Careers Page</span>
            <ExternalLink size={13} />
          </Link>
          <button
            type="button"
            onClick={openCreateForm}
            className="inline-flex items-center gap-1.5 bg-zinc-900 hover:bg-zinc-800 text-white text-xs font-medium px-4 py-2 rounded-lg transition-colors cursor-pointer shadow-xs"
          >
            <Plus size={15} className="text-[#d7b56d]" />
            <span>Add Job Opening</span>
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

      {/* Add / Edit Job Form */}
      {isFormOpen && (
        <div className="bg-white border border-zinc-200 rounded-2xl p-6 shadow-sm">
          <div className="flex items-center justify-between pb-4 mb-5 border-b border-zinc-100">
            <h2 className="text-base font-semibold text-zinc-900">
              {editingId ? "Edit Job Opening" : "Post New Job Opening"}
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
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-600 mb-1.5">
                  Job Title *
                </label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Front Desk Receptionist"
                  required
                  className="w-full px-3.5 py-2.5 text-sm border border-zinc-200 rounded-lg focus:outline-none focus:border-zinc-900"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-600 mb-1.5">
                  Department *
                </label>
                <input
                  type="text"
                  value={department}
                  onChange={(e) => setDepartment(e.target.value)}
                  placeholder="e.g. Front Office, Culinary, Housekeeping"
                  required
                  className="w-full px-3.5 py-2.5 text-sm border border-zinc-200 rounded-lg focus:outline-none focus:border-zinc-900"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-600 mb-1.5">
                  Location *
                </label>
                <input
                  type="text"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="e.g. Islamabad (F-8/4)"
                  required
                  className="w-full px-3.5 py-2.5 text-sm border border-zinc-200 rounded-lg focus:outline-none focus:border-zinc-900"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-600 mb-1.5">
                  Employment Type *
                </label>
                <select
                  value={type}
                  onChange={(e) => setType(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm border border-zinc-200 rounded-lg focus:outline-none focus:border-zinc-900 bg-white"
                >
                  <option value="Full-Time">Full-Time</option>
                  <option value="Part-Time">Part-Time</option>
                  <option value="Contract">Contract</option>
                  <option value="Internship">Internship</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-600 mb-1.5">
                Job Description &amp; Requirements *
              </label>
              <textarea
                rows={5}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Outline responsibilities, required experience, qualifications, and shift details..."
                required
                className="w-full px-3.5 py-2.5 text-sm border border-zinc-200 rounded-lg focus:outline-none focus:border-zinc-900 resize-y"
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4 pt-2 border-t border-zinc-100">
              <label className="inline-flex items-center gap-2.5 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={active}
                  onChange={(e) => setActive(e.target.checked)}
                  className="w-4 h-4 accent-zinc-900 rounded"
                />
                <span className="text-sm font-medium text-zinc-700">
                  Publish immediately on Careers page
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
                  disabled={saving}
                  className="inline-flex items-center gap-2 bg-zinc-900 hover:bg-zinc-800 text-white text-xs font-medium px-5 py-2.5 rounded-lg transition-colors cursor-pointer disabled:opacity-60"
                >
                  {saving && <Loader2 size={14} className="animate-spin" />}
                  <span>{editingId ? "Update Job" : "Publish Job"}</span>
                </button>
              </div>
            </div>
          </form>
        </div>
      )}

      {/* Existing Jobs List */}
      {jobs.length === 0 ? (
        <div className="bg-white border border-zinc-200/80 rounded-2xl p-12 text-center">
          <Briefcase size={32} className="mx-auto text-zinc-300 mb-3" />
          <h3 className="text-base font-semibold text-zinc-800">No Job Openings Posted Yet</h3>
          <p className="text-sm text-zinc-500 mt-1 mb-5">
            Click &ldquo;Add Job Opening&rdquo; to list a position on the Careers page.
          </p>
          <button
            type="button"
            onClick={openCreateForm}
            className="inline-flex items-center gap-1.5 bg-zinc-900 hover:bg-zinc-800 text-white text-xs font-medium px-4 py-2 rounded-lg cursor-pointer"
          >
            <Plus size={14} className="text-[#d7b56d]" />
            <span>Add First Job</span>
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {jobs.map((job) => {
            const isActive = job.active !== false;
            return (
              <div
                key={job.id}
                className="bg-white border border-zinc-200/80 rounded-2xl p-6 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4"
              >
                <div className="space-y-2 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${
                        isActive
                          ? "bg-emerald-100 text-emerald-700"
                          : "bg-zinc-100 text-zinc-500"
                      }`}
                    >
                      {isActive ? "Active" : "Hidden"}
                    </span>
                    <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-zinc-900 text-[#d7b56d]">
                      {job.department}
                    </span>
                    <span className="inline-flex items-center gap-1 text-xs text-zinc-500">
                      <MapPin size={12} /> {job.location}
                    </span>
                    <span className="inline-flex items-center gap-1 text-xs text-zinc-500">
                      <Clock size={12} /> {job.type}
                    </span>
                  </div>

                  <h3 className="text-base font-semibold text-zinc-900">{job.title}</h3>
                  <p className="text-sm text-zinc-600 line-clamp-2 whitespace-pre-line">
                    {job.description}
                  </p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => handleToggleActive(job)}
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-zinc-600 hover:text-zinc-900 bg-zinc-100 hover:bg-zinc-200 px-3 py-2 rounded-lg cursor-pointer"
                  >
                    {isActive ? <EyeOff size={14} /> : <Eye size={14} />}
                    <span>{isActive ? "Hide" : "Publish"}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => openEditForm(job)}
                    className="inline-flex items-center gap-1 text-xs font-medium text-zinc-700 hover:text-zinc-900 bg-zinc-100 hover:bg-zinc-200 px-3 py-2 rounded-lg cursor-pointer"
                  >
                    <Edit3 size={13} />
                    <span>Edit</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(job.id)}
                    disabled={deletingId === job.id}
                    className="inline-flex items-center gap-1 text-xs font-medium text-rose-600 hover:text-rose-700 bg-rose-50 hover:bg-rose-100 px-3 py-2 rounded-lg cursor-pointer disabled:opacity-50"
                  >
                    {deletingId === job.id ? (
                      <Loader2 size={13} className="animate-spin" />
                    ) : (
                      <Trash2 size={13} />
                    )}
                    <span>Delete</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
