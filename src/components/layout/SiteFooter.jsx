/**
 * Shared footer (Footer) for Sea Breeze Resort.
 * Extracted from App.jsx so layout edits stay isolated and clean for GitHub teams.
 */

import React from 'react';
import { Mail, MapPin, Phone, ShieldCheck, Waves } from 'lucide-react';
import { KhmerPkaChanBackdrop } from '../common/UIPrimitives';

export function SiteFooter({ isDark, onNavigate, onOpenManagementAuth }) {
  return (
    <footer
      className={`relative overflow-hidden border-t ${
        isDark ? 'bg-[#081014] border-white/10 text-slate-300' : 'bg-[#102A34] border-[#19404F] text-slate-200'
      }`}
    >
      <KhmerPkaChanBackdrop tone="gold" />
      <div className="relative z-10 max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-14 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10">
        {/* Brand summary */}
        <div className="lg:col-span-4 space-y-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-[#C89B4B] text-[#091217] flex items-center justify-center">
              <Waves className="w-5 h-5" />
            </div>
            <div>
              <div className="font-luxury text-2xl font-semibold text-white leading-none">
                Sea Breeze Resort
              </div>
              <div className="text-[10px] font-bold uppercase tracking-[0.22em] text-[#E5C17B] mt-1">
                Coastal Sanctuary
              </div>
            </div>
          </div>
          <p className="text-xs leading-relaxed text-slate-300 max-w-sm">
            An architectural limestone &amp; teak coastal sanctuary along Kep Bay, Cambodia. Private plunge pools, farm-to-coast dining, and tranquil Gulf horizons.
          </p>
        </div>

        {/* Navigation links */}
        <div className="lg:col-span-3 space-y-3">
          <div className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#E5C17B]">
            Explore
          </div>
          <div className="flex flex-col gap-2 text-xs">
            {[
              { id: 'home', label: 'Home' },
              { id: 'suites', label: 'Suites & Villas' },
              { id: 'experiences', label: 'Dining & Experiences' },
              { id: 'about', label: 'Our Story' },
              { id: 'contact', label: 'Location & Contact' },
            ].map((link) => (
              <button
                key={link.id}
                type="button"
                onClick={() => onNavigate(link.id)}
                className="text-left hover:text-[#F1D399] transition-colors cursor-pointer w-fit"
              >
                {link.label}
              </button>
            ))}
          </div>
        </div>

        {/* Direct contact */}
        <div className="lg:col-span-3 space-y-3">
          <div className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#E5C17B]">
            Direct Contact
          </div>
          <div className="space-y-2.5 text-xs">
            <div className="flex items-start gap-2.5">
              <MapPin className="w-4 h-4 text-[#E5C17B] shrink-0 mt-0.5" />
              <span>Krabey Coastal Road, Kep Bay, Cambodia</span>
            </div>
            <div className="flex items-center gap-2.5">
              <Phone className="w-4 h-4 text-[#E5C17B] shrink-0" />
              <span>+855 36 882 900</span>
            </div>
            <div className="flex items-center gap-2.5">
              <Mail className="w-4 h-4 text-[#E5C17B] shrink-0" />
              <span>concierge@seabreezeresort.com</span>
            </div>
          </div>
        </div>

        {/* Staff & Management Portal */}
        <div className="lg:col-span-2 space-y-3">
          <div className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#E5C17B]">
            Management Access
          </div>
          <p className="text-xs text-slate-300 leading-relaxed">
            Authorized Owner &amp; Front Desk personnel can sign in with 2-step verification.
          </p>
          <button
            type="button"
            onClick={onOpenManagementAuth}
            className="h-10 px-4 rounded-xl bg-[#C89B4B] hover:bg-[#d6aa5b] text-[#091217] text-xs font-bold inline-flex items-center gap-2 cursor-pointer transition-colors"
          >
            <ShieldCheck className="w-4 h-4" />
            <span>Staff Portal</span>
          </button>
        </div>
      </div>

      <div className="relative z-10 border-t border-white/10">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-5 flex flex-wrap items-center justify-between gap-3 text-[11px] text-slate-400">
          <span>© 2026 Sea Breeze Resort · Kep Bay, Cambodia. All rights reserved.</span>
          <div className="flex items-center gap-4">
            <button type="button" onClick={() => onNavigate('about')} className="hover:text-white cursor-pointer">
              Privacy Policy
            </button>
            <button type="button" onClick={() => onNavigate('contact')} className="hover:text-white cursor-pointer">
              Terms of Stay
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
