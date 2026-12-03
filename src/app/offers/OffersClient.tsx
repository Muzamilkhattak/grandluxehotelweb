"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { Sparkles, ArrowRight, Tag } from "lucide-react";
import type { OfferItem } from "@/app/actions/admin-offers";

export default function OffersClient({ offers }: { offers: OfferItem[] }) {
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
            Curated Privileges
          </span>
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.1 }}
          className="font-marcellus text-4xl sm:text-5xl md:text-6xl text-[#000000] mb-5 tracking-tight"
        >
          Exclusive Offers
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="font-jost text-neutral-600 max-w-2xl mx-auto text-[15px] sm:text-[17px] leading-relaxed font-normal"
        >
          Indulge in bespoke seasonal packages, extended stay privileges, and curated hospitality experiences crafted exclusively for our guests at Signature Art Hotel.
        </motion.p>
      </section>

      {/* Offers Showcase */}
      <section className="px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto pb-24">
        {offers.length === 0 ? (
          <div className="bg-[#FAF8F5] border border-[#EAE5DE] rounded-3xl p-12 sm:p-16 text-center max-w-3xl mx-auto shadow-sm">
            <div className="w-14 h-14 rounded-full bg-[#000000] text-[#d7b56d] flex items-center justify-center mx-auto mb-5 border border-[#d7b56d]/30">
              <Tag size={24} />
            </div>
            <h2 className="font-marcellus text-2xl sm:text-3xl text-[#000000] mb-3">
              New Seasonal Offers Coming Soon
            </h2>
            <p className="font-jost text-neutral-600 text-[15px] sm:text-[16px] leading-relaxed mb-8 max-w-lg mx-auto">
              Our concierge team is curating new luxury packages and stay privileges. Reach out directly for bespoke corporate or family booking rates.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-4">
              <Link
                href="/rooms"
                className="inline-flex items-center gap-2 bg-[#000000] hover:bg-[#d7b56d] text-white hover:text-[#000000] font-jost font-semibold text-xs uppercase tracking-[0.18em] px-7 py-3.5 rounded-full transition-all duration-300"
              >
                <span>Explore Suites</span>
                <ArrowRight size={15} />
              </Link>
              <Link
                href="/contact"
                className="inline-flex items-center gap-2 bg-white hover:bg-neutral-50 text-[#000000] border border-neutral-300 font-jost font-semibold text-xs uppercase tracking-[0.18em] px-7 py-3.5 rounded-full transition-all duration-300"
              >
                <span>Contact Concierge</span>
              </Link>
            </div>
          </div>
        ) : (
          <div className="space-y-12 sm:space-y-16">
            {offers.map((offer, idx) => {
              const isReversed = idx % 2 === 1;
              return (
                <motion.article
                  key={offer.id}
                  initial={{ opacity: 0, y: 24 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.15 }}
                  transition={{ duration: 0.6 }}
                  className="bg-[#000000] text-[#FFFFFF] border border-[#d7b56d]/25 rounded-[28px] overflow-hidden shadow-[0_20px_50px_-15px_rgba(0,0,0,0.3)] grid grid-cols-1 lg:grid-cols-12"
                >
                  {/* Banner / Image */}
                  <div
                    className={`lg:col-span-7 relative min-h-[260px] sm:min-h-[340px] lg:min-h-[420px] bg-neutral-900 overflow-hidden ${
                      isReversed ? "lg:order-2" : "lg:order-1"
                    }`}
                  >
                    <Image
                      src={offer.image}
                      alt={offer.heading}
                      fill
                      sizes="(max-width: 1024px) 100vw, 60vw"
                      className="object-cover object-center hover:scale-105 transition-transform duration-700 ease-out"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent pointer-events-none" />
                  </div>

                  {/* Text Heading & Paragraph */}
                  <div
                    className={`lg:col-span-5 p-8 sm:p-10 lg:p-12 flex flex-col justify-center ${
                      isReversed ? "lg:order-1" : "lg:order-2"
                    }`}
                  >
                    {offer.badge && (
                      <div className="mb-4">
                        <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-[#d7b56d]/15 border border-[#d7b56d]/40 text-[#d7b56d] font-jost text-[11px] uppercase tracking-[0.2em] font-semibold">
                          <Sparkles size={11} />
                          <span>{offer.badge}</span>
                        </span>
                      </div>
                    )}

                    <h2 className="font-marcellus text-2xl sm:text-3xl lg:text-[34px] text-[#FFFFFF] leading-snug mb-4">
                      {offer.heading}
                    </h2>

                    <div className="w-12 h-[2px] bg-[#d7b56d] mb-5" />

                    <p className="font-jost text-white/80 text-[15px] sm:text-[16px] leading-relaxed whitespace-pre-line mb-8">
                      {offer.paragraph}
                    </p>

                    <div className="flex flex-wrap items-center gap-3 pt-2">
                      <Link
                        href="/rooms"
                        className="inline-flex items-center gap-2 bg-[#d7b56d] hover:bg-white text-[#000000] font-jost font-semibold text-xs uppercase tracking-[0.18em] px-6 py-3 rounded-full transition-all duration-300 shadow-md"
                      >
                        <span>Book Now</span>
                        <ArrowRight size={14} />
                      </Link>
                      <Link
                        href="/contact"
                        className="inline-flex items-center gap-2 border border-white/30 hover:border-[#d7b56d] text-white hover:text-[#d7b56d] font-jost font-medium text-xs uppercase tracking-[0.18em] px-6 py-3 rounded-full transition-all duration-300"
                      >
                        <span>Inquire</span>
                      </Link>
                    </div>
                  </div>
                </motion.article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
