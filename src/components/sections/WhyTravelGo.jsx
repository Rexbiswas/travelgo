'use client';

import React from 'react';
import Link from 'next/link';
import { Bot, BarChart3, MapPin, RotateCcw, Network, Award } from 'lucide-react';
import { motion } from 'framer-motion';

export default function WhyTravelGo() {
  const features = [
    {
      id: 1,
      icon: <Bot className="w-4 h-4 text-[#2563EB]" />,
      badge: 'New',
      title: 'AI Travel Planner',
      desc: 'Plan routes, schedules & itineraries with AI assistance.',
      href: '/ai-planner',
    },
    {
      id: 2,
      icon: <BarChart3 className="w-4 h-4 text-[#2563EB]" />,
      title: 'Smart Price Insights',
      desc: 'Compare fare trends & seasonal offers before booking.',
      href: '/offers',
    },
    {
      id: 3,
      icon: <MapPin className="w-4 h-4 text-[#2563EB]" />,
      title: 'Real-Time Journey Tracking',
      desc: 'Follow your bus, train or flight status step by step.',
      href: '/track-journey',
    },
    {
      id: 4,
      icon: <RotateCcw className="w-4 h-4 text-[#2563EB]" />,
      title: 'Smart Refunds',
      desc: 'Transparent cancellation policies & quick refunds.',
      href: '/bookings',
    },
    {
      id: 5,
      icon: <Network className="w-4 h-4 text-[#2563EB]" />,
      title: 'Multi-Modal Travel',
      desc: 'Combine Bus, Train & Flight legs in one itinerary.',
      href: '/ai-planner',
    },
    {
      id: 6,
      icon: <Award className="w-4 h-4 text-[#2563EB]" />,
      title: 'Travel Rewards',
      desc: 'Earn & redeem TravelGo points on eligible trips.',
      href: '/offers',
    },
  ];

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.06,
      },
    },
  };

  const cardVariants = {
    hidden: { opacity: 0, y: 14 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.35, ease: [0.22, 1, 0.36, 1] },
    },
  };

  return (
    <section id="why-different" className="w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 pt-2 pb-4">
      <div className="flex items-center justify-between mb-3">
        <h2 className="text-lg sm:text-[21px] font-black text-[var(--text-main)] tracking-tight">
          Why <span className="text-[var(--primary-blue)]">TravelGo</span> is Different?
        </h2>
        <Link
          href="/ai-planner"
          className="hidden sm:inline-flex items-center gap-1 text-xs font-bold text-[var(--primary-blue)] hover:underline"
        >
          <span>Explore AI Planner</span>
          <span aria-hidden="true">&rarr;</span>
        </Link>
      </div>

      <motion.div
        variants={containerVariants}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, margin: '-40px' }}
        className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-2.5"
      >
        {features.map((item) => (
          <motion.div
            key={item.id}
            variants={cardVariants}
            whileHover={{ y: -3 }}
            transition={{ type: 'spring', stiffness: 350, damping: 24 }}
            className="h-full"
          >
            <Link
              href={item.href}
              className="bg-white border border-[var(--border-subtle)] hover:border-blue-300 h-full rounded-xl p-3.5 flex flex-col justify-between cursor-pointer shadow-[0_1px_3px_rgba(23,19,41,0.03)] hover:shadow-md transition-all block group"
            >
              <div>
                <div className="flex items-center justify-between mb-2.5">
                  <div className="w-8 h-8 rounded-lg bg-[var(--primary-blue-light)] flex items-center justify-center group-hover:scale-105 transition-transform">
                    {item.icon}
                  </div>
                  {item.badge && (
                    <span className="text-[9.5px] font-bold text-white bg-[var(--primary-blue)] px-2 py-0.5 rounded-full">
                      {item.badge}
                    </span>
                  )}
                </div>

                <h3 className="text-[13px] font-bold text-[var(--text-main)] group-hover:text-[var(--primary-blue)] transition-colors leading-tight mb-1">
                  {item.title}
                </h3>
              </div>

              <p className="text-[11px] text-[var(--text-secondary)] font-medium leading-snug mt-1">
                {item.desc}
              </p>
            </Link>
          </motion.div>
        ))}
      </motion.div>
    </section>
  );
}
