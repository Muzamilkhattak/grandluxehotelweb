"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { Briefcase, MapPin, Clock, ArrowRight, Mail, Sparkles } from "lucide-react";
import type { CareerJob } from "@/app/actions/admin-careers";

export default function CareersClient({ jobs }: { jobs: CareerJob[] }) {
  return (
    <div className="w-full bg-[#FFFFFF] text-[#000000]">
      {/* Header Section */}
      <section className="pt-32 sm:pt-40 pb-12 sm:pb-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto text-center">
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#000000] border border-[#d7b56d]/40 mb-5 shadow-sm"
        >
          <Sparkles size={13} className="text-[#d7b56d]" />
          <span className="font-vogue text-[#FFFFFF] tracking-[0.24em] uppercase text-[11px] font-bold">
            Join Our Team
          </span>
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.1 }}
          className="font-marcellus text-4xl sm:text-5xl md:text-6xl text-[#000000] mb-5 tracking-tight"
        >
          Careers at Signature Art Hotel
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="font-jost text-neutral-600 max-w-2xl mx-auto text-[15px] sm:text-[17px] leading-relaxed font-normal"
        >
          We are dedicated to delivering extraordinary hospitality in Islamabad. Explore our current openings and become part of a team where passion meets artistry.
        </motion.p>
      </section>

      {/* Open Positions */}
      <section className="px-4 sm:px-6 lg:px-8 max-w-5xl mx-auto pb-24">
        {jobs.length === 0 ? (
          <div className="bg-[#FAF8F5] border border-[#EAE5DE] rounded-3xl p-12 sm:p-16 text-center shadow-sm">
            <div className="w-14 h-14 rounded-full bg-[#000000] text-[#d7b56d] flex items-center justify-center mx-auto mb-5 border border-[#d7b56d]/30">
              <Briefcase size={24} />
            </div>
            <h2 className="font-marcellus text-2xl sm:text-3xl text-[#000000] mb-3">
              No Open Positions at the Moment
            </h2>
            <p className="font-jost text-neutral-600 text-[15px] sm:text-[16px] leading-relaxed mb-8 max-w-lg mx-auto">
              While we don&apos;t have specific openings listed right now, we are always eager to meet talented hospitality professionals. Feel free to share your CV with our HR team.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-4">
              <a
                href="mailto:signaturearthotel@gmail.com?subject=Career%20Inquiry%20-%20Signature%20Art%20Hotel"
                className="inline-flex items-center gap-2 bg-[#000000] hover:bg-[#d7b56d] text-white hover:text-[#000000] font-jost font-semibold text-xs uppercase tracking-[0.18em] px-7 py-3.5 rounded-full transition-all duration-300"
              >
                <Mail size={15} />
                <span>Send Your CV</span>
              </a>
              <Link
                href="/contact"
                className="inline-flex items-center gap-2 bg-white hover:bg-neutral-50 text-[#000000] border border-neutral-300 font-jost font-semibold text-xs uppercase tracking-[0.18em] px-7 py-3.5 rounded-full transition-all duration-300"
              >
                <span>Contact Us</span>
              </Link>
            </div>
          </div>
        ) : (
          <div className="space-y-6">
            {jobs.map((job, idx) => (
              <motion.article
                key={job.id}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.1 }}
                transition={{ duration: 0.45, delay: idx * 0.05 }}
                className="bg-white border border-neutral-200 hover:border-[#d7b56d] rounded-2xl p-6 sm:p-8 shadow-sm hover:shadow-lg transition-all duration-300"
              >
                <div className="flex flex-col md:flex-row md:items-start justify-between gap-6">
                  <div className="flex-1">
                    <div className="flex flex-wrap items-center gap-2.5 mb-3">
                      <span className="px-3 py-1 rounded-full bg-[#000000] text-[#d7b56d] font-jost text-[11px] uppercase tracking-[0.16em] font-semibold">
                        {job.department}
                      </span>
                      <span className="inline-flex items-center gap-1.5 text-neutral-600 font-jost text-xs">
                        <MapPin size={13} className="text-[#d7b56d]" />
                        {job.location}
                      </span>
                      <span className="inline-flex items-center gap-1.5 text-neutral-600 font-jost text-xs">
                        <Clock size={13} className="text-[#d7b56d]" />
                        {job.type}
                      </span>
                    </div>

                    <h2 className="font-marcellus text-2xl sm:text-[26px] text-[#000000] mb-3">
                      {job.title}
                    </h2>

                    <p className="font-jost text-neutral-600 text-[15px] leading-relaxed whitespace-pre-line">
                      {job.description}
                    </p>
                  </div>

                  <div className="shrink-0 flex flex-col sm:flex-row md:flex-col gap-3 md:items-end justify-center pt-2 md:pt-0">
                    <a
                      href={`mailto:signaturearthotel@gmail.com?subject=${encodeURIComponent(
                        `Job Application: ${job.title} (${job.department})`
                      )}`}
                      className="inline-flex items-center justify-center gap-2 bg-[#d7b56d] hover:bg-[#000000] text-[#000000] hover:text-white font-jost font-semibold text-xs uppercase tracking-[0.16em] px-6 py-3 rounded-full transition-all duration-300 shadow-sm border border-[#d7b56d]"
                    >
                      <span>Apply Now</span>
                      <ArrowRight size={14} />
                    </a>
                    <Link
                      href="/contact"
                      className="inline-flex items-center justify-center gap-1.5 text-xs font-jost font-medium text-neutral-500 hover:text-[#000000] transition-colors px-3 py-1.5"
                    >
                      <span>Or inquire via Contact</span>
                    </Link>
                  </div>
                </div>
              </motion.article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
