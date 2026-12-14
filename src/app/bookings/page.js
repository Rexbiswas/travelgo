'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  Luggage,
  Calendar,
  Printer,
  Bus,
  Train,
  Plane,
  Building2,
  XCircle,
  Radar,
} from 'lucide-react';
import { motion } from 'framer-motion';
import { useBooking } from '@/context/BookingContext';

const FILTER_TABS = [
  { id: 'all', label: 'All Trips' },
  { id: 'upcoming', label: 'Upcoming' },
  { id: 'completed', label: 'Completed' },
  { id: 'cancelled', label: 'Cancelled' },
];

export default function BookingsPage() {
  const { bookings, cancelBooking, formatPrice } = useBooking();
  const [tab, setTab] = useState('all');

  useEffect(() => {
    const syncTab = () => {
      const params = new URLSearchParams(window.location.search);
      const t = params.get('tab');
      if (t && FILTER_TABS.some((item) => item.id === t)) {
        setTab(t);
      }
    };
    syncTab();
    window.addEventListener('popstate', syncTab);
    return () => window.removeEventListener('popstate', syncTab);
  }, []);

  const filteredBookings = bookings.filter((b) => {
    if (tab === 'all') return true;
    const status = (b.status || '').toLowerCase();
    if (tab === 'upcoming') return status === 'confirmed' || status === 'upcoming';
    if (tab === 'completed') return status === 'completed';
    if (tab === 'cancelled') return status === 'cancelled';
    return true;
  });

  const renderModeIcon = (b) => {
    const mode = (b.mode || b.type || '').toLowerCase();
    if (mode === 'flight') return <Plane className="w-6 h-6" />;
    if (mode === 'train') return <Train className="w-6 h-6" />;
    if (mode === 'hotel') return <Building2 className="w-6 h-6" />;
    return <Bus className="w-6 h-6" />;
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] py-8 sm:py-12">
      <div className="w-full max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8">

        {/* Header */}
        <div className="text-center max-w-3xl mx-auto mb-8">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-100 text-[#2563EB] text-xs font-bold mb-3">
            <Luggage className="w-3.5 h-3.5" />
            <span>Passenger Dashboard</span>
          </div>

          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black text-[#0F172A] tracking-tight">
            My Travel <span className="text-[#2563EB]">Trips & Bookings</span>
          </h1>
          <p className="text-sm sm:text-base text-[#64748B] mt-2">
            View your active e-tickets, digital boarding passes, connection updates, and travel receipts.
          </p>
        </div>

        {/* Filter Tabs */}
        <div className="flex items-center justify-center gap-2 mb-8 overflow-x-auto pb-1">
          {FILTER_TABS.map((item) => (
            <button
              key={item.id}
              onClick={() => setTab(item.id)}
              className={`px-4 py-2 rounded-full text-xs font-bold transition-all cursor-pointer ${
                tab === item.id
                  ? 'bg-[#2563EB] text-white shadow-md shadow-blue-600/25'
                  : 'bg-white text-[#64748B] hover:text-[#0F172A] border border-[#E2E8F0]'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        {/* Bookings List */}
        {filteredBookings.length === 0 ? (
          <div className="max-w-xl mx-auto bg-white rounded-3xl p-8 text-center border border-[#E2E8F0] shadow-xs">
            <Luggage className="w-10 h-10 text-[#64748B] mx-auto mb-3" />
            <h3 className="text-base font-bold text-[#0F172A]">No {tab === 'all' ? '' : tab} trips found</h3>
            <p className="text-xs text-[#64748B] mt-1 mb-4">
              Search for buses, trains, or flights on the homepage to create a reservation.
            </p>
            <Link
              href="/#search"
              className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-bold transition-colors"
            >
              Search Tickets
            </Link>
          </div>
        ) : (
          <div className="space-y-4 max-w-4xl mx-auto">
            {filteredBookings.map((b) => {
              const isCancelled = (b.status || '').toLowerCase() === 'cancelled';
              const displayPrice = b.totalPriceINR
                ? formatPrice(b.totalPriceINR)
                : b.price || '—';

              return (
                <motion.div
                  key={b.id}
                  whileHover={{ y: -2 }}
                  className="bg-white rounded-3xl p-5 sm:p-6 shadow-sm border border-[#E2E8F0] hover:border-blue-200 transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div className="flex items-start gap-4">
                    <div className="w-12 h-12 rounded-2xl bg-blue-50 flex items-center justify-center text-[#2563EB] shadow-xs flex-shrink-0">
                      {renderModeIcon(b)}
                    </div>

                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-xs font-bold text-[#2563EB]">{b.id}</span>
                        <span
                          className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                            isCancelled
                              ? 'bg-rose-100 text-rose-700'
                              : 'bg-emerald-100 text-emerald-700'
                          }`}
                        >
                          {b.status || 'Confirmed'}
                        </span>
                      </div>

                      <h3 className="text-base font-black text-[#0F172A] mt-1">
                        {b.service || b.title}
                      </h3>
                      <p className="text-xs text-[#64748B] mt-0.5">
                        {b.from && b.to ? `${b.from} → ${b.to}` : b.destination}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between sm:justify-end gap-6 pt-3 sm:pt-0 border-t sm:border-t-0 border-[#E2E8F0]">
                    <div className="text-left sm:text-right">
                      <div className="flex items-center gap-1.5 text-xs text-[#64748B]">
                        <Calendar className="w-3.5 h-3.5" />
                        <span>
                          {b.date || b.checkIn} {b.time ? `• ${b.time}` : ''}
                        </span>
                      </div>
                      <span className="text-xs font-bold text-[#0F172A] mt-0.5 block">
                        {b.seat ? `Class: ${b.seat}` : `${b.guests || 2} Guests`}
                      </span>
                    </div>

                    <div className="text-right">
                      <span className="text-lg font-black text-[#2563EB] block leading-none">
                        {displayPrice}
                      </span>
                      <div className="flex items-center justify-end gap-3 mt-1.5">
                        <Link
                          href="/track-journey"
                          className="text-[11px] text-[#64748B] hover:text-[#2563EB] font-semibold inline-flex items-center gap-1"
                        >
                          <Radar className="w-3 h-3" />
                          <span>Track</span>
                        </Link>
                        <button
                          onClick={() => window.print?.()}
                          className="text-[11px] text-[#2563EB] font-bold hover:underline inline-flex items-center gap-1 cursor-pointer"
                        >
                          <Printer className="w-3 h-3" />
                          <span>Print</span>
                        </button>
                        {!isCancelled && (
                          <button
                            onClick={() => cancelBooking?.(b.id)}
                            className="text-[11px] text-rose-600 font-bold hover:underline inline-flex items-center gap-1 cursor-pointer"
                          >
                            <XCircle className="w-3 h-3" />
                            <span>Cancel</span>
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
