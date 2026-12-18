/**
 * Shared top navigation bar (Header) for Sea Breeze Resort.
 * Extracted from App.jsx so Guest, Front Desk, and Owner portals share
 * one consistent header without merge conflicts during GitHub collaboration.
 */

import React from 'react';
import {
  ChevronDown,
  Heart,
  LayoutDashboard,
  Lock,
  LogOut,
  Menu,
  Scale,
  Shield,
  ShieldCheck,
  User,
  Waves,
  X,
} from 'lucide-react';
import { LanguageAndThemeBar } from '../common/LanguageAndThemeBar';
import { NotificationBellMenu } from '../common/NotificationBellMenu';
import { Tooltip } from '../common/UIPrimitives';

export function SiteHeader({
  isDark,
  isScrolled,
  page,
  portalMode,
  currentUser,
  navItems,
  navContainerRef,
  navBtnRefs,
  pillStyle,
  lang,
  setLang,
  setIsDark,
  currency,
  setCurrency,
  favs,
  compareIds,
  notifications,
  profileOpen,
  setProfileOpen,
  profileRef,
  mobileMenu,
  setMobileMenu,
  onNavigate,
  onOpenAuth,
  onLogout,
  onLockScreen,
  onOpenCompare,
  onMarkAllRead,
  onNotificationClick,
  onSwitchPortal,
}) {
  return (
    <header
      className={`sticky top-0 z-40 transition-all duration-300 ${
        isScrolled
          ? isDark
            ? 'bg-[#091217]/90 backdrop-blur-xl border-b border-white/10 shadow-lg'
            : 'bg-[#FAF8F5]/90 backdrop-blur-xl border-b border-[#E5DFD5] shadow-sm'
          : 'bg-transparent'
      }`}
    >
      <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between gap-3">
        {/* Brand mark */}
        <button
          type="button"
          onClick={() => onNavigate('home')}
          className="flex items-center gap-3 text-left cursor-pointer shrink-0 group"
        >
          <div className="w-10 h-10 rounded-2xl bg-[#102A34] dark:bg-[#C89B4B] text-[#F1D399] dark:text-[#091217] flex items-center justify-center shadow-md group-hover:scale-105 transition-transform">
            <Waves className="w-5 h-5" />
          </div>
          <div>
            <div className="font-luxury text-xl font-semibold leading-none tracking-tight">
              Sea Breeze
            </div>
            <div className="text-[10px] font-bold uppercase tracking-[0.22em] text-[#9a7836] dark:text-[#E5C17B] mt-1">
              Coastal Sanctuary
            </div>
          </div>
        </button>

        {/* Center navigation pills (Guest portal) */}
        {portalMode === 'guest' && (
          <nav
            ref={navContainerRef}
            aria-label="Primary Navigation"
            className={`hidden lg:flex relative items-center gap-1 p-1.5 rounded-full border ${
              isDark ? 'bg-[#111c21]/80 border-white/10' : 'bg-white/80 border-[#E5DFD5]'
            }`}
          >
            <span
              aria-hidden="true"
              style={{
                transform: `translateX(${pillStyle.left}px)`,
                width: `${pillStyle.width}px`,
                opacity: pillStyle.opacity,
              }}
              className="absolute top-1.5 bottom-1.5 rounded-full bg-[#102A34] dark:bg-[#C89B4B] transition-all duration-300 ease-out pointer-events-none"
            />
            {navItems.map((item) => {
              const active = page === item.id;
              return (
                <button
                  key={item.id}
                  ref={(el) => {
                    navBtnRefs.current[item.id] = el;
                  }}
                  type="button"
                  onClick={() => onNavigate(item.id)}
                  className={`relative z-10 px-4 py-1.5 rounded-full text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
                    active
                      ? 'text-white dark:text-[#091217]'
                      : isDark
                      ? 'text-slate-300 hover:text-white'
                      : 'text-[#2C363F] hover:text-[#102A34]'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>
        )}

        {/* Right utilities: currency, language, theme, notifications, Book Now, Sign In */}
        <div className="flex items-center gap-2 shrink-0">
          <div className="hidden xl:block">
            <LanguageAndThemeBar
              lang={lang}
              setLang={setLang}
              isDark={isDark}
              setIsDark={setIsDark}
              currency={currency}
              setCurrency={setCurrency}
            />
          </div>

          {compareIds.length > 0 && (
            <Tooltip label="Compare Selected Suites" position="bottom" align="right">
              <button
                type="button"
                onClick={onOpenCompare}
                className="relative h-9 px-3 rounded-full border border-[#C89B4B]/50 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Scale className="w-3.5 h-3.5 text-[#C89B4B]" />
                <span>{compareIds.length}</span>
              </button>
            </Tooltip>
          )}

          {currentUser?.role === 'guest' && (
            <Tooltip label="Saved Wishlist" position="bottom" align="right">
              <button
                type="button"
                onClick={() => onNavigate('account')}
                className="relative w-9 h-9 rounded-full border border-slate-500/20 flex items-center justify-center cursor-pointer"
              >
                <Heart className="w-4 h-4 text-rose-500 fill-rose-500" />
                {favs.length > 0 && (
                  <span className=" -top-1 -right-1 absolute w-4 h-4 rounded-full bg-[#C89B4B] text-[#091217] text-[10px] font-bold flex items-center justify-center">
                    {favs.length}
                  </span>
                )}
              </button>
            </Tooltip>
          )}

          <NotificationBellMenu
            isDark={isDark}
            notifications={notifications}
            onMarkAllRead={onMarkAllRead}
            onSelectNotification={onNotificationClick}
          />

          {/* Quick Book Now button -> navigates to Suites */}
          <button
            type="button"
            onClick={() => onNavigate('suites')}
            className="hidden sm:inline-flex items-center gap-1.5 h-9 px-4 rounded-full bg-[#102A34] hover:bg-[#19404F] dark:bg-white/10 dark:hover:bg-white/20 text-white text-xs font-bold cursor-pointer transition-colors whitespace-nowrap"
          >
            Book Now
          </button>

          {currentUser ? (
            <div ref={profileRef} className="relative">
              <button
                type="button"
                onClick={() => setProfileOpen((o) => !o)}
                className="h-9 px-3.5 rounded-full bg-[#C89B4B] text-[#091217] text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <User className="w-3.5 h-3.5" />
                <span className="max-w-[110px] truncate">{currentUser.name}</span>
                <ChevronDown className="w-3.5 h-3.5" />
              </button>

              {profileOpen && (
                <div
                  className={`absolute right-0 mt-2 w-60 rounded-2xl border p-2 shadow-2xl z-50 ${
                    isDark ? 'bg-[#111c21] border-white/15 text-white' : 'bg-white border-stone-200 text-[#182026]'
                  }`}
                >
                  <div className="px-3 py-2 border-b border-slate-500/15">
                    <div className="text-xs font-bold truncate">{currentUser.name}</div>
                    <div className="text-[11px] opacity-65 truncate">{currentUser.email}</div>
                  </div>
                  {currentUser.role === 'guest' && (
                    <button
                      type="button"
                      onClick={() => {
                        setProfileOpen(false);
                        onNavigate('account');
                      }}
                      className="w-full px-3 py-2 rounded-xl text-left text-xs font-semibold hover:bg-slate-500/10 flex items-center gap-2 cursor-pointer"
                    >
                      <User className="w-3.5 h-3.5" /> My Account &amp; Vouchers
                    </button>
                  )}
                  {currentUser.role === 'admin' && (
                    <button
                      type="button"
                      onClick={() => {
                        setProfileOpen(false);
                        onSwitchPortal('admin');
                      }}
                      className="w-full px-3 py-2 rounded-xl text-left text-xs font-semibold hover:bg-slate-500/10 flex items-center gap-2 cursor-pointer"
                    >
                      <Shield className="w-3.5 h-3.5" /> Front Desk Portal
                    </button>
                  )}
                  {currentUser.role === 'owner' && (
                    <button
                      type="button"
                      onClick={() => {
                        setProfileOpen(false);
                        onSwitchPortal('owner');
                      }}
                      className="w-full px-3 py-2 rounded-xl text-left text-xs font-semibold hover:bg-slate-500/10 flex items-center gap-2 cursor-pointer"
                    >
                      <LayoutDashboard className="w-3.5 h-3.5" /> Owner Dashboard
                    </button>
                  )}
                  {currentUser.role !== 'guest' && (
                    <button
                      type="button"
                      onClick={() => {
                        setProfileOpen(false);
                        onLockScreen();
                      }}
                      className="w-full px-3 py-2 rounded-xl text-left text-xs font-semibold hover:bg-slate-500/10 flex items-center gap-2 cursor-pointer"
                    >
                      <Lock className="w-3.5 h-3.5" /> Lock Screen
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      setProfileOpen(false);
                      onLogout();
                    }}
                    className="w-full px-3 py-2 rounded-xl text-left text-xs font-semibold text-rose-500 hover:bg-rose-500/10 flex items-center gap-2 cursor-pointer"
                  >
                    <LogOut className="w-3.5 h-3.5" /> Sign Out
                  </button>
                </div>
              )}
            </div>
          ) : (
            <button
              type="button"
              onClick={onOpenAuth}
              className="h-9 px-4 rounded-full bg-[#C89B4B] hover:bg-[#d6aa5b] text-[#091217] text-xs font-bold cursor-pointer transition-colors whitespace-nowrap"
            >
              Sign In
            </button>
          )}

          <button
            type="button"
            aria-label="Toggle Menu"
            onClick={() => setMobileMenu((m) => !m)}
            className="lg:hidden w-9 h-9 rounded-full border border-slate-500/20 flex items-center justify-center cursor-pointer"
          >
            {mobileMenu ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Mobile drawer */}
      {mobileMenu && (
        <div
          className={`lg:hidden border-t px-4 py-4 space-y-2 ${
            isDark ? 'bg-[#091217] border-white/10' : 'bg-[#FAF8F5] border-[#E5DFD5]'
          }`}
        >
          {navItems.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                onNavigate(item.id);
                setMobileMenu(false);
              }}
              className={`w-full text-left px-4 py-2.5 rounded-xl text-sm font-semibold cursor-pointer ${
                page === item.id ? 'bg-[#C89B4B] text-[#091217]' : 'hover:bg-slate-500/10'
              }`}
            >
              {item.label}
            </button>
          ))}
          <div className="pt-2">
            <LanguageAndThemeBar
              lang={lang}
              setLang={setLang}
              isDark={isDark}
              setIsDark={setIsDark}
              currency={currency}
              setCurrency={setCurrency}
            />
          </div>
          {currentUser?.role !== 'guest' && currentUser && (
            <div className="pt-2 flex items-center gap-2 text-xs opacity-75">
              <ShieldCheck className="w-4 h-4 text-[#C89B4B]" />
              <span>Role: {currentUser.role.toUpperCase()}</span>
            </div>
          )}
        </div>
      )}
    </header>
  );
}
