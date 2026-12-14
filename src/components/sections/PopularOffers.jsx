'use client';

import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { ArrowRight } from 'lucide-react';
import { motion } from 'framer-motion';

export default function PopularOffers() {
  const offers = [
    {
      id: 'flight',
      bgImage: '/images/offer_flight_bg.jpg',
      headlinePrefix: 'Sample:',
      discount: 'Up to 20% OFF',
      category: 'Flight Offers (Demo)',
      href: '/?mode=flight#search',
    },
    {
      id: 'train',
      bgImage: '/images/offer_train_bg.jpg',
      headlinePrefix: 'Sample:',
      discount: 'Flat 15% OFF',
      category: 'Train Offers (Demo)',
      href: '/?mode=train#search',
    },
    {
      id: 'bus',
      bgImage: '/images/offer_bus_bg.jpg',
      headlinePrefix: 'Sample:',
      discount: 'Up to 25% OFF',
      category: 'Bus Offers (Demo)',
      href: '/?mode=bus#search',
    },
  ];

  return (
    <section id="offers" className="w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 pt-1 pb-3">
      <div className="flex items-center justify-between mb-2.5">
        <div className="flex items-center gap-2">
          <h2 className="text-lg sm:text-[21px] font-black text-[var(--text-main)] tracking-tight">
            Popular Offers
          </h2>
          <span className="text-[10px] font-semibold text-[var(--text-secondary)] bg-[var(--primary-blue-light)] px-2 py-0.5 rounded-full border border-[var(--border-subtle)]">
            Demo Promotions
          </span>
        </div>
        <Link
          href="/offers"
          className="text-xs font-bold text-[var(--primary-blue)] hover:underline flex items-center gap-1 group"
        >
          <span>View All Offers</span>
          <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
        </Link>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        {offers.map((offer, idx) => (
          <motion.div
            key={offer.id}
            initial={{ opacity: 0, y: 15 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.4, delay: idx * 0.08 }}
            whileHover={{ y: -4, scale: 1.01 }}
          >
            <Link
              href={offer.href}
              className="relative h-[156px] sm:h-[168px] rounded-2xl overflow-hidden shadow-xs hover:shadow-md transition-all group cursor-pointer flex flex-col justify-between p-4 border border-[var(--border-subtle)]"
            >
              <Image
                src={offer.bgImage}
                alt={offer.category}
                fill
                sizes="(max-width: 640px) 100vw, 33vw"
                className="object-cover object-center group-hover:scale-105 transition-transform duration-300"
              />

              <div className="absolute inset-0 bg-gradient-to-r from-black/70 via-black/30 to-transparent pointer-events-none" />

              <div className="relative z-10">
                <div className="text-white text-base sm:text-lg font-black leading-tight drop-shadow-sm">
                  <span className="font-semibold text-white/90 text-xs block mb-0.5">{offer.headlinePrefix}</span>
                  <span>{offer.discount}</span>
                </div>
                <div className="text-white/90 text-xs font-medium mt-0.5 drop-shadow-xs">
                  {offer.category}
                </div>
              </div>

              <div className="relative z-10 flex items-center justify-between mt-auto">
                <span className="text-[11px] font-semibold text-white/90 group-hover:text-white transition-colors">
                  Explore Deal
                </span>

                <div className="w-7 h-7 rounded-full bg-white text-[var(--text-main)] flex items-center justify-center shadow-xs group-hover:bg-[var(--primary-blue)] group-hover:text-white transition-all duration-150">
                  <ArrowRight className="w-3.5 h-3.5 transform -rotate-45 group-hover:rotate-0 transition-transform" />
                </div>
              </div>
            </Link>
          </motion.div>
        ))}
      </div>
    </section>
  );
}
