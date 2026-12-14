'use client';

import React, { useState } from 'react';
import {
  Radar,
  Search,
  Bus,
  Train,
  Plane,
  CheckCircle2,
  CircleDot,
  Clock,
  Info,
} from 'lucide-react';
import { motion } from 'framer-motion';
import { useBooking } from '@/context/BookingContext';

const SUPPORTED_BOOKINGS = {
  'TG-8842': {
    type: 'Bus',
    operator: 'Zingbus Electric Multi-Axle',
    route: 'New Delhi (ISBT) → Mumbai (Borivali)',
    status: 'On Time',
    currentLocation: 'Jaipur Bypass Highway, Mile 142',
    nextStop: 'Ajmer Toll Plaza (Arrival in 38m)',
    eta: '01:45 PM Today',
    speed: '78 km/h',
    lastTelemetry: '30 seconds ago via GPS',
    stops: [
      { name: 'Delhi (Kashmere Gate ISBT)', time: '06:30 AM', state: 'departed', note: 'Departed on schedule' },
      { name: 'Gurugram IFFCO Chowk', time: '07:25 AM', state: 'departed', note: 'Departed' },
      { name: 'Jaipur Bypass Highway', time: '11:10 AM', state: 'current', note: 'Live GPS • 78 km/h' },
      { name: 'Ajmer Toll Plaza', time: '11:48 AM (Est)', state: 'upcoming', note: '10 min rest stop' },
      { name: 'Mumbai (Borivali West)', time: '01:45 PM (Est)', state: 'upcoming', note: 'Final destination' },
    ],
  },
  'IR-12952': {
    type: 'Train',
    operator: 'Rajdhani Express (12952)',
    route: 'New Delhi (NDLS) → Mumbai Central (MMCT)',
    status: 'On Time (Platform 4)',
    currentLocation: 'Kota Junction Outskirts',
    nextStop: 'Ratlam Junction (Platform 2)',
    eta: '08:35 AM Tomorrow',
    speed: '124 km/h',
    lastTelemetry: 'Live railway signaling sync',
    stops: [
      { name: 'New Delhi (NDLS)', time: '04:55 PM', state: 'departed', note: 'Platform 3 • Departed' },
      { name: 'Kota Junction (KOTA)', time: '09:40 PM', state: 'current', note: 'Cruising at 124 km/h' },
      { name: 'Ratlam Junction (RTM)', time: '12:52 AM (Est)', state: 'upcoming', note: 'Platform 2' },
      { name: 'Vadodara Junction (BRC)', time: '03:58 AM (Est)', state: 'upcoming', note: 'Platform 1' },
      { name: 'Mumbai Central (MMCT)', time: '08:35 AM (Est)', state: 'upcoming', note: 'Final terminal' },
    ],
  },
  '6E-2041': {
    type: 'Flight',
    operator: 'IndiGo Airbus A321neo (6E-2041)',
    route: 'Delhi (DEL-T3) → Mumbai (BOM-T2)',
    status: 'In Flight — 34,000 ft',
    currentLocation: 'Overhead Udaipur Airspace',
    nextStop: 'Chhatrapati Shivaji Maharaj Int (BOM)',
    eta: '09:15 PM (Gate 12B)',
    speed: '820 km/h',
    lastTelemetry: 'ADS-B transponder stream',
    stops: [
      { name: 'Delhi Indira Gandhi Int (DEL T3)', time: '07:15 PM', state: 'departed', note: 'Gate 24A • Airborne' },
      { name: 'Udaipur Airspace Sector', time: '08:12 PM', state: 'current', note: 'Altitude 34,000 ft • 820 km/h' },
      { name: 'Mumbai Chhatrapati Shivaji (BOM T2)', time: '09:15 PM (Est)', state: 'upcoming', note: 'Baggage Belt 4 • Gate 12B' },
    ],
  },
};

