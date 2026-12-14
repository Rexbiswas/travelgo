'use client';

import React, { useState, useEffect, useRef } from 'react';
import { Users, Ticket, Building2, Globe2 } from 'lucide-react';
import { useInView } from 'framer-motion';
import { useBooking } from '@/context/BookingContext';

function AnimatedStatNumber({ target, suffix = '', formatCommas = false, inView }) {
  const [displayValue, setDisplayValue] = useState(0);

  useEffect(() => {
    if (!inView) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced) {
      setDisplayValue(target);
      return;
    }

    let frameId;
    const duration = 1200;
    const startTime = performance.now();
    const startVal = 0;

    const tick = (now) => {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / duration, 1);
      // Cubic ease-out
      const eased = 1 - Math.pow(1 - progress, 3);
      const current = Math.round(startVal + (target - startVal) * eased);
      setDisplayValue(current);

      if (progress < 1) {
        frameId = requestAnimationFrame(tick);
      }
    };

    frameId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frameId);
  }, [target, inView]);

  const formatted = formatCommas
    ? displayValue.toLocaleString('en-US')
    : displayValue.toString();

  return (
    <span>
      {formatted}
      {suffix}
    </span>
  );
}

export default function StatisticsStrip() {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: '-30px' });
  const { bookings } = useBooking();

  // Base platform metrics + live session booking delta
  const extraBookings = Math.max(0, (bookings?.length || 1) - 1);

  const stats = [
    {
      id: 1,
      icon: <Users className="w-4.5 h-4.5 text-[#2563EB]" />,
      target: 10,
      suffix: 'M+',
      formatCommas: false,
      label: 'Happy Travelers',
    },
    {
      id: 2,
      icon: <Ticket className="w-4.5 h-4.5 text-[#2563EB]" />,
      target: 50 + extraBookings,
      suffix: 'M+',
      formatCommas: false,
      label: extraBookings > 0 ? `Tickets Booked (+${extraBookings} today)` : 'Tickets Booked',
    },
    {
      id: 3,
      icon: <Building2 className="w-4.5 h-4.5 text-[#2563EB]" />,
      target: 5000,
      suffix: '+',
      formatCommas: true,
      label: 'Verified Operators',
    },
    {
      id: 4,
      icon: <Globe2 className="w-4.5 h-4.5 text-[#2563EB]" />,
      target: 100,
      suffix: '+',
      formatCommas: false,
      label: 'Cities & Countries',
    },
  ];

  return (
    <section
      ref={ref}
      className="w-full bg-[#EFF6FF]/90 border-t border-[#E2E8F0] py-4 mt-3 sm:mt-4"
    >
      <div className="w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6 items-center justify-between">
          {stats.map((stat) => (
            <div key={stat.id} className="flex items-center justify-center sm:justify-start gap-3">
              <div className="w-9 h-9 rounded-xl bg-white flex items-center justify-center flex-shrink-0 shadow-xs border border-blue-100">
                {stat.icon}
              </div>
              <div>
                <span className="text-base sm:text-[18px] font-black text-[#0F172A] tracking-tight block leading-none tabular-nums">
                  <AnimatedStatNumber
                    target={stat.target}
                    suffix={stat.suffix}
                    formatCommas={stat.formatCommas}
                    inView={inView}
                  />
                </span>
                <span className="text-[11.5px] text-[#64748B] font-semibold block mt-1 leading-none">
                  {stat.label}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
