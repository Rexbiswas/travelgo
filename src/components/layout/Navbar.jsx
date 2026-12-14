'use client';

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  ChevronDown,
  Globe,
  Bell,
  Menu,
  X,
  User,
  Check,
  Bus,
  Train,
  Plane,
  Building2,
  Compass,
  Radar,
  LifeBuoy,
  FileText,
  LogIn,
  LogOut,
  UserPlus,
  Award,
  SlidersHorizontal,
  ArrowRight,
  Clock,
  Tag,
  BarChart3,
  Network,
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import BrandLogo from '@/components/ui/BrandLogo';
import { useBooking } from '@/context/BookingContext';

const INITIAL_NOTIFICATIONS = [
  {
    id: 1,
    category: 'Check-in Alert',
    title: 'Web Check-in Open for AI-805',
    desc: 'Delhi (DEL) → Mumbai (BOM) departs tomorrow at 10:30 AM.',
    time: '12m ago',
    unread: true,
    href: '/bookings?tab=upcoming',
  },
  {
    id: 2,
    category: 'Price Drop',
    title: 'Fare Drop on Goa Hotels',
    desc: 'Save up to 25% on beachfront resorts this weekend.',
    time: '1h ago',
    unread: true,
    href: '/hotels',
  },
  {
    id: 3,
    category: 'Rewards',
    title: 'Earned +250 TravelGo Points',
    desc: 'Points credited from your recent Mumbai express trip.',
    time: 'Yesterday',
    unread: false,
    href: '/bookings',
  },
];

