'use client';

import React from 'react';
import { motion } from 'framer-motion';

export default function BrandLogo({ size = 32, className = '' }) {
  return (
    <div 
      className={`relative inline-flex items-center justify-center flex-shrink-0 ${className}`}
      style={{ width: size, height: size }}
    >
      <svg 
        viewBox="0 0 128 128" 
        width="100%" 
        height="100%"
        className="w-full h-full drop-shadow-sm"
      >
        <defs>
          <linearGradient id="logoBgGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#3B82F6" />
            <stop offset="50%" stopColor="#2563EB" />
            <stop offset="100%" stopColor="#1D4ED8" />
          </linearGradient>

          <linearGradient id="logoWingTop" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="100%" stopColor="#EFF6FF" />
          </linearGradient>

          <linearGradient id="logoWingShade" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#DBEAFE" />
            <stop offset="100%" stopColor="#BFDBFE" />
          </linearGradient>

          <linearGradient id="logoFoldCrease" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#BFDBFE" />
            <stop offset="100%" stopColor="#93C5FD" />
          </linearGradient>

          <filter id="logoShadow" x="-20%" y="-20%" width="140%" height="140%">
            <feDropShadow dx="0" dy="3" stdDeviation="4" floodColor="#1E3A8A" floodOpacity="0.3" />
          </filter>
        </defs>

        {/* Rounded Squircle Badge */}
        <rect width="128" height="128" rx="30" fill="url(#logoBgGrad)" />

        {/* Inner Specular Highlight */}
        <rect x="2" y="2" width="124" height="124" rx="28" fill="none" stroke="#FFFFFF" strokeWidth="2" strokeOpacity="0.25" />

        {/* Dynamic Origami Paper Plane */}
        <g transform="translate(64, 64) rotate(-8) translate(-64, -64)" filter="url(#logoShadow)">
          <path d="M 104 26 L 30 68 L 56 78 Z" fill="url(#logoWingTop)" />
          <path d="M 104 26 L 56 78 L 74 102 Z" fill="url(#logoWingShade)" />
          <path d="M 56 78 L 68 89 L 74 102 Z" fill="url(#logoFoldCrease)" />
          <path d="M 104 26 L 56 78" stroke="#BFDBFE" strokeWidth="1.2" strokeLinecap="round" />
        </g>
      </svg>
    </div>
  );
}
