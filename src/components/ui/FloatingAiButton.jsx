'use client';

import React, { useState, useRef, useEffect } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { Bot, X, MapPin, ArrowRight, Clock, Zap, Leaf, Wallet } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useBooking } from '@/context/BookingContext';

const SMART_PRESETS = {
  fastest: {
    label: 'Fastest',
    icon: Zap,
    summary: 'Metro + Direct Flight + Express Coach',
    duration: '3h 50m',
    priceINR: 6990,
  },
  cheapest: {
    label: 'Best Value',
    icon: Wallet,
    summary: 'Overnight Rajdhani Train + Local Shuttle',
    duration: '15h 40m',
    priceINR: 2450,
  },
  greener: {
    label: 'Greenest',
    icon: Leaf,
    summary: 'Vande Bharat Express + Electric Coach',
    duration: '8h 20m',
    priceINR: 1990,
  },
};

export default function FloatingAiButton() {
  const pathname = usePathname();
  const router = useRouter();
  const { formatPrice, addToast } = useBooking();
  const constraintsRef = useRef(null);
  const isDraggingRef = useRef(false);

  const [isOpen, setIsOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [fromCity, setFromCity] = useState('New Delhi');
  const [toCity, setToCity] = useState('Mumbai');
  const [mode, setMode] = useState('fastest');

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 40);
    };
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  if (pathname === '/ai-planner') return null;

  const activePreset = SMART_PRESETS[mode];

  return (
    <div className="sm:hidden">
      {/* Viewport Drag Constraints & Floating Draggable CTA */}
      {!isOpen && (
        <div
          ref={constraintsRef}
          className="fixed inset-3 pointer-events-none z-40"
        >
          <motion.button
            type="button"
            layout
            drag
            dragConstraints={constraintsRef}
            dragElastic={0.1}
            dragMomentum={false}
            whileDrag={{ scale: 1.06 }}
            whileTap={{ scale: 0.95 }}
            onDragStart={() => {
              isDraggingRef.current = true;
            }}
            onDragEnd={() => {
              setTimeout(() => {
                isDraggingRef.current = false;
              }, 120);
            }}
            onClick={() => {
              if (!isDraggingRef.current) {
                setIsOpen(true);
              }
            }}
            aria-label="Open Smart AI Panel"
            className={`pointer-events-auto fixed bottom-5 right-4 inline-flex items-center rounded-full bg-[var(--primary-blue)] hover:bg-[var(--primary-blue-hover)] text-white text-xs font-bold shadow-[0_8px_24px_rgba(37,99,235,0.4)] border border-blue-400/30 touch-none select-none cursor-grab active:cursor-grabbing transition-[padding] duration-200 ${
              isScrolled ? 'p-3.5' : 'px-4 py-3 gap-2'
            }`}
          >
            <Bot className="w-5 h-5 flex-shrink-0" />
            <AnimatePresence initial={false}>
              {!isScrolled && (
                <motion.span
                  initial={{ opacity: 0, width: 0 }}
                  animate={{ opacity: 1, width: 'auto' }}
                  exit={{ opacity: 0, width: 0 }}
                  transition={{ duration: 0.2 }}
                  className="overflow-hidden whitespace-nowrap"
                >
                  Plan with AI
                </motion.span>
              )}
            </AnimatePresence>
          </motion.button>
        </div>
      )}

      {/* Expanded Mobile Smart AI Panel */}
      <AnimatePresence>
        {isOpen && (
          <div className="fixed inset-0 z-50">
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              onClick={() => setIsOpen(false)}
              className="fixed inset-0 bg-slate-900/45 backdrop-blur-[2px]"
            />

            {/* Smart Panel */}
            <motion.div
              initial={{ opacity: 0, y: 40, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 40, scale: 0.96 }}
              transition={{ type: 'spring', stiffness: 360, damping: 30 }}
              className="fixed inset-x-3 bottom-3 bg-[var(--surface)] rounded-3xl shadow-2xl border border-[var(--border-subtle)] p-4 z-10 max-h-[82vh] overflow-y-auto"
            >
              {/* Panel Header */}
              <div className="flex items-center justify-between pb-3 border-b border-[var(--border-subtle)]">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-xl bg-[var(--primary-blue-light)] text-[var(--primary-blue)] flex items-center justify-center">
                    <Bot className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="text-sm font-black text-[var(--text-main)] leading-tight">
                      Smart AI Trip Panel
                    </h3>
                    <p className="text-[11px] text-[var(--text-secondary)]">
                      Instant route &amp; fare optimization
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  aria-label="Close Smart AI Panel"
                  className="p-2 rounded-full text-[var(--text-secondary)] hover:text-[var(--text-main)] hover:bg-[#F8FAFC] cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Route Inputs */}
              <div className="grid grid-cols-2 gap-2 mt-3">
                <div className="p-2.5 rounded-xl bg-[#F8FAFC] border border-[var(--border-subtle)]">
                  <span className="text-[10px] font-semibold text-[var(--text-secondary)] block">
                    From
                  </span>
                  <div className="flex items-center gap-1.5 mt-0.5">
                    <MapPin className="w-3.5 h-3.5 text-[var(--primary-blue)] flex-shrink-0" />
                    <input
                      type="text"
                      value={fromCity}
                      onChange={(e) => setFromCity(e.target.value)}
                      className="w-full bg-transparent text-xs font-bold text-[var(--text-main)] focus:outline-none"
                    />
                  </div>
                </div>

                <div className="p-2.5 rounded-xl bg-[#F8FAFC] border border-[var(--border-subtle)]">
                  <span className="text-[10px] font-semibold text-[var(--text-secondary)] block">
                    To
                  </span>
                  <div className="flex items-center gap-1.5 mt-0.5">
                    <MapPin className="w-3.5 h-3.5 text-emerald-600 flex-shrink-0" />
                    <input
                      type="text"
                      value={toCity}
                      onChange={(e) => setToCity(e.target.value)}
                      className="w-full bg-transparent text-xs font-bold text-[var(--text-main)] focus:outline-none"
                    />
                  </div>
                </div>
              </div>

              {/* Optimization Chips */}
              <div className="grid grid-cols-3 gap-1.5 mt-3">
                {Object.entries(SMART_PRESETS).map(([key, item]) => {
                  const Icon = item.icon;
                  const active = mode === key;
                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() => setMode(key)}
                      className={`flex items-center justify-center gap-1 py-2 px-2 rounded-xl text-[11px] font-bold border transition-colors cursor-pointer ${
                        active
                          ? 'bg-[var(--primary-blue)] text-white border-[var(--primary-blue)] shadow-xs'
                          : 'bg-[#F8FAFC] text-[var(--text-main)] border-[var(--border-subtle)] hover:border-blue-300'
                      }`}
                    >
                      <Icon className="w-3 h-3" />
                      <span>{item.label}</span>
                    </button>
                  );
                })}
              </div>

              {/* Live Smart Route Preview */}
              <div className="mt-3 p-3.5 rounded-2xl bg-[var(--primary-blue-light)] border border-blue-200/70">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[var(--primary-blue)]">
                    Recommended Plan
                  </span>
                  <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[var(--text-main)]">
                    <Clock className="w-3 h-3 text-[var(--primary-blue)]" />
                    {activePreset.duration}
                  </span>
                </div>
                <p className="text-xs font-black text-[var(--text-main)] mt-1">
                  {fromCity || 'Origin'} → {toCity || 'Destination'}
                </p>
                <p className="text-[11px] text-[var(--text-secondary)] mt-0.5">
                  {activePreset.summary}
                </p>
                <div className="flex items-center justify-between mt-2.5 pt-2 border-t border-blue-200/60">
                  <span className="text-[11px] font-semibold text-[var(--text-secondary)]">
                    Estimated Fare
                  </span>
                  <span className="text-base font-black text-[var(--primary-blue)]">
                    {formatPrice ? formatPrice(activePreset.priceINR) : `₹${activePreset.priceINR}`}
                  </span>
                </div>
              </div>

              {/* Actions */}
              <div className="flex items-center gap-2 mt-3.5">
                <button
                  type="button"
                  onClick={() => {
                    addToast?.({
                      title: 'Smart Plan Updated',
                      message: `${activePreset.label} route ready for ${fromCity} → ${toCity}.`,
                      type: 'success',
                    });
                  }}
                  className="flex-1 py-2.5 rounded-xl border border-[var(--border-subtle)] hover:border-blue-300 text-xs font-bold text-[var(--text-main)] transition-colors cursor-pointer"
                >
                  Refresh Plan
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setIsOpen(false);
                    router.push('/ai-planner');
                  }}
                  className="flex-[1.5] py-2.5 px-4 rounded-xl bg-[var(--primary-blue)] hover:bg-[var(--primary-blue-hover)] text-white text-xs font-bold flex items-center justify-center gap-1.5 shadow-md shadow-blue-600/25 transition-colors cursor-pointer"
                >
                  <span>Full AI Planner</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