export default function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { currency, setCurrency, addToast, user, logoutUser } = useBooking();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [openDropdown, setOpenDropdown] = useState(null); // 'tickets' | 'trips' | 'tools' | 'lang' | 'notif' | 'user' | null
  const [mobileExpanded, setMobileExpanded] = useState({ tickets: false, trips: false, tools: false });
  const [scrolled, setScrolled] = useState(false);
  const [selectedLang, setSelectedLang] = useState('EN');
  const [notifications, setNotifications] = useState(INITIAL_NOTIFICATIONS);

  const navRef = useRef(null);

  const unreadCount = notifications.filter((n) => n.unread).length;

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 8);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Close on outside click or Escape key
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (navRef.current && !navRef.current.contains(e.target)) {
        setOpenDropdown(null);
      }
    };
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        setOpenDropdown(null);
        setMobileMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      setOpenDropdown(null);
      setMobileMenuOpen(false);
    }, 0);
    return () => clearTimeout(timer);
  }, [pathname]);

  const toggleDropdown = (name) => {
    setOpenDropdown((prev) => (prev === name ? null : name));
  };

  const handleModeNavigate = (mode) => {
    setOpenDropdown(null);
    setMobileMenuOpen(false);
    if (pathname === '/') {
      window.dispatchEvent(new CustomEvent('travelgo:setMode', { detail: { mode } }));
      document.getElementById('search')?.scrollIntoView({ behavior: 'smooth' });
    } else {
      router.push(`/?mode=${mode}#search`);
    }
  };

  const markAllAsRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, unread: false })));
    addToast?.({ title: 'All notifications marked as read', type: 'info' });
  };

  const megaMenuCards = [
    {
      id: 'flight',
      title: 'Flights',
      subtitle: 'Domestic & International',
      icon: Plane,
      onClick: () => handleModeNavigate('flight'),
      pills: [
        { label: 'Best Price Guarantee', href: '/?mode=flight#search' },
        { label: 'Web Check-in', href: '/bookings?tab=upcoming' },
        { label: 'Flight Status', href: '/track-journey' },
      ],
    },
    {
      id: 'train',
      title: 'Trains',
      subtitle: 'IRCTC Authorized Partner',
      icon: Train,
      onClick: () => handleModeNavigate('train'),
      pills: [
        { label: 'Instant Refund', href: '/?mode=train#search' },
        { label: 'Live Train Status', href: '/track-journey' },
        { label: 'PNR / Seat Map', href: '/track-journey' },
      ],
    },
    {
      id: 'bus',
      title: 'Buses',
      subtitle: 'AC Sleeper & Luxury Coaches',
      icon: Bus,
      onClick: () => handleModeNavigate('bus'),
      pills: [
        { label: 'Free Cancellation', href: '/?mode=bus#search' },
        { label: 'Top Operators', href: '/?mode=bus#search' },
        { label: 'Bus Tracking', href: '/track-journey' },
      ],
    },
    {
      id: 'hotels',
      title: 'Hotels & Stays',
      subtitle: '450k+ Hotels & Resorts',
      icon: Building2,
      onClick: () => {
        setOpenDropdown(null);
        router.push('/hotels');
      },
      pills: [
        { label: 'Up to 40% Off', href: '/offers' },
        { label: 'Free Breakfast', href: '/hotels' },
        { label: 'Pay at Hotel', href: '/hotels' },
      ],
    },
  ];

  const langCurrencyOptions = [
    { lang: 'EN', curr: 'INR', label: 'EN | INR (₹)' },
    { lang: 'EN', curr: 'USD', label: 'EN | USD ($)' },
    { lang: 'HI', curr: 'INR', label: 'HI | INR (₹)' },
    { lang: 'EN', curr: 'EUR', label: 'EN | EUR (€)' },
  ];

  if (pathname === '/login') return null;

  return (
    <header
      ref={navRef}
      className={`sticky top-0 z-50 w-full bg-[var(--surface)] transition-all duration-200 border-b border-[var(--border-subtle)] ${
        scrolled ? 'shadow-[0_4px_16px_rgba(15,23,42,0.06)]' : 'shadow-[0_1px_3px_rgba(15,23,42,0.02)]'
      }`}
    >
      <div className="w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 h-[68px] flex items-center justify-between">

        {/* Left: Brand Logo */}
        <div className="flex items-center gap-4 sm:gap-8">
          <Link href="/" className="flex items-center gap-2 sm:gap-2.5 group">
            <motion.div
              whileHover={{ rotate: -8, scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              transition={{ type: 'spring', stiffness: 400, damping: 20 }}
            >
              <BrandLogo size={30} className="sm:w-[34px] sm:h-[34px]" />
            </motion.div>
            <span className="text-[18px] sm:text-[20px] font-black tracking-tight text-[var(--text-main)] flex items-center whitespace-nowrap">
              Travel<span className="text-[var(--primary-blue)]">Go</span>
            </span>
          </Link>
        </div>

        {/* Center: Primary Navigation Links (Book Tickets, My Trips, Offers, Travel Tools, Support) */}
        <nav className="hidden lg:flex items-center gap-5 xl:gap-8 text-[14.5px] font-medium text-[var(--text-main)] h-full">

          {/* 1. Book Tickets Mega-Menu */}
          <div
            className="relative h-full flex items-center"
            onMouseEnter={() => setOpenDropdown('tickets')}
            onMouseLeave={() => setOpenDropdown((prev) => (prev === 'tickets' ? null : prev))}
          >
            <button
              onClick={() => setOpenDropdown('tickets')}
              className={`relative h-full flex items-center gap-1.5 px-2.5 rounded-lg transition-colors duration-150 cursor-pointer ${
                openDropdown === 'tickets'
                  ? 'text-[var(--primary-blue)] font-semibold'
                  : 'hover:text-[var(--primary-blue)]'
              }`}
            >
              <span>Book Tickets</span>
              <ChevronDown
                className={`w-3.5 h-3.5 transition-transform duration-200 ${
                  openDropdown === 'tickets' ? 'rotate-180 text-[var(--primary-blue)]' : 'text-[var(--text-secondary)]'
                }`}
              />
              {openDropdown === 'tickets' && (
                <span className="absolute bottom-0 left-2 right-2 h-[2px] bg-[var(--primary-blue)] rounded-full" />
              )}
            </button>

            <AnimatePresence>
              {openDropdown === 'tickets' && (
                <motion.div
                  initial={{ opacity: 0, y: 8, scale: 0.985 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 8, scale: 0.985 }}
                  transition={{ duration: 0.16 }}
                  className="fixed left-1/2 -translate-x-1/2 top-[68px] w-[min(92vw,860px)] bg-[var(--surface)] rounded-2xl shadow-[0_20px_48px_rgba(15,23,42,0.12)] border border-[var(--border-subtle)] p-4 z-50"
                >
                  {/* 4-Column Card Grid */}
                  <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                    {megaMenuCards.map((card) => {
                      const Icon = card.icon;
                      return (
                        <div
                          key={card.id}
                          onClick={card.onClick}
                          className="p-3.5 rounded-xl border border-[var(--border-subtle)] hover:border-blue-300 hover:bg-[var(--primary-blue-light)]/40 transition-all cursor-pointer group flex flex-col justify-between"
                        >
                          <div>
                            <div className="flex items-center gap-2.5 mb-2">
                              <div className="w-8 h-8 rounded-lg bg-[var(--primary-blue-light)] text-[var(--primary-blue)] flex items-center justify-center group-hover:bg-[var(--primary-blue)] group-hover:text-white transition-colors">
                                <Icon className="w-4 h-4" />
                              </div>
                              <div>
                                <h4 className="text-[13.5px] font-bold text-[var(--text-main)] leading-tight group-hover:text-[var(--primary-blue)] transition-colors">
                                  {card.title}
                                </h4>
                                <p className="text-[11px] text-[var(--text-secondary)] leading-tight mt-0.5">
                                  {card.subtitle}
                                </p>
                              </div>
                            </div>
                          </div>

                          <div className="flex flex-wrap gap-1.5 mt-2.5 pt-2.5 border-t border-[var(--border-subtle)]">
                            {card.pills.map((pill) => (
                              <Link
                                key={pill.label}
                                href={pill.href}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setOpenDropdown(null);
                                }}
                                className="text-[10px] font-semibold text-[var(--text-secondary)] hover:text-[var(--primary-blue)] bg-[#F8FAFC] hover:bg-[var(--primary-blue-light)] px-2 py-0.5 rounded-md border border-[var(--border-subtle)] transition-colors"
                              >
                                {pill.label}
                              </Link>
                            ))}
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {/* Full-width Bundles & Offers Banner Strip */}
                  <div className="mt-3 px-4 py-2.5 rounded-xl bg-[var(--primary-blue-light)] border border-blue-200/70 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div className="flex items-center gap-2 text-xs">
                      <Tag className="w-3.5 h-3.5 text-[var(--primary-blue)] flex-shrink-0" />
                      <span className="font-bold text-[var(--text-main)]">Bundles &amp; Offers:</span>
                      <span className="text-[var(--text-secondary)]">
                        Save up to 20% when you book Flight + Hotel together • Use code{' '}
                        <span className="font-bold text-[var(--primary-blue)]">TRAVEL20</span>
                      </span>
                    </div>
                    <Link
                      href="/offers"
                      onClick={() => setOpenDropdown(null)}
                      className="inline-flex items-center gap-1 text-xs font-bold text-[var(--primary-blue)] hover:text-[var(--primary-blue-hover)] whitespace-nowrap"
                    >
                      <span>View Offers</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* 2. My Trips Upcoming Trip Preview Dropdown */}
          <div
            className="relative h-full flex items-center"
            onMouseEnter={() => setOpenDropdown('trips')}
            onMouseLeave={() => setOpenDropdown((prev) => (prev === 'trips' ? null : prev))}
          >
            <button
              onClick={() => setOpenDropdown('trips')}
              className={`relative h-full flex items-center gap-1.5 px-2.5 rounded-lg transition-colors duration-150 cursor-pointer ${
                pathname === '/bookings' || openDropdown === 'trips'
                  ? 'text-[var(--primary-blue)] font-semibold'
                  : 'hover:text-[var(--primary-blue)]'
              }`}
            >
              <span>My Trips</span>
              <ChevronDown
                className={`w-3.5 h-3.5 transition-transform duration-200 ${
                  openDropdown === 'trips' ? 'rotate-180 text-[var(--primary-blue)]' : 'text-[var(--text-secondary)]'
                }`}
              />
              {(pathname === '/bookings' || openDropdown === 'trips') && (
                <span className="absolute bottom-0 left-2 right-2 h-[2px] bg-[var(--primary-blue)] rounded-full" />
              )}
            </button>

            <AnimatePresence>
              {openDropdown === 'trips' && (
                <motion.div
                  initial={{ opacity: 0, y: 8, scale: 0.985 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 8, scale: 0.985 }}
                  transition={{ duration: 0.16 }}
                  className="absolute top-full left-0 w-80 bg-[var(--surface)] rounded-2xl shadow-[0_20px_48px_rgba(15,23,42,0.12)] border border-[var(--border-subtle)] p-4 mt-0.5 z-50"
                >
                  {/* Header */}
                  <div className="flex items-center justify-between pb-2.5 border-b border-[var(--border-subtle)]">
                    <span className="text-xs font-bold uppercase tracking-wider text-[var(--text-secondary)]">
                      Upcoming Trip
                    </span>
                    <span className="text-[11px] font-bold text-[var(--primary-blue)] bg-[var(--primary-blue-light)] px-2.5 py-0.5 rounded-full">
                      AI-805
                    </span>
                  </div>

                  {/* Route & Schedule */}
                  <div className="py-3 space-y-2">
                    <div className="flex items-center justify-between">
                      <div>
                        <div className="text-lg font-black text-[var(--text-main)] tracking-tight">
                          DEL → BOM
                        </div>
                        <div className="text-xs font-medium text-[var(--text-secondary)]">
                          Delhi to Mumbai
                        </div>
                      </div>
                      <div className="w-9 h-9 rounded-xl bg-[var(--primary-blue-light)] text-[var(--primary-blue)] flex items-center justify-center">
                        <Plane className="w-4 h-4" />
                      </div>
                    </div>

                    <div className="p-2.5 rounded-xl bg-[#F8FAFC] border border-[var(--border-subtle)] space-y-1 text-xs">
                      <div className="flex items-center gap-1.5 font-semibold text-[var(--text-main)]">
                        <Clock className="w-3.5 h-3.5 text-[var(--primary-blue)]" />
                        <span>Tomorrow, Oct 14 • 10:30 AM</span>
                      </div>
                      <div className="text-[11px] text-[var(--text-secondary)]">
                        Terminal 3 (DEL) → Terminal 2 (BOM)
                      </div>
                      <div className="text-[11px] font-semibold text-[var(--text-main)] pt-1 border-t border-[var(--border-subtle)]">
                        Seat 12A • Economy • PNR: 849201
                      </div>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="space-y-2">
                    <button
                      type="button"
                      onClick={() => {
                        setOpenDropdown(null);
                        addToast?.({
                          title: 'Web Check-in Ready',
                          message: 'Proceeding to seat & boarding pass confirmation for AI-805.',
                          type: 'success',
                        });
                        router.push('/bookings?tab=upcoming');
                      }}
                      className="w-full py-2 rounded-xl bg-[var(--primary-blue)] hover:bg-[var(--primary-blue-hover)] text-white text-xs font-bold transition-colors cursor-pointer"
                    >
                      Web Check-in
                    </button>

                    <Link
                      href="/bookings?tab=upcoming"
                      onClick={() => setOpenDropdown(null)}
                      className="block w-full py-2 rounded-xl border border-[var(--border-subtle)] hover:border-blue-300 hover:bg-[var(--primary-blue-light)]/50 text-center text-xs font-bold text-[var(--text-main)] transition-colors"
                    >
                      View Details
                    </Link>
                  </div>

                  {/* Quick Links Row */}
                  <div className="grid grid-cols-2 gap-1.5 pt-2.5 mt-2.5 border-t border-[var(--border-subtle)] text-[11px] font-semibold">
                    <Link href="/bookings" onClick={() => setOpenDropdown(null)} className="px-2 py-1.5 rounded-lg hover:bg-[var(--primary-blue-light)] text-[var(--text-main)] hover:text-[var(--primary-blue)]">
                      My Bookings
                    </Link>
                    <Link href="/bookings?tab=upcoming" onClick={() => setOpenDropdown(null)} className="px-2 py-1.5 rounded-lg hover:bg-[var(--primary-blue-light)] text-[var(--text-main)] hover:text-[var(--primary-blue)]">
                      Upcoming Trips
                    </Link>
                    <Link href="/bookings?tab=cancelled" onClick={() => setOpenDropdown(null)} className="px-2 py-1.5 rounded-lg hover:bg-[var(--primary-blue-light)] text-[var(--text-main)] hover:text-[var(--primary-blue)]">
                      Cancelled Trips
                    </Link>
                    <Link href="/bookings?tab=completed" onClick={() => setOpenDropdown(null)} className="px-2 py-1.5 rounded-lg hover:bg-[var(--primary-blue-light)] text-[var(--text-main)] hover:text-[var(--primary-blue)]">
                      Booking History
                    </Link>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* 3. Offers */}
          <Link
            href="/offers"
            className={`relative h-full flex items-center px-2.5 transition-colors duration-150 ${
              pathname === '/offers'
                ? 'text-[var(--primary-blue)] font-semibold'
                : 'hover:text-[var(--primary-blue)]'
            }`}
          >
            <span>Offers</span>
            {pathname === '/offers' && (
              <span className="absolute bottom-0 left-2 right-2 h-[2px] bg-[var(--primary-blue)] rounded-full" />
            )}
          </Link>

          {/* 4. Travel Tools Dropdown */}
          <div
            className="relative h-full flex items-center"
            onMouseEnter={() => setOpenDropdown('tools')}
            onMouseLeave={() => setOpenDropdown((prev) => (prev === 'tools' ? null : prev))}
          >
            <button
              onClick={() => setOpenDropdown('tools')}
              className={`relative h-full flex items-center gap-1.5 px-2.5 rounded-lg transition-colors duration-150 cursor-pointer ${
                pathname === '/track-journey' || pathname === '/tracking' || openDropdown === 'tools'
                  ? 'text-[var(--primary-blue)] font-semibold'
                  : 'hover:text-[var(--primary-blue)]'
              }`}
            >
              <span>Travel Tools</span>
              <ChevronDown
                className={`w-3.5 h-3.5 transition-transform duration-200 ${
                  openDropdown === 'tools' ? 'rotate-180 text-[var(--primary-blue)]' : 'text-[var(--text-secondary)]'
                }`}
              />
              {(pathname === '/track-journey' || pathname === '/tracking' || openDropdown === 'tools') && (
                <span className="absolute bottom-0 left-2 right-2 h-[2px] bg-[var(--primary-blue)] rounded-full" />
              )}
            </button>

            <AnimatePresence>
              {openDropdown === 'tools' && (
                <motion.div
                  initial={{ opacity: 0, y: 8, scale: 0.985 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 8, scale: 0.985 }}
                  transition={{ duration: 0.16 }}
                  className="absolute top-full left-0 w-72 bg-[var(--surface)] rounded-2xl shadow-[0_20px_48px_rgba(15,23,42,0.12)] border border-[var(--border-subtle)] p-2 mt-0.5 z-50 space-y-1"
                >
                  <Link
                    href="/track-journey"
                    onClick={() => setOpenDropdown(null)}
                    className="flex items-start gap-3 p-2.5 rounded-xl hover:bg-[var(--primary-blue-light)] transition-colors group cursor-pointer"
                  >
                    <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center flex-shrink-0 mt-0.5 group-hover:bg-emerald-600 group-hover:text-white transition-colors">
                      <Radar className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="flex items-center gap-1.5">
                        <span className="text-[13.5px] font-bold text-[var(--text-main)] group-hover:text-[var(--primary-blue)] transition-colors">
                          Journey Tracker
                        </span>
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                      </div>
                      <p className="text-[11.5px] text-[var(--text-secondary)] leading-tight mt-0.5">
                        Track your bus, train or flight.
                      </p>
                    </div>
                  </Link>

                  <Link
                    href="/offers"
                    onClick={() => setOpenDropdown(null)}
                    className="flex items-start gap-3 p-2.5 rounded-xl hover:bg-[var(--primary-blue-light)] transition-colors group cursor-pointer"
                  >
                    <div className="w-8 h-8 rounded-lg bg-[var(--primary-blue-light)] text-[var(--primary-blue)] flex items-center justify-center flex-shrink-0 mt-0.5 group-hover:bg-[var(--primary-blue)] group-hover:text-white transition-colors">
                      <BarChart3 className="w-4 h-4" />
                    </div>
                    <div>
                      <span className="text-[13.5px] font-bold text-[var(--text-main)] group-hover:text-[var(--primary-blue)] transition-colors block">
                        Price Insights
                      </span>
                      <p className="text-[11.5px] text-[var(--text-secondary)] leading-tight mt-0.5">
                        Explore sample fare deals &amp; trends.
                      </p>
                    </div>
                  </Link>

                  <Link
                    href="/ai-planner"
                    onClick={() => setOpenDropdown(null)}
                    className="flex items-start gap-3 p-2.5 rounded-xl hover:bg-[var(--primary-blue-light)] transition-colors group cursor-pointer"
                  >
                    <div className="w-8 h-8 rounded-lg bg-[var(--primary-blue-light)] text-[var(--primary-blue)] flex items-center justify-center flex-shrink-0 mt-0.5 group-hover:bg-[var(--primary-blue)] group-hover:text-white transition-colors">
                      <Network className="w-4 h-4" />
                    </div>
                    <div>
                      <span className="text-[13.5px] font-bold text-[var(--text-main)] group-hover:text-[var(--primary-blue)] transition-colors block">
                        Multi-Modal Journey Planner
                      </span>
                      <p className="text-[11.5px] text-[var(--text-secondary)] leading-tight mt-0.5">
                        Combine Bus, Train &amp; Flight segments.
                      </p>
                    </div>
                  </Link>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* 4. Support */}
          <Link
            href="/contact"
            className={`relative h-full flex items-center px-2.5 transition-colors duration-150 ${
              pathname === '/contact'
                ? 'text-[var(--primary-blue)] font-semibold'
                : 'hover:text-[var(--primary-blue)]'
            }`}
          >
            <span>Support</span>
            {pathname === '/contact' && (
              <span className="absolute bottom-0 left-2 right-2 h-[2px] bg-[var(--primary-blue)] rounded-full" />
            )}
          </Link>
        </nav>

        {/* Right Actions: Loyalty Points Pill, Language/Currency, Notifications, User Profile */}
        <div className="flex items-center gap-1 sm:gap-3">

          {/* Loyalty Points Pill */}
          <Link
            href="/bookings"
            className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[var(--primary-blue-light)] text-[var(--primary-blue)] text-xs font-bold hover:bg-blue-100 transition-colors"
            title="TravelGo Loyalty Balance"
          >
            <Award className="w-3.5 h-3.5" />
            <span>1,250 pts</span>
          </Link>

          {/* Language / Currency Selector */}
          <div className="relative">
            <button
              onClick={() => toggleDropdown('lang')}
              aria-label={`Language and currency: ${selectedLang} | ${currency}`}
              className={`flex items-center gap-1 text-[12.5px] font-semibold p-2 sm:px-2 sm:py-1.5 rounded-full sm:rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
                openDropdown === 'lang'
                  ? 'bg-[var(--primary-blue-light)] text-[var(--primary-blue)]'
                  : 'text-[var(--text-main)] hover:text-[var(--primary-blue)] hover:bg-[#F8FAFC]'
              }`}
            >
              <Globe className="w-4 h-4 sm:w-3.5 sm:h-3.5 text-[var(--text-main)] sm:text-[var(--text-secondary)] flex-shrink-0" />
              <span className="hidden sm:inline whitespace-nowrap">
                {selectedLang} | {currency}
              </span>
              <ChevronDown
                className={`hidden sm:inline w-3 h-3 transition-transform duration-200 ${
                  openDropdown === 'lang' ? 'rotate-180 text-[var(--primary-blue)]' : 'text-[var(--text-secondary)]'
                }`}
              />
            </button>

            <AnimatePresence>
              {openDropdown === 'lang' && (
                <motion.div
                  initial={{ opacity: 0, y: 6, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 6, scale: 0.98 }}
                  transition={{ duration: 0.15 }}
                  className="absolute right-0 mt-1 w-44 bg-[var(--surface)] rounded-xl shadow-[0_12px_32px_rgba(15,23,42,0.12)] border border-[var(--border-subtle)] py-1.5 z-50"
                >
                  {langCurrencyOptions.map((opt) => {
                    const isSelected = selectedLang === opt.lang && currency === opt.curr;
                    return (
                      <button
                        key={opt.label}
                        onClick={() => {
                          setSelectedLang(opt.lang);
                          setCurrency?.(opt.curr);
                          setOpenDropdown(null);
                        }}
                        className="w-full flex items-center justify-between px-3.5 py-2 text-xs font-medium text-[var(--text-main)] hover:bg-[var(--primary-blue-light)] hover:text-[var(--primary-blue)] cursor-pointer"
                      >
                        <span>{opt.label}</span>
                        {isSelected && <Check className="w-3.5 h-3.5 text-[var(--primary-blue)]" />}
                      </button>
                    );
                  })}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Notification Bell & Popover */}
          <div className="relative">
            <button
              onClick={() => toggleDropdown('notif')}
              className={`relative p-2 rounded-full transition-colors focus:outline-none cursor-pointer ${
                openDropdown === 'notif'
                  ? 'bg-[var(--primary-blue-light)] text-[var(--primary-blue)]'
                  : 'text-[var(--text-main)] hover:text-[var(--primary-blue)] hover:bg-[#F8FAFC]'
              }`}
              title="Notifications"
              aria-label="Notifications"
            >
              <Bell className="w-4.5 h-4.5" />
              {unreadCount > 0 && (
                <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-[var(--primary-blue)] ring-2 ring-white"></span>
              )}
            </button>

            <AnimatePresence>
              {openDropdown === 'notif' && (
                <motion.div
                  initial={{ opacity: 0, y: 6, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 6, scale: 0.98 }}
                  transition={{ duration: 0.15 }}
                  className="fixed left-3 right-3 top-[72px] sm:absolute sm:left-auto sm:right-0 sm:top-full sm:mt-1 sm:w-80 bg-[var(--surface)] rounded-2xl shadow-[0_16px_40px_rgba(15,23,42,0.12)] border border-[var(--border-subtle)] p-3 z-50"
                >
                  <div className="flex items-center justify-between pb-2.5 mb-2 border-b border-[var(--border-subtle)]">
                    <div className="flex items-center gap-1.5">
                      <span className="text-xs font-bold text-[var(--text-main)]">Notifications</span>
                      {unreadCount > 0 && (
                        <span className="text-[10px] font-bold bg-[var(--primary-blue-light)] text-[var(--primary-blue)] px-1.5 py-0.5 rounded-full">
                          {unreadCount} new
                        </span>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={markAllAsRead}
                      className="text-[11px] text-[var(--primary-blue)] font-semibold hover:underline cursor-pointer"
                    >
                      Mark all as read
                    </button>
                  </div>

                  <div className="space-y-1.5">
                    {notifications.map((n) => (
                      <Link
                        key={n.id}
                        href={n.href}
                        onClick={() => {
                          setNotifications((prev) =>
                            prev.map((item) => (item.id === n.id ? { ...item, unread: false } : item))
                          );
                          setOpenDropdown(null);
                        }}
                        className={`block p-2.5 rounded-xl transition-colors ${
                          n.unread
                            ? 'bg-[var(--primary-blue-light)]/70 hover:bg-[var(--primary-blue-light)]'
                            : 'hover:bg-[#F8FAFC]'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[10px] font-bold uppercase tracking-wider text-[var(--primary-blue)]">
                            {n.category}
                          </span>
                          <div className="flex items-center gap-1.5">
                            <span className="text-[10px] text-[var(--text-secondary)]">{n.time}</span>
                            {n.unread && <span className="w-2 h-2 rounded-full bg-[var(--primary-blue)]"></span>}
                          </div>
                        </div>
                        <p className="text-xs font-bold text-[var(--text-main)] mt-0.5">{n.title}</p>
                        <p className="text-[11px] text-[var(--text-secondary)] mt-0.5 line-clamp-1">{n.desc}</p>
                      </Link>
                    ))}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* User Auth / Profile */}
          {user?.isLoggedIn ? (
            <div className="relative">
              <button
                onClick={() => toggleDropdown('user')}
                className="flex items-center gap-2 pl-1 pr-2 py-1 rounded-full hover:bg-[#F8FAFC] transition-colors focus:outline-none cursor-pointer"
              >
                <div className="w-8 h-8 rounded-full bg-[var(--primary-blue-light)] border border-blue-200 flex items-center justify-center text-[var(--primary-blue)] font-bold text-xs shadow-xs">
                  <User className="w-4 h-4 text-[var(--primary-blue)]" />
                </div>
                <span className="hidden sm:inline-block text-[13.5px] font-semibold text-[var(--text-main)]">
                  Hi, {user.name?.split(' ')[0] || 'Traveler'}
                </span>
                <ChevronDown
                  className={`w-3.5 h-3.5 transition-transform duration-200 ${
                    openDropdown === 'user' ? 'rotate-180 text-[var(--primary-blue)]' : 'text-[var(--text-secondary)]'
                  }`}
                />
              </button>

              <AnimatePresence>
                {openDropdown === 'user' && (
                  <motion.div
                    initial={{ opacity: 0, y: 6, scale: 0.98 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 6, scale: 0.98 }}
                    transition={{ duration: 0.15 }}
                    className="absolute right-0 mt-1 w-52 bg-[var(--surface)] rounded-xl shadow-[0_12px_32px_rgba(15,23,42,0.12)] border border-[var(--border-subtle)] py-2 z-50"
                  >
                    <div className="px-4 py-2 border-b border-[var(--border-subtle)]">
                      <p className="text-xs font-bold text-[var(--text-main)] truncate">{user.name}</p>
                      <p className="text-[11px] text-[var(--text-secondary)] truncate">{user.email}</p>
                    </div>
                    <Link href="/bookings" onClick={() => setOpenDropdown(null)} className="flex items-center gap-2 px-4 py-2 text-xs font-medium text-[var(--text-main)] hover:bg-[var(--primary-blue-light)] hover:text-[var(--primary-blue)] transition-colors">
                      <FileText className="w-3.5 h-3.5 text-[var(--text-secondary)]" />
                      <span>My Bookings</span>
                    </Link>
                    <Link href="/track-journey" onClick={() => setOpenDropdown(null)} className="flex items-center gap-2 px-4 py-2 text-xs font-medium text-[var(--text-main)] hover:bg-[var(--primary-blue-light)] hover:text-[var(--primary-blue)] transition-colors">
                      <Radar className="w-3.5 h-3.5 text-[var(--primary-blue)]" />
                      <span>Live Tracking</span>
                    </Link>
                    <div className="border-t border-[var(--border-subtle)] my-1"></div>
                    <button
                      onClick={() => {
                        logoutUser?.();
                        setOpenDropdown(null);
                      }}
                      className="w-full flex items-center gap-2 px-4 py-2 text-xs font-medium text-rose-600 hover:bg-rose-50 text-left cursor-pointer"
                    >
                      <LogOut className="w-3.5 h-3.5" />
                      <span>Sign Out</span>
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          ) : (
            <div className="relative">
              <button
                type="button"
                onClick={() => toggleDropdown('user')}
                aria-label="Account menu"
                aria-expanded={openDropdown === 'user'}
                className="flex items-center gap-1.5 p-1 pr-2 rounded-full hover:bg-[#F8FAFC] transition-colors focus:outline-none cursor-pointer"
              >
                <div className="w-8 h-8 rounded-full bg-[var(--primary-blue-light)] border border-blue-200 flex items-center justify-center text-[var(--primary-blue)] shadow-xs">
                  <User className="w-4 h-4 text-[var(--primary-blue)]" />
                </div>
                <ChevronDown
                  className={`w-3.5 h-3.5 transition-transform duration-200 ${
                    openDropdown === 'user' ? 'rotate-180 text-[var(--primary-blue)]' : 'text-[var(--text-secondary)]'
                  }`}
                />
              </button>

              <AnimatePresence>
                {openDropdown === 'user' && (
                  <motion.div
                    initial={{ opacity: 0, y: 6, scale: 0.98 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 6, scale: 0.98 }}
                    transition={{ duration: 0.15 }}
                    className="absolute right-0 mt-1 w-48 bg-[var(--surface)] rounded-xl shadow-[0_12px_32px_rgba(15,23,42,0.12)] border border-[var(--border-subtle)] py-1.5 z-50"
                  >
                    <Link
                      href="/login"
                      onClick={() => setOpenDropdown(null)}
                      className="flex items-center gap-2.5 px-4 py-2 text-xs font-semibold text-[var(--text-main)] hover:bg-[var(--primary-blue-light)] hover:text-[var(--primary-blue)] transition-colors"
                    >
                      <LogIn className="w-3.5 h-3.5 text-[var(--primary-blue)]" />
                      <span>Login</span>
                    </Link>
                    <Link
                      href="/login?tab=signup"
                      onClick={() => setOpenDropdown(null)}
                      className="flex items-center gap-2.5 px-4 py-2 text-xs font-semibold text-[var(--text-main)] hover:bg-[var(--primary-blue-light)] hover:text-[var(--primary-blue)] transition-colors"
                    >
                      <UserPlus className="w-3.5 h-3.5 text-[var(--primary-blue)]" />
                      <span>Sign Up</span>
                    </Link>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          )}

          {/* Mobile / Tablet Menu Button */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="lg:hidden p-2 text-[var(--text-main)] hover:text-[var(--primary-blue)] focus:outline-none"
            aria-label="Toggle menu"
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Mobile / Tablet Right-Side Slide-Over Drawer */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <div className="lg:hidden fixed inset-0 z-50">
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              onClick={() => setMobileMenuOpen(false)}
              className="fixed inset-0 bg-slate-900/40 backdrop-blur-[2px]"
            />

            {/* Right Slide-Over Panel */}
            <motion.aside
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', stiffness: 360, damping: 34 }}
              className="fixed top-0 right-0 bottom-0 w-[82vw] max-w-[320px] bg-[var(--surface)] shadow-2xl border-l border-[var(--border-subtle)] flex flex-col z-10"
            >
              {/* Drawer Header */}
              <div className="h-[68px] px-4 flex items-center justify-between border-b border-[var(--border-subtle)] flex-shrink-0">
                <Link
                  href="/"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center gap-2"
                >
                  <BrandLogo size={28} />
                  <span className="text-[18px] font-black tracking-tight text-[var(--text-main)]">
                    Travel<span className="text-[var(--primary-blue)]">Go</span>
                  </span>
                </Link>

                <button
                  onClick={() => setMobileMenuOpen(false)}
                  className="p-2 rounded-lg text-[var(--text-secondary)] hover:text-[var(--text-main)] hover:bg-[#F8FAFC] cursor-pointer"
                  aria-label="Close menu"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Drawer Body */}
              <div className="flex-1 overflow-y-auto px-4 py-4 space-y-2">
                {/* Book Tickets Accordion */}
                <div>
                  <button
                    onClick={() => setMobileExpanded((p) => ({ ...p, tickets: !p.tickets }))}
                    className="w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-sm font-semibold text-[var(--text-main)] hover:bg-[var(--primary-blue-light)] cursor-pointer"
                  >
                    <div className="flex items-center gap-2.5">
                      <Bus className="w-4 h-4 text-[var(--primary-blue)]" />
                      <span>Book Tickets</span>
                    </div>
                    <ChevronDown className={`w-4 h-4 transition-transform ${mobileExpanded.tickets ? 'rotate-180 text-[var(--primary-blue)]' : 'text-gray-400'}`} />
                  </button>
                  {mobileExpanded.tickets && (
                    <div className="pl-8 pr-3 py-1 space-y-1 bg-[#F8FAFC] rounded-lg mt-1">
                      <button onClick={() => handleModeNavigate('flight')} className="block w-full text-left py-1.5 text-xs font-medium text-[var(--text-main)] hover:text-[var(--primary-blue)] cursor-pointer">Flights</button>
                      <button onClick={() => handleModeNavigate('train')} className="block w-full text-left py-1.5 text-xs font-medium text-[var(--text-main)] hover:text-[var(--primary-blue)] cursor-pointer">Trains</button>
                      <button onClick={() => handleModeNavigate('bus')} className="block w-full text-left py-1.5 text-xs font-medium text-[var(--text-main)] hover:text-[var(--primary-blue)] cursor-pointer">Buses</button>
                      <Link href="/hotels" onClick={() => setMobileMenuOpen(false)} className="block py-1.5 text-xs font-medium text-[var(--text-main)] hover:text-[var(--primary-blue)]">Hotels &amp; Stays</Link>
                    </div>
                  )}
                </div>

                {/* My Trips Accordion */}
                <div>
                  <button
                    onClick={() => setMobileExpanded((p) => ({ ...p, trips: !p.trips }))}
                    className="w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-sm font-semibold text-[var(--text-main)] hover:bg-[var(--primary-blue-light)] cursor-pointer"
                  >
                    <div className="flex items-center gap-2.5">
                      <Compass className="w-4 h-4 text-[var(--primary-blue)]" />
                      <span>My Trips</span>
                    </div>
                    <ChevronDown className={`w-4 h-4 transition-transform ${mobileExpanded.trips ? 'rotate-180 text-[var(--primary-blue)]' : 'text-gray-400'}`} />
                  </button>
                  {mobileExpanded.trips && (
                    <div className="pl-8 pr-3 py-1 space-y-1 bg-[#F8FAFC] rounded-lg mt-1">
                      <Link href="/bookings?tab=upcoming" onClick={() => setMobileMenuOpen(false)} className="block py-1.5 text-xs font-medium text-[var(--text-main)] hover:text-[var(--primary-blue)]">Upcoming Trips (AI-805)</Link>
                      <Link href="/bookings?tab=completed" onClick={() => setMobileMenuOpen(false)} className="block py-1.5 text-xs font-medium text-[var(--text-main)] hover:text-[var(--primary-blue)]">Completed Trips</Link>
                      <Link href="/bookings?tab=cancelled" onClick={() => setMobileMenuOpen(false)} className="block py-1.5 text-xs font-medium text-[var(--text-main)] hover:text-[var(--primary-blue)]">Cancelled Trips</Link>
                    </div>
                  )}
                </div>

                {/* Offers */}
                <Link
                  href="/offers"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-sm font-semibold text-[var(--text-main)] hover:bg-[var(--primary-blue-light)] hover:text-[var(--primary-blue)]"
                >
                  <Tag className="w-4 h-4 text-[var(--primary-blue)]" />
                  <span>Offers</span>
                </Link>

                {/* Travel Tools Accordion */}
                <div>
                  <button
                    onClick={() => setMobileExpanded((p) => ({ ...p, tools: !p.tools }))}
                    className="w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-sm font-semibold text-[var(--text-main)] hover:bg-[var(--primary-blue-light)] cursor-pointer"
                  >
                    <div className="flex items-center gap-2.5">
                      <SlidersHorizontal className="w-4 h-4 text-[var(--primary-blue)]" />
                      <span>Travel Tools</span>
                    </div>
                    <ChevronDown className={`w-4 h-4 transition-transform ${mobileExpanded.tools ? 'rotate-180 text-[var(--primary-blue)]' : 'text-gray-400'}`} />
                  </button>
                  {mobileExpanded.tools && (
                    <div className="pl-8 pr-3 py-1 space-y-1 bg-[#F8FAFC] rounded-lg mt-1">
                      <Link href="/track-journey" onClick={() => setMobileMenuOpen(false)} className="block py-1.5 text-xs font-medium text-[var(--text-main)] hover:text-[var(--primary-blue)]">Journey Tracker</Link>
                      <Link href="/offers" onClick={() => setMobileMenuOpen(false)} className="block py-1.5 text-xs font-medium text-[var(--text-main)] hover:text-[var(--primary-blue)]">Price Insights</Link>
                      <Link href="/ai-planner" onClick={() => setMobileMenuOpen(false)} className="block py-1.5 text-xs font-medium text-[var(--text-main)] hover:text-[var(--primary-blue)]">Multi-Modal Journey Planner</Link>
                    </div>
                  )}
                </div>

                {/* Support */}
                <Link
                  href="/contact"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-sm font-semibold text-[var(--text-main)] hover:bg-[var(--primary-blue-light)] hover:text-[var(--primary-blue)]"
                >
                  <LifeBuoy className="w-4 h-4 text-[var(--primary-blue)]" />
                  <span>Support</span>
                </Link>
              </div>
            </motion.aside>
          </div>
        )}
      </AnimatePresence>
    </header>
  );
}
