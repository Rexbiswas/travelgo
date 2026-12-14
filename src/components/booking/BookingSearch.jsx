'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { createPortal } from 'react-dom';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Bus,
  Train,
  Plane,
  MapPin,
  ArrowLeftRight,
  Calendar as CalendarIcon,
  User,
  Search,
  X,
  ShieldCheck,
  Zap,
  Bot,
  Check,
  Star,
  Armchair,
  Utensils,
  Gauge,
  Award,
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useBooking } from '@/context/BookingContext';
import { TRANSPORT_MODES, JOURNEY_DATES, RETURN_DATES } from '@/data/transportData';

const TAG_ICONS = {
  zap: Zap,
  shield: ShieldCheck,
  sparkles: Bot,
  armchair: Armchair,
  utensils: Utensils,
  gauge: Gauge,
  award: Award,
};

export default function BookingSearch() {
  const router = useRouter();
  const { addToast, addBooking, formatPrice } = useBooking();

  const [activeTab, setActiveTab] = useState('bus');
  const [swapped, setSwapped] = useState(false);

  const [fromCity, setFromCity] = useState(TRANSPORT_MODES.bus.fromDefault);
  const [toCity, setToCity] = useState(TRANSPORT_MODES.bus.toDefault);
  const [journeyDate, setJourneyDate] = useState(TRANSPORT_MODES.bus.dateDefault);
  const [returnDate, setReturnDate] = useState('');
  const [passengers, setPassengers] = useState(TRANSPORT_MODES.bus.passengerDefault);

  const [fromOpen, setFromOpen] = useState(false);
  const [toOpen, setToOpen] = useState(false);
  const [datePickerOpen, setDatePickerOpen] = useState(false);
  const [returnPickerOpen, setReturnPickerOpen] = useState(false);
  const [passengerOpen, setPassengerOpen] = useState(false);

  const [searching, setSearching] = useState(false);
  const [resultsModalOpen, setResultsModalOpen] = useState(false);

  const closeAllPopovers = () => {
    setFromOpen(false);
    setToOpen(false);
    setDatePickerOpen(false);
    setReturnPickerOpen(false);
    setPassengerOpen(false);
  };

  const applyMode = useCallback((newMode, silent = false) => {
    if (newMode === 'multimodal') {
      router.push('/ai-planner');
      return;
    }
    const data = TRANSPORT_MODES[newMode];
    if (!data) return;

    setActiveTab(newMode);
    setFromCity(data.fromDefault);
    setToCity(data.toDefault);
    setPassengers(data.passengerDefault);
    closeAllPopovers();

    if (!silent) {
      addToast?.({
        title: `Switched to ${data.label} Mode`,
        message: 'Updated terminals, routes, and available fare classes.',
        type: 'info',
      });
    }
  }, [router, addToast]);

  // Sync mode when arriving via Navbar (?mode=bus|train|flight|multimodal) or custom event
  useEffect(() => {
    const syncFromUrl = () => {
      const params = new URLSearchParams(window.location.search);
      const mode = params.get('mode');
      if (mode) {
        applyMode(mode, true);
      }
    };

    const handleCustomMode = (e) => {
      if (e.detail?.mode) {
        applyMode(e.detail.mode, false);
      }
    };

    syncFromUrl();
    window.addEventListener('popstate', syncFromUrl);
    window.addEventListener('travelgo:setMode', handleCustomMode);
    return () => {
      window.removeEventListener('popstate', syncFromUrl);
      window.removeEventListener('travelgo:setMode', handleCustomMode);
    };
  }, [applyMode]);

  const handleSwap = () => {
    setSwapped((prev) => !prev);
    const temp = fromCity;
    setFromCity(toCity);
    setToCity(temp);
  };

  const handleSearch = (e) => {
    e.preventDefault();
    if (!fromCity.trim() || !toCity.trim()) {
      addToast?.({
        title: 'Missing Route',
        message: 'Please select both origin and destination.',
        type: 'error',
      });
      return;
    }
    if (fromCity === toCity) {
      addToast?.({
        title: 'Same Origin & Destination',
        message: 'Origin and destination cannot be identical.',
        type: 'error',
      });
      return;
    }

    setSearching(true);
    setTimeout(() => {
      setSearching(false);
      setResultsModalOpen(true);
    }, 350);
  };

  const handleSelectSeat = (item) => {
    const modeLabel = TRANSPORT_MODES[activeTab].label;
    addBooking?.({
      title: item.name,
      service: item.name,
      mode: modeLabel,
      type: activeTab,
      from: fromCity,
      to: toCity,
      destination: toCity,
      date: journeyDate,
      time: item.depart,
      seat: passengers,
      totalPriceINR: item.priceINR,
      price: formatPrice ? formatPrice(item.priceINR) : `₹${item.priceINR}`,
    });
    setResultsModalOpen(false);
  };

  const currentModeInfo = TRANSPORT_MODES[activeTab];

  const tabs = [
    { id: 'bus', label: 'Bus', icon: <Bus className="w-4 h-4" /> },
    { id: 'train', label: 'Train', icon: <Train className="w-4 h-4" /> },
    { id: 'flight', label: 'Flight', icon: <Plane className="w-4 h-4" /> },
  ];

  return (
    <div id="search" className="relative z-20 max-w-6xl mx-auto px-3 sm:px-6 lg:px-8 -mt-12 sm:-mt-24">
      <div className="bg-white rounded-2xl shadow-[0_14px_38px_rgba(15,23,42,0.08)] border border-[#E2E8F0] p-3 sm:p-5">

        {/* Top Row: Transport Tabs & Plan with AI */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 sm:gap-3 pb-3 mb-3 sm:pb-3.5 sm:mb-3.5 border-b border-[#E2E8F0]">
          <div className="inline-flex items-center bg-[#EFF6FF] p-1 sm:p-1.5 rounded-full w-full sm:w-auto justify-between sm:justify-start relative">
            {tabs.map((tab) => {
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => applyMode(tab.id)}
                  className={`relative flex-1 sm:flex-initial flex items-center justify-center gap-1.5 sm:gap-2 px-3 sm:px-6 py-2 rounded-full text-xs sm:text-[13px] font-bold transition-colors duration-200 z-10 cursor-pointer ${
                    isActive ? 'text-white' : 'text-[#0F172A] hover:text-[#2563EB]'
                  }`}
                >
                  {isActive && (
                    <motion.div
                      layoutId="activeTabBadge"
                      transition={{ type: 'spring', stiffness: 450, damping: 35 }}
                      className="absolute inset-0 bg-[#2563EB] rounded-full shadow-md shadow-blue-600/30 z-[-1]"
                    />
                  )}
                  {tab.icon}
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>

          <div className="hidden sm:flex items-center gap-2 self-start sm:self-auto">
            <Link
              href="/ai-planner"
              className="inline-flex items-center gap-1.5 text-xs sm:text-[13px] font-bold text-[#2563EB] bg-[#EFF6FF] hover:bg-[#DBEAFE] px-3 py-1.5 rounded-xl transition-colors cursor-pointer"
            >
              <Bot className="w-3.5 h-3.5 text-[#2563EB]" />
              <span>Plan with AI</span>
            </Link>
          </div>
        </div>

        {/* Search Fields Row */}
        <form onSubmit={handleSearch} className="flex flex-col lg:flex-row items-stretch lg:items-center gap-2 sm:gap-2.5">

          {/* Field 1: From */}
          <div className="flex-[1.25] min-w-0 relative">
            <div
              onClick={() => {
                const next = !fromOpen;
                closeAllPopovers();
                setFromOpen(next);
              }}
              className="px-3 py-2 bg-[#F8FAFC] hover:bg-white border border-[#E2E8F0] hover:border-blue-300 rounded-xl cursor-pointer transition-colors"
            >
              <span className="text-[10px] text-[#64748B] font-semibold block leading-tight">
                {currentModeInfo.fromLabel}
              </span>
              <div className="flex items-center gap-1.5 mt-0.5">
                <MapPin className="w-3.5 h-3.5 text-[#2563EB] flex-shrink-0" />
                <span className="text-[13px] font-bold text-[#0F172A] truncate">{fromCity}</span>
              </div>
            </div>

            <AnimatePresence>
              {fromOpen && (
                <motion.div
                  initial={{ opacity: 0, y: 6, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 6, scale: 0.98 }}
                  transition={{ duration: 0.15 }}
                  className="absolute top-full left-0 w-full sm:w-72 bg-white rounded-xl shadow-xl border border-[#E2E8F0] py-1.5 mt-1 z-50 max-h-60 overflow-y-auto"
                  onMouseLeave={() => setFromOpen(false)}
                >
                  <div className="px-3 pb-1 text-[10px] font-bold text-[#64748B] uppercase">
                    Select {currentModeInfo.label} Origin
                  </div>
                  {currentModeInfo.stations.map((s) => (
                    <button
                      key={s.code}
                      type="button"
                      onClick={() => {
                        setFromCity(s.name);
                        setFromOpen(false);
                      }}
                      className="w-full text-left px-3 py-1.5 text-xs font-semibold text-[#0F172A] hover:bg-blue-50 hover:text-[#2563EB] flex items-center justify-between cursor-pointer"
                    >
                      <div className="min-w-0 pr-2">
                        <span className="block truncate">{s.name}</span>
                        <span className="text-[9.5px] text-[#64748B] font-normal block">{s.subtitle}</span>
                      </div>
                      <span className="text-[10px] bg-blue-50 text-[#2563EB] font-mono px-1.5 py-0.5 rounded font-bold">{s.code}</span>
                    </button>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Swap Button */}
          <div className="flex items-center justify-center -my-1.5 lg:my-0 lg:-mx-1.5 z-10 flex-shrink-0">
            <motion.button
              type="button"
              onClick={handleSwap}
              animate={{ rotate: swapped ? 180 : 0 }}
              transition={{ type: 'spring', stiffness: 300, damping: 20 }}
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              aria-label="Swap origin and destination"
              className="w-7 h-7 rounded-full bg-white border border-[#E2E8F0] shadow-xs flex items-center justify-center text-[#64748B] hover:text-[#2563EB] hover:border-blue-300 cursor-pointer"
            >
              <ArrowLeftRight className="w-3.5 h-3.5" />
            </motion.button>
          </div>

          {/* Field 2: To */}
          <div className="flex-[1.25] min-w-0 relative">
            <div
              onClick={() => {
                const next = !toOpen;
                closeAllPopovers();
                setToOpen(next);
              }}
              className="px-3 py-2 bg-[#F8FAFC] hover:bg-white border border-[#E2E8F0] hover:border-blue-300 rounded-xl cursor-pointer transition-colors"
            >
              <span className="text-[10px] text-[#64748B] font-semibold block leading-tight">
                {currentModeInfo.toLabel}
              </span>
              <div className="flex items-center gap-1.5 mt-0.5">
                <MapPin className="w-3.5 h-3.5 text-emerald-600 flex-shrink-0" />
                <span className="text-[13px] font-bold text-[#0F172A] truncate">{toCity}</span>
              </div>
            </div>

            <AnimatePresence>
              {toOpen && (
                <motion.div
                  initial={{ opacity: 0, y: 6, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 6, scale: 0.98 }}
                  transition={{ duration: 0.15 }}
                  className="absolute top-full left-0 w-full sm:w-72 bg-white rounded-xl shadow-xl border border-[#E2E8F0] py-1.5 mt-1 z-50 max-h-60 overflow-y-auto"
                  onMouseLeave={() => setToOpen(false)}
                >
                  <div className="px-3 pb-1 text-[10px] font-bold text-[#64748B] uppercase">
                    Select {currentModeInfo.label} Destination
                  </div>
                  {currentModeInfo.stations.map((s) => (
                    <button
                      key={s.code}
                      type="button"
                      onClick={() => {
                        setToCity(s.name);
                        setToOpen(false);
                      }}
                      className="w-full text-left px-3 py-1.5 text-xs font-semibold text-[#0F172A] hover:bg-blue-50 hover:text-[#2563EB] flex items-center justify-between cursor-pointer"
                    >
                      <div className="min-w-0 pr-2">
                        <span className="block truncate">{s.name}</span>
                        <span className="text-[9.5px] text-[#64748B] font-normal block">{s.subtitle}</span>
                      </div>
                      <span className="text-[10px] bg-blue-50 text-[#2563EB] font-mono px-1.5 py-0.5 rounded font-bold">{s.code}</span>
                    </button>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Field 3 & 4: Journey Date + Return Date side-by-side on mobile */}
          <div className="grid grid-cols-2 gap-2 lg:contents">
          {/* Field 3: Journey Date */}
          <div className="flex-1 min-w-0 relative">
            <div
              onClick={() => {
                const next = !datePickerOpen;
                closeAllPopovers();
                setDatePickerOpen(next);
              }}
              className="px-3 py-2 bg-[#F8FAFC] hover:bg-white border border-[#E2E8F0] hover:border-blue-300 rounded-xl cursor-pointer transition-colors"
            >
              <span className="text-[10px] text-[#64748B] font-semibold block leading-tight">Journey Date</span>
              <div className="flex items-center gap-1.5 mt-0.5">
                <CalendarIcon className="w-3.5 h-3.5 text-[#64748B] flex-shrink-0" />
                <span className="text-[12.5px] font-bold text-[#0F172A] truncate">{journeyDate}</span>
              </div>
            </div>

            <AnimatePresence>
              {datePickerOpen && (
                <motion.div
                  initial={{ opacity: 0, y: 6, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 6, scale: 0.98 }}
                  transition={{ duration: 0.15 }}
                  className="absolute top-full left-0 w-56 bg-white rounded-xl shadow-xl border border-[#E2E8F0] p-2 mt-1 z-50"
                  onMouseLeave={() => setDatePickerOpen(false)}
                >
                  <div className="text-[11px] font-bold text-[#0F172A] mb-1.5 px-1">Select Departure Date</div>
                  <div className="grid grid-cols-1 gap-1 text-xs">
                    {JOURNEY_DATES.map((d) => (
                      <button
                        key={d}
                        type="button"
                        onClick={() => {
                          setJourneyDate(d);
                          setDatePickerOpen(false);
                        }}
                        className={`p-1.5 rounded-lg text-left font-semibold cursor-pointer flex items-center justify-between ${
                          journeyDate === d ? 'bg-blue-50 text-[#2563EB]' : 'text-[#0F172A] hover:bg-blue-50 hover:text-[#2563EB]'
                        }`}
                      >
                        <span>{d}</span>
                        {journeyDate === d && <Check className="w-3 h-3" />}
                      </button>
                    ))}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Field 4: Return Date (Optional) */}
          <div className="flex-1 min-w-0 relative">
            <div
              onClick={() => {
                const next = !returnPickerOpen;
                closeAllPopovers();
                setReturnPickerOpen(next);
              }}
              className="px-3 py-2 bg-[#F8FAFC] hover:bg-white border border-[#E2E8F0] hover:border-blue-300 rounded-xl cursor-pointer transition-colors"
            >
              <span className="text-[10px] text-[#64748B] font-semibold block leading-tight">Return (Optional)</span>
              <div className="flex items-center gap-1.5 mt-0.5">
                <CalendarIcon className="w-3.5 h-3.5 text-[#64748B] flex-shrink-0" />
                <span className={`text-[12.5px] font-bold truncate ${returnDate ? 'text-[#0F172A]' : 'text-[#64748B] font-medium'}`}>
                  {returnDate || 'Add Return'}
                </span>
              </div>
            </div>

            <AnimatePresence>
              {returnPickerOpen && (
                <motion.div
                  initial={{ opacity: 0, y: 6, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 6, scale: 0.98 }}
                  transition={{ duration: 0.15 }}
                  className="absolute top-full right-0 w-[calc(100vw-48px)] sm:w-56 max-w-[240px] bg-white rounded-xl shadow-xl border border-[#E2E8F0] p-2 mt-1 z-50"
                  onMouseLeave={() => setReturnPickerOpen(false)}
                >
                  <div className="text-[11px] font-bold text-[#0F172A] mb-1.5 px-1">Select Return Date</div>
                  <div className="grid grid-cols-1 gap-1 text-xs">
                    <button
                      type="button"
                      onClick={() => {
                        setReturnDate('');
                        setReturnPickerOpen(false);
                      }}
                      className="p-1.5 rounded-lg text-left font-medium text-[#64748B] hover:bg-slate-50 cursor-pointer"
                    >
                      One-Way Only
                    </button>
                    {RETURN_DATES.map((d) => (
                      <button
                        key={d}
                        type="button"
                        onClick={() => {
                          setReturnDate(d);
                          setReturnPickerOpen(false);
                        }}
                        className={`p-1.5 rounded-lg text-left font-semibold cursor-pointer flex items-center justify-between ${
                          returnDate === d ? 'bg-blue-50 text-[#2563EB]' : 'text-[#0F172A] hover:bg-blue-50 hover:text-[#2563EB]'
                        }`}
                      >
                        <span>{d}</span>
                        {returnDate === d && <Check className="w-3 h-3" />}
                      </button>
                    ))}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
          </div>

          {/* Field 5: Passengers / Class */}
          <div className="flex-1 min-w-0 relative">
            <div
              onClick={() => {
                const next = !passengerOpen;
                closeAllPopovers();
                setPassengerOpen(next);
              }}
              className="px-3 py-2 bg-[#F8FAFC] hover:bg-white border border-[#E2E8F0] hover:border-blue-300 rounded-xl cursor-pointer transition-colors"
            >
              <span className="text-[10px] text-[#64748B] font-semibold block leading-tight">
                {currentModeInfo.paxLabel}
              </span>
              <div className="flex items-center gap-1.5 mt-0.5">
                <User className="w-3.5 h-3.5 text-[#64748B] flex-shrink-0" />
                <span className="text-[12.5px] font-bold text-[#0F172A] truncate">{passengers}</span>
              </div>
            </div>

            <AnimatePresence>
              {passengerOpen && (
                <motion.div
                  initial={{ opacity: 0, y: 6, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 6, scale: 0.98 }}
                  transition={{ duration: 0.15 }}
                  className="absolute top-full right-0 w-60 bg-white rounded-xl shadow-xl border border-[#E2E8F0] p-2 mt-1 z-50"
                  onMouseLeave={() => setPassengerOpen(false)}
                >
                  <div className="text-[11px] font-bold text-[#0F172A] mb-1.5 px-1">
                    Select {currentModeInfo.label} Class
                  </div>
                  <div className="space-y-1">
                    {currentModeInfo.passengerOptions.map((p) => (
                      <button
                        key={p}
                        type="button"
                        onClick={() => {
                          setPassengers(p);
                          setPassengerOpen(false);
                        }}
                        className={`w-full text-left px-2.5 py-1.5 text-xs font-semibold rounded-lg transition-colors flex items-center justify-between cursor-pointer ${
                          passengers === p ? 'bg-blue-50 text-[#2563EB]' : 'text-[#0F172A] hover:bg-blue-50 hover:text-[#2563EB]'
                        }`}
                      >
                        <span className="truncate">{p}</span>
                        {passengers === p && <Check className="w-3 h-3 text-[#2563EB] flex-shrink-0" />}
                      </button>
                    ))}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Search Tickets Button */}
          <div className="flex-shrink-0">
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.97 }}
              type="submit"
              disabled={searching}
              className="w-full lg:w-auto h-full py-2.5 px-5 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] active:scale-[0.98] transition-all duration-150 text-white font-bold text-xs sm:text-[13.5px] flex items-center justify-center gap-2 shadow-md shadow-blue-600/25 cursor-pointer disabled:opacity-75 whitespace-nowrap"
            >
              {searching ? (
                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
              ) : (
                <>
                  <Search className="w-3.5 h-3.5" />
                  <span>Search Tickets</span>
                </>
              )}
            </motion.button>
          </div>
        </form>
      </div>

      {/* Real-Time Search Results Modal rendered in document.body portal */}
      {typeof document !== 'undefined' &&
        createPortal(
          <AnimatePresence>
            {resultsModalOpen && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="fixed inset-0 z-[70] bg-black/60 backdrop-blur-sm flex items-center justify-center p-4"
              >
            <motion.div
              initial={{ scale: 0.95, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.95, opacity: 0, y: 20 }}
              transition={{ type: 'spring', damping: 25, stiffness: 350 }}
              className="bg-white rounded-3xl max-w-2xl w-full p-5 sm:p-6 shadow-2xl border border-[#E2E8F0] max-h-[85vh] overflow-y-auto"
            >
              <div className="flex items-center justify-between pb-3 border-b border-[#E2E8F0]">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-2xl bg-[#EFF6FF] flex items-center justify-center text-[#2563EB] shadow-xs">
                    {activeTab === 'flight' ? <Plane className="w-5 h-5" /> : activeTab === 'train' ? <Train className="w-5 h-5" /> : <Bus className="w-5 h-5" />}
                  </div>
                  <div>
                    <h3 className="text-base sm:text-lg font-black text-[#0F172A]">
                      Available {currentModeInfo.label} Options
                    </h3>
                    <p className="text-xs text-[#64748B]">
                      {fromCity} → {toCity} • {journeyDate} • {passengers}
                    </p>
                  </div>
                </div>

                <button
                  onClick={() => setResultsModalOpen(false)}
                  className="w-8 h-8 rounded-full hover:bg-slate-100 flex items-center justify-center text-[#64748B] hover:text-[#0F172A] cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="flex items-center gap-2 py-3 overflow-x-auto text-[11px] font-bold text-[#64748B]">
                <span className="text-[#2563EB] font-bold flex items-center gap-1">
                  <Zap className="w-3.5 h-3.5 text-[#2563EB]" />
                  <span>Sample Demonstration Results</span>
                </span>
                <span className="text-slate-300">•</span>
                <span className="bg-slate-100 px-2 py-0.5 rounded-full">Simulated Fare Preview</span>
                <span className="bg-slate-100 px-2 py-0.5 rounded-full">Phase 1 Demo</span>
              </div>

              <div className="space-y-3">
                {currentModeInfo.results.map((item, idx) => {
                  const TagIcon = TAG_ICONS[item.tagIcon] || Zap;
                  return (
                    <motion.div
                      key={item.id}
                      initial={{ opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: idx * 0.06 }}
                      className="p-4 rounded-2xl border border-[#E2E8F0] hover:border-blue-300 hover:bg-blue-50/20 transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-xs"
                    >
                      <div>
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-xs font-black text-[#0F172A]">{item.name}</span>
                          <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200/60">
                            <Star className="w-2.5 h-2.5 fill-emerald-600 text-emerald-600" />
                            <span>{item.rating} ({item.reviews})</span>
                          </span>
                        </div>

                        <span className={`inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full mt-1.5 ${item.tagColor}`}>
                          <TagIcon className="w-3 h-3" />
                          <span>{item.tag}</span>
                        </span>

                        <div className="flex items-center gap-3 text-sm font-extrabold text-[#0F172A] mt-2">
                          <span>{item.depart}</span>
                          <span className="text-xs text-[#64748B] font-normal">→ {item.duration} →</span>
                          <span>{item.arrive}</span>
                        </div>

                        <div className="flex flex-wrap items-center gap-2 mt-1.5 text-[10.5px] text-[#64748B]">
                          {item.amenities.map((a, i) => (
                            <span key={i} className="flex items-center gap-1">
                              {i > 0 && <span>•</span>}
                              <span>{a}</span>
                            </span>
                          ))}
                        </div>

                        <span className="text-[11px] text-amber-700 font-bold block mt-1">
                          {item.seatsLeft}
                        </span>
                      </div>

                      <div className="flex sm:flex-col items-center sm:items-end justify-between sm:justify-center gap-2 pt-2 sm:pt-0 border-t sm:border-t-0 border-[#E2E8F0]">
                        <div className="text-left sm:text-right">
                          <span className="text-xs text-[#64748B] line-through mr-1.5 block sm:inline">
                            {formatPrice ? formatPrice(item.originalPriceINR) : `₹${item.originalPriceINR}`}
                          </span>
                          <span className="text-xl font-black text-[#0F172A]">
                            {formatPrice ? formatPrice(item.priceINR) : `₹${item.priceINR}`}
                          </span>
                        </div>

                        <motion.button
                          whileHover={{ scale: 1.04 }}
                          whileTap={{ scale: 0.96 }}
                          onClick={() => handleSelectSeat(item)}
                          className="px-5 py-2 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-bold shadow-md shadow-blue-600/25 transition-colors cursor-pointer"
                        >
                          Book Ticket
                        </motion.button>
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            </motion.div>
          </motion.div>
            )}
          </AnimatePresence>,
          document.body
        )}
    </div>
  );
}