export default function TrackJourneyPage() {
  const { addToast } = useBooking();
  const [query, setQuery] = useState('');
  const [trackedItem, setTrackedItem] = useState(null);
  const [hasSearched, setHasSearched] = useState(false);

  const handleSearch = (e) => {
    e.preventDefault();
    const clean = query.trim().toUpperCase();
    if (!clean) {
      addToast?.({
        title: 'Enter Booking Reference',
        message: 'Input your PNR, ticket ID, or flight number (e.g. TG-8842, IR-12952, 6E-2041).',
        type: 'error',
      });
      return;
    }

    setHasSearched(true);
    if (SUPPORTED_BOOKINGS[clean]) {
      setTrackedItem(SUPPORTED_BOOKINGS[clean]);
      addToast?.({
        title: `Telemetry Connected: ${clean}`,
        message: 'Live route status loaded.',
        type: 'success',
      });
    } else {
      setTrackedItem(null);
      addToast?.({
        title: 'Reference Not Found',
        message: 'Try demo references: TG-8842, IR-12952, or 6E-2041.',
        type: 'info',
      });
    }
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] py-8 sm:py-12">
      <div className="w-full max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8">

        {/* Header */}
        <div className="text-center max-w-3xl mx-auto mb-8">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 text-xs font-bold mb-3">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
            </span>
            <span>Live Operator Telemetry</span>
          </div>

          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black text-[#0F172A] tracking-tight">
            Journey <span className="text-[#2563EB]">Tracker</span>
          </h1>
          <p className="text-sm sm:text-base text-[#64748B] mt-2 max-w-xl mx-auto">
            Track your bus, train, or flight in real time with verified telemetry, stop progress, and arrival estimates.
          </p>
        </div>

        {/* Search Box */}
        <div className="max-w-2xl mx-auto bg-white rounded-2xl p-4 sm:p-5 shadow-[0_4px_20px_rgba(15,23,42,0.06)] border border-[#E2E8F0] mb-8">
          <form onSubmit={handleSearch} className="flex flex-col sm:flex-row gap-2.5">
            <div className="relative flex-1">
              <Radar className="w-4 h-4 text-[#2563EB] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Enter PNR, Bus Ticket ID or Flight No (e.g. TG-8842)"
                className="w-full pl-10 pr-4 py-2.5 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl text-sm font-semibold text-[#0F172A] focus:outline-none focus:border-[#2563EB] focus:bg-white transition-all"
              />
            </div>
            <button
              type="submit"
              className="px-6 py-2.5 bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-bold text-sm rounded-xl transition-all shadow-md shadow-blue-600/20 flex items-center justify-center gap-2 cursor-pointer"
            >
              <Search className="w-4 h-4" />
              <span>Track Now</span>
            </button>
          </form>

          {/* Quick Demo Reference Pills */}
          <div className="flex flex-wrap items-center gap-2 mt-3 pt-3 border-t border-[#E2E8F0] text-xs">
            <span className="text-[#64748B] font-medium">Supported demo references:</span>
            {Object.keys(SUPPORTED_BOOKINGS).map((refCode) => (
              <button
                key={refCode}
                type="button"
                onClick={() => {
                  setQuery(refCode);
                  setHasSearched(true);
                  setTrackedItem(SUPPORTED_BOOKINGS[refCode]);
                }}
                className="px-2.5 py-1 bg-[#EFF6FF] hover:bg-[#DBEAFE] text-[#2563EB] rounded-lg font-bold transition-colors cursor-pointer"
              >
                {refCode}
              </button>
            ))}
          </div>
        </div>

        {/* Live Telemetry & Route Progress Timeline */}
        {trackedItem ? (
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            className="max-w-3xl mx-auto bg-white rounded-2xl border border-[#E2E8F0] p-6 shadow-sm mb-10"
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-[#E2E8F0] gap-3">
              <div>
                <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-md bg-[#EFF6FF] text-[#2563EB] text-xs font-bold mb-1.5">
                  {trackedItem.type === 'Bus' && <Bus className="w-3.5 h-3.5" />}
                  {trackedItem.type === 'Train' && <Train className="w-3.5 h-3.5" />}
                  {trackedItem.type === 'Flight' && <Plane className="w-3.5 h-3.5" />}
                  <span>{trackedItem.type} Telemetry</span>
                </div>
                <h3 className="text-xl font-bold text-[#0F172A]">{trackedItem.operator}</h3>
                <p className="text-xs text-[#64748B] font-medium mt-0.5">{trackedItem.route}</p>
              </div>
              <div className="sm:text-right">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 text-xs font-bold border border-emerald-200">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                  {trackedItem.status}
                </span>
                <p className="text-[11px] text-[#64748B] mt-1">{trackedItem.lastTelemetry}</p>
              </div>
            </div>

            {/* Metrics Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 my-5">
              <div className="bg-[#F8FAFC] p-3.5 rounded-xl border border-[#E2E8F0]">
                <span className="text-[11px] font-semibold text-[#64748B] block">Current Location</span>
                <span className="text-sm font-bold text-[#0F172A] block mt-1">{trackedItem.currentLocation}</span>
              </div>
              <div className="bg-[#F8FAFC] p-3.5 rounded-xl border border-[#E2E8F0]">
                <span className="text-[11px] font-semibold text-[#64748B] block">Next Stop</span>
                <span className="text-sm font-bold text-[#0F172A] block mt-1">{trackedItem.nextStop}</span>
              </div>
              <div className="bg-[#F8FAFC] p-3.5 rounded-xl border border-[#E2E8F0]">
                <span className="text-[11px] font-semibold text-[#64748B] block">Estimated Arrival</span>
                <span className="text-sm font-bold text-[#2563EB] block mt-1">{trackedItem.eta}</span>
              </div>
            </div>

            {/* Route Progress Timeline */}
            <div className="bg-[#F8FAFC] rounded-xl border border-[#E2E8F0] p-4 sm:p-5">
              <div className="flex items-center justify-between mb-4">
                <h4 className="text-xs font-bold uppercase tracking-wider text-[#0F172A]">
                  Live Route Timeline
                </h4>
                <span className="text-xs font-bold text-[#2563EB]">
                  Speed: {trackedItem.speed}
                </span>
              </div>

              <div className="space-y-4">
                {trackedItem.stops.map((stop, idx) => {
                  const isDeparted = stop.state === 'departed';
                  const isCurrent = stop.state === 'current';
                  return (
                    <div key={idx} className="flex items-start gap-3">
                      <div className="flex flex-col items-center pt-0.5">
                        {isDeparted ? (
                          <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                        ) : isCurrent ? (
                          <CircleDot className="w-4 h-4 text-[#2563EB]" />
                        ) : (
                          <Clock className="w-4 h-4 text-[#64748B]" />
                        )}
                      </div>
                      <div className="flex-1 flex flex-col sm:flex-row sm:items-center justify-between gap-1 pb-3 border-b border-[#E2E8F0] last:border-b-0 last:pb-0">
                        <div>
                          <span
                            className={`text-xs font-bold block ${
                              isCurrent ? 'text-[#2563EB]' : 'text-[#0F172A]'
                            }`}
                          >
                            {stop.name}
                          </span>
                          <span className="text-[11px] text-[#64748B]">{stop.note}</span>
                        </div>
                        <span className="text-xs font-semibold text-[#0F172A] whitespace-nowrap">
                          {stop.time}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </motion.div>
        ) : hasSearched ? (
          <div className="max-w-xl mx-auto bg-white rounded-2xl border border-[#E2E8F0] p-6 text-center shadow-xs mb-10">
            <Info className="w-8 h-8 text-[#F59E0B] mx-auto mb-2" />
            <h4 className="text-base font-bold text-[#0F172A]">No Live Provider Data for &quot;{query}&quot;</h4>
            <p className="text-xs text-[#64748B] mt-1">
              Live tracking requires an active journey ticket or verified provider booking code. Try one of the supported references above.
            </p>
          </div>
        ) : (
          <div className="max-w-2xl mx-auto grid grid-cols-1 sm:grid-cols-3 gap-3 mb-10 text-center">
            <div className="bg-white p-4 rounded-xl border border-[#E2E8F0]">
              <Bus className="w-5 h-5 text-[#2563EB] mx-auto mb-2" />
              <h4 className="text-xs font-bold text-[#0F172A]">Buses</h4>
              <p className="text-[11px] text-[#64748B] mt-0.5">GPS location, next stop & delay telemetry.</p>
            </div>
            <div className="bg-white p-4 rounded-xl border border-[#E2E8F0]">
              <Train className="w-5 h-5 text-[#2563EB] mx-auto mb-2" />
              <h4 className="text-xs font-bold text-[#0F172A]">Trains</h4>
              <p className="text-[11px] text-[#64748B] mt-0.5">Live station status, platforms & speed.</p>
            </div>
            <div className="bg-white p-4 rounded-xl border border-[#E2E8F0]">
              <Plane className="w-5 h-5 text-[#2563EB] mx-auto mb-2" />
              <h4 className="text-xs font-bold text-[#0F172A]">Flights</h4>
              <p className="text-[11px] text-[#64748B] mt-0.5">Altitude, airspace radar & terminal gates.</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
