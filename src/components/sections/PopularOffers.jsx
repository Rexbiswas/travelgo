'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { motion } from 'framer-motion';
// import AppPromotion from './AppPromotion';

export default function PopularOffers() {
  const offers = [
    {
      id: 'flight',
      bgImage: '/images/offer_flight_bg.jpg',
      headlinePrefix: 'Up to',
      discount: '20% OFF',
      category: 'on Flight Bookings',
      href: '/?mode=flight#search',
    },
    {
      id: 'train',
      bgImage: '/images/offer_train_bg.jpg',
      headlinePrefix: 'Flat',
      discount: '15% OFF',
      category: 'on Train Tickets',
      href: '/?mode=train#search',
    },
    {
      id: 'bus',
      bgImage: '/images/offer_bus_bg.jpg',
      headlinePrefix: 'Up to',
      discount: '25% OFF',
      category: 'on Bus Bookings',
      href: '/?mode=bus#search',
    },
  ];

  return (
    <section id="offers" className="w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 pt-1 pb-3">
      
      {/* Header with View All Offers */}
      <div className="flex items-center justify-between mb-2.5">
        <h2 className="text-lg sm:text-[21px] font-black text-[#0F172A] tracking-tight">
          Popular Offers
        </h2>
        <Link 
          href="/offers" 
          className="text-xs font-bold text-[#2563EB] hover:underline flex items-center gap-1 group"
        >
          <span>View All Offers</span>
          <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
        </Link>
      </div>

      {/* Grid: 3 Clean Promotional Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 items-stretch">
        <div className="lg:col-span-12 grid grid-cols-1 sm:grid-cols-3 gap-3">
          {offers.map((offer, idx) => (
            <motion.div
              key={offer.id}
              initial={{ opacity: 0, y: 15 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.45, delay: idx * 0.08 }}
              whileHover={{ y: -4, scale: 1.01 }}
            >
              <Link
                href={offer.href}
                className="relative h-[156px] sm:h-[168px] rounded-2xl overflow-hidden shadow-xs hover:shadow-md transition-all group cursor-pointer flex flex-col justify-between p-4 border border-[#E2E8F0]"
              >
                <img
                  src={offer.bgImage}
                  alt={offer.category}
                  className="absolute inset-0 w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-300"
                />

                {/* Clean gradient overlay for text contrast without muddying the photo */}
                <div className="absolute inset-0 bg-gradient-to-r from-black/65 via-black/25 to-transparent pointer-events-none" />

                {/* Top Text Content */}
                <div className="relative z-10">
                  <div className="text-white text-base sm:text-lg font-black leading-tight drop-shadow-sm">
                    <span className="font-semibold text-white/95">{offer.headlinePrefix} </span>
                    <span>{offer.discount}</span>
                  </div>
                  <div className="text-white/85 text-xs font-medium mt-0.5 drop-shadow-xs">
                    {offer.category}
                  </div>
                </div>

                {/* Clean Bottom Row: Explore Action + Circular Arrow Button */}
                <div className="relative z-10 flex items-center justify-between mt-auto">
                  <span className="text-[11px] font-semibold text-white/90 group-hover:text-white transition-colors">
                    Explore Deal
                  </span>

                  <div className="w-7 h-7 rounded-full bg-white text-[#0F172A] flex items-center justify-center shadow-xs group-hover:bg-[#2563EB] group-hover:text-white transition-all duration-150">
                    <ArrowRight className="w-3.5 h-3.5 transform -rotate-45 group-hover:rotate-0 transition-transform" />
                  </div>
                </div>
              </Link>
            </motion.div>
          ))}
        </div>

        {/* Right Side: Mobile Application Promotion (commented out) */}
        {/* <motion.div 
          initial={{ opacity: 0, y: 15 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="lg:col-span-4 flex"
        >
          <AppPromotion />
        </motion.div> */}
      </div>
    </section>
  );
}
