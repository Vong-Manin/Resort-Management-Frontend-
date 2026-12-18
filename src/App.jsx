/**
 * Root application component for Sea Breeze Resort.
 * Manages top-level navigation, theme/language/currency preferences,
 * shared resort state (rooms, reservations, services, ops), authentication,
 * and switches between the Guest Website, Front Desk Portal, and Owner Dashboard.
 */

import React, { useState, useEffect, useRef } from 'react';
import {
  Check,
  CheckCircle2,
  ChevronDown,
  Clock,
  Heart,
  LayoutDashboard,
  Lock,
  LogOut,
  Mail,
  MapPin,
  Menu,
  MessageCircle,
  Phone,
  Scale,
  Shield,
  ShieldCheck,
  User,
  Waves,
  X,
} from 'lucide-react';
import { INITIAL_ROOMS } from './data/rooms';
import { INITIAL_SERVICES } from './data/services';
import {
  INITIAL_RESERVATIONS,
  INITIAL_SERVICE_BOOKINGS,
  INITIAL_REQUESTS,
  DEFAULT_STAFF,
  DEFAULT_INVENTORY,
  DEFAULT_EXPENSES,
  DEFAULT_LOGS,
} from './data/mockOperations';
import { TRANSLATIONS } from './data/translations';
import { formatMoney } from './utils/helpers';
import { KhmerPkaChanBackdrop, RevealOnScroll, Tooltip } from './components/common/UIPrimitives';
import { LanguageAndThemeBar } from './components/common/LanguageAndThemeBar';
import { NotificationBellMenu } from './components/common/NotificationBellMenu';
import { AuthSplitModal } from './components/modals/AuthSplitModal';
import { GuestHome } from './pages/guest/GuestHome';
import { GuestSuites } from './pages/guest/GuestSuites';
import { GuestRoomDetail } from './pages/guest/GuestRoomDetail';
import { GuestBookingFlow } from './pages/guest/GuestBookingFlow';
import { GuestExperiences } from './pages/guest/GuestExperiences';
import { GuestGallery } from './pages/guest/GuestGallery';
import { GuestAbout } from './pages/guest/GuestAbout';
import { GuestContact } from './pages/guest/GuestContact';
import { GuestAccount } from './pages/guest/GuestAccount';
import { OwnerSuite } from './pages/owner/OwnerSuite';
import { AdminDesk } from './pages/admin/AdminDesk';

export default function App() {
  // --- Global UI preferences & navigation state ---
  const [lang, setLang] = useState('EN');
  const [isDark, setIsDark] = useState(false);
  const [currency, setCurrency] = useState('USD');
  const [portalMode, setPortalMode] = useState('guest');
  const [page, setPage] = useState('home');
  const [selectedRoom, setSelectedRoom] = useState(null);
  const [selectedService, setSelectedService] = useState(null);
  const [bookingRoom, setBookingRoom] = useState(null);
  const [favs, setFavs] = useState(['RM-1']);
  const [compareIds, setCompareIds] = useState([]);
  const [compareOpen, setCompareOpen] = useState(false);
  const [conciergeOpen, setConciergeOpen] = useState(false);
  const [mobileMenu, setMobileMenu] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const profileRef = useRef(null);
  const [screenLocked, setScreenLocked] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [pendingAnchor, setPendingAnchor] = useState(null);
  const navContainerRef = useRef(null);
  const navBtnRefs = useRef({});
  const [pillStyle, setPillStyle] = useState({ left: 0, width: 0, opacity: 0 });

  // --- Authentication state ---
  const [currentUser, setCurrentUser] = useState(null);
  const [authOpen, setAuthOpen] = useState(false);
  const [authNotice, setAuthNotice] = useState('');
  const [pendingAction, setPendingAction] = useState(null);

  // --- Shared resort & operations data (replace with API calls later) ---
  const [rooms, setRooms] = useState(INITIAL_ROOMS);
  const [services, setServices] = useState(INITIAL_SERVICES);
  const [reservations, setReservations] = useState(INITIAL_RESERVATIONS);
  const [serviceBookings, setServiceBookings] = useState(INITIAL_SERVICE_BOOKINGS);
  const [requests, setRequests] = useState(INITIAL_REQUESTS);
  const [staff] = useState(DEFAULT_STAFF);
  const [inventory, setInventory] = useState(DEFAULT_INVENTORY);
  const [expenses, setExpenses] = useState(DEFAULT_EXPENSES);
  const [permissions, setPermissions] = useState({ schedules: true, inventory: true, payments: true, refunds: false, cancelBookings: true });
  const [logs, setLogs] = useState(DEFAULT_LOGS);
  const [notifications, setNotifications] = useState([
    { id: 'N-1', title: 'Welcome to Sea Breeze Resort', body: 'Sign in to reserve villas and receive express QR check-in vouchers.', time: 'Now', read: false, target: 'suites' },
  ]);
  const [toast, setToast] = useState('');

  const t = TRANSLATIONS[lang] || TRANSLATIONS.EN;

  useEffect(() => {
    document.documentElement.classList.toggle('dark', isDark);
  }, [isDark]);

  useEffect(() => {
    const onScroll = () => setIsScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Close profile dropdown on outside click or Escape key
  useEffect(() => {
    if (!profileOpen) return;
    const onOutside = (e) => {
      if (profileRef.current && !profileRef.current.contains(e.target)) {
        setProfileOpen(false);
      }
    };
    const onEsc = (e) => {
      if (e.key === 'Escape') setProfileOpen(false);
    };
    document.addEventListener('mousedown', onOutside);
    document.addEventListener('keydown', onEsc);
    return () => {
      document.removeEventListener('mousedown', onOutside);
      document.removeEventListener('keydown', onEsc);
    };
  }, [profileOpen]);

  const activeNavId = page === 'room-detail' ? 'suites' : page;

  useEffect(() => {
    const updatePill = () => {
      const container = navContainerRef.current;
      const activeBtn = navBtnRefs.current[activeNavId];
      if (!container || !activeBtn) {
        setPillStyle((prev) => ({ ...prev, opacity: 0 }));
        return;
      }
      const cRect = container.getBoundingClientRect();
      const bRect = activeBtn.getBoundingClientRect();
      setPillStyle({
        left: bRect.left - cRect.left,
        width: bRect.width,
        opacity: 1,
      });
    };
    const raf = requestAnimationFrame(updatePill);
    window.addEventListener('resize', updatePill);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', updatePill);
    };
  }, [activeNavId, lang, isScrolled, portalMode]);

  useEffect(() => {
    if (page !== 'home' || !pendingAnchor) return;
    const timer = setTimeout(() => {
      const target = document.getElementById(pendingAnchor);
      if (target) {
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
      setPendingAnchor(null);
    }, 90);
    return () => clearTimeout(timer);
  }, [page, pendingAnchor]);

  const jumpToHomeSection = (anchorId) => {
    setMobileMenu(false);
    if (page === 'home') {
      const target = document.getElementById(anchorId);
      if (target) {
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    } else {
      setPendingAnchor(anchorId);
      setPage('home');
    }
  };

  const homeQuickSections = [
    { id: 'home-story', label: 'Our Story & Highlights' },
    { id: 'home-vip', label: 'VIP Pool Villas' },
    { id: 'home-signature', label: 'Signature Suites' },
    { id: 'home-deluxe', label: 'Best Price Deluxe' },
    { id: 'home-dining', label: 'Coastal Dining & Drinks' },
    { id: 'home-activities', label: 'Spa & Coastal Activities' },
    { id: 'home-architecture', label: 'Coastal Architecture' },
    { id: 'home-reviews', label: 'Guest Impressions & Map' },
  ];

  // --- Toast notification & activity logging helpers ---
  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast((cur) => (cur === msg ? '' : cur)), 3200);
  };

  const logActivity = (actor, action, type = 'ops') => {
    setLogs((prev) => [{
      id: `LOG-${Date.now()}`,
      dateGroup: 'Today — Dec 17, 2026',
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      actor,
      role: actor.includes('Sovannarith') ? 'Owner' : actor.includes('Rathana') ? 'Front Desk' : 'Guest',
      action,
      device: 'Web · Sea Breeze Portal',
      type,
    }, ...prev]);
  };

  // --- Navigation & auth-gated booking handlers ---
  const navigate = (p) => { setPage(p); setMobileMenu(false); window.scrollTo({ top: 0, behavior: 'smooth' }); };

  const requestReserve = (rm) => {
    if (!currentUser) {
      setPendingAction({ type: 'room', room: rm });
      setAuthNotice('Please sign in or create a guest account before reserving a suite.');
      setAuthOpen(true);
      return;
    }
    setBookingRoom(rm);
    navigate('booking');
  };

  const handleLoginSuccess = (user) => {
    setCurrentUser(user);
    setAuthOpen(false);
    setAuthNotice('');
    logActivity(user.name, `Signed in (${user.role})`, 'security');
    if (user.role === 'owner') {
      setIsDark(true);
      setPortalMode('owner');
      showToast('Welcome back, Managing Owner.');
      return;
    }
    if (user.role === 'admin') {
      setIsDark(true);
      setPortalMode('admin');
      showToast('Welcome back, Front Desk Team.');
      return;
    }
    showToast(`Welcome to Sea Breeze, ${user.name}!`);
    if (pendingAction?.type === 'room') {
      setBookingRoom(pendingAction.room);
      setPendingAction(null);
      navigate('booking');
    } else if (pendingAction?.type === 'service') {
      setSelectedService(pendingAction.service);
      setPendingAction(null);
    }
  };

  const handleSignOut = () => {
    if (currentUser) logActivity(currentUser.name, 'Signed out', 'security');
    setCurrentUser(null);
    setPortalMode('guest');
    setScreenLocked(false);
    setPage('home');
    showToast('Signed out safely.');
  };

  const toggleFav = (id) => {
    setFavs((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const toggleCompare = (id) => {
    setCompareIds((prev) => {
      if (prev.includes(id)) return prev.filter((x) => x !== id);
      if (prev.length >= 3) {
        showToast('You can compare up to 3 suites at once.');
        return prev;
      }
      return [...prev, id];
    });
  };

  const handleOpenService = (srv) => {
    if (!currentUser) {
      setPendingAction({ type: 'service', service: srv });
      setAuthNotice('Please sign in to reserve a resort experience.');
      setAuthOpen(true);
      return;
    }
    setSelectedService(srv);
  };

  const handleBookingComplete = (newRes) => {
    setReservations((prev) => [newRes, ...prev]);
    setNotifications((prev) => [
      {
        id: `N-${Date.now()}`,
        title: `Booking Confirmed #${newRes.id}`,
        body: `${newRes.roomNumber} · ${newRes.roomName} (${newRes.checkIn} → ${newRes.checkOut}).`,
        time: 'Just now',
        read: false,
        target: 'account',
      },
      ...prev,
    ]);
    logActivity(newRes.guestName, `Created reservation #${newRes.id} (${newRes.roomNumber})`, 'ops');
    showToast(`Reservation #${newRes.id} confirmed!`);
  };

  const handleCancelReservation = (resId) => {
    setReservations((prev) => prev.map((r) => (r.id === resId ? { ...r, status: 'Cancelled' } : r)));
    setNotifications((prev) => [
      {
        id: `N-${Date.now()}`,
        title: `Reservation Cancelled #${resId}`,
        body: 'Your cancellation request has been processed.',
        time: 'Just now',
        read: false,
        target: 'account',
      },
      ...prev,
    ]);
    showToast(`Reservation #${resId} cancelled.`);
  };

  // --- Reusable screen lock overlay & toast banner ---
  const lockOverlay = screenLocked && (
    <div className="fixed inset-0 z-[100] bg-[#080e11]/95 backdrop-blur-xl flex items-center justify-center p-4 text-white">
      <div className="max-w-sm w-full p-7 rounded-3xl bg-[#111c21] border border-white/15 text-center space-y-5 shadow-2xl">
        <div className="w-14 h-14 rounded-2xl bg-[#C89B4B]/15 text-[#C89B4B] mx-auto flex items-center justify-center">
          <Lock className="w-7 h-7" />
        </div>
        <div>
          <h2 className="font-luxury text-3xl font-semibold">Screen Locked</h2>
          <p className="text-xs text-slate-400 mt-1">Signed in as {currentUser?.name || 'Staff'}. Unlock to resume your session.</p>
        </div>
        <div className="flex gap-2">
          <button onClick={handleSignOut} className="flex-1 h-11 rounded-xl border border-white/15 text-xs font-bold cursor-pointer">
            Sign Out
          </button>
          <button onClick={() => setScreenLocked(false)} className="flex-1 h-11 rounded-xl bg-[#C89B4B] text-[#091217] text-xs font-bold cursor-pointer">
            Unlock →
          </button>
        </div>
      </div>
    </div>
  );

  const toastBanner = toast && (
    <div className="fixed bottom-5 left-1/2 -translate-x-1/2 z-[90] px-5 py-3 rounded-2xl bg-[#102A34] text-white border border-[#C89B4B]/40 shadow-2xl text-xs font-semibold flex items-center gap-2">
      <CheckCircle2 className="w-4 h-4 text-[#E5C17B] shrink-0" />
      <span>{toast}</span>
    </div>
  );

  // --- Role-based portal routing (Owner & Front Desk) ---
  if (portalMode === 'owner' && currentUser?.role === 'owner') {
    return (
      <>
        
        <OwnerSuite
          rooms={rooms}
          setRooms={setRooms}
          reservations={reservations}
          setReservations={setReservations}
          services={services}
          setServices={setServices}
          staff={staff}
          inventory={inventory}
          setInventory={setInventory}
          expenses={expenses}
          setExpenses={setExpenses}
          permissions={permissions}
          setPermissions={setPermissions}
          logs={logs}
          lang={lang}
          setLang={setLang}
          isDark={isDark}
          setIsDark={setIsDark}
          currency={currency}
          setCurrency={setCurrency}
          onPreviewWebsite={() => {
            setPortalMode('guest');
            setPage('home');
          }}
          onLockScreen={() => setScreenLocked(true)}
          onSignOut={handleSignOut}
          onToast={showToast}
          logActivity={logActivity}
        />
        {lockOverlay}
        {toastBanner}
      </>
    );
  }

  if (portalMode === 'admin' && currentUser?.role === 'admin') {
    return (
      <>
        
        <AdminDesk
          rooms={rooms}
          setRooms={setRooms}
          reservations={reservations}
          setReservations={setReservations}
          serviceBookings={serviceBookings}
          setServiceBookings={setServiceBookings}
          requests={requests}
          setRequests={setRequests}
          staff={staff}
          inventory={inventory}
          setInventory={setInventory}
          permissions={permissions}
          lang={lang}
          setLang={setLang}
          isDark={isDark}
          setIsDark={setIsDark}
          currency={currency}
          setCurrency={setCurrency}
          onLockScreen={() => setScreenLocked(true)}
          onSignOut={handleSignOut}
          onToast={showToast}
          logActivity={logActivity}
        />
        {lockOverlay}
        {toastBanner}
      </>
    );
  }

  const navLinks = [
    { id: 'home', label: t.nav.home },
    { id: 'suites', label: t.nav.suites },
    { id: 'experiences', label: t.nav.experiences },
    { id: 'about', label: t.nav.about },
    { id: 'contact', label: t.nav.contact },
  ];

  const comparedRooms = rooms.filter((r) => compareIds.includes(r.id));

  return (
    <div className={`min-h-screen flex flex-col font-sans-resort overflow-x-clip-safe transition-colors duration-300 ${isDark ? 'bg-[#0b1215] text-slate-100' : 'bg-[#FAF8F5] text-[#182026]'}`}>
      

      {/* --- Sticky top navigation header --- */}
      <header
        className={`sticky top-0 z-40 overflow-visible transition-all duration-300 ${
          isScrolled
            ? 'h-16 bg-transparent border-b border-transparent shadow-none pointer-events-none'
            : isDark
            ? 'h-20 bg-[#0b1215] border-b border-white/10'
            : 'h-20 bg-[#FAF8F5] border-b border-[#E5DFD5]'
        }`}
      >
        <div className="max-w-[1380px] h-full mx-auto px-6 lg:px-10 flex items-center justify-between gap-4">
          <div
            className={`pointer-events-auto transition-all duration-300 ${
              isScrolled
                ? 'rounded-full px-3.5 py-1.5 bg-white/75 dark:bg-[#0b1215]/75 backdrop-blur-md border border-white/70 dark:border-white/15 shadow-[0_8px_30px_rgba(15,23,42,0.08)]'
                : ''
            }`}
          >
            <button
              type="button"
              onClick={() => navigate('home')}
              className="flex items-center gap-3 cursor-pointer text-left shrink-0 rounded-full focus:outline-none focus-visible:ring-2 focus-visible:ring-[#c9a96e]/60"
            >
              <div className={`${isScrolled ? 'w-9 h-9' : 'w-11 h-11'} rounded-full bg-[#102A34] flex items-center justify-center shadow-sm transition-all duration-300`}>
                <Waves className="w-5 h-5 text-[#E5C17B]" />
              </div>
              <div>
                <div className={`font-luxury ${isScrolled ? 'text-xl' : 'text-2xl'} font-semibold leading-none transition-all duration-300`}>{t.brand}</div>
                <div className="text-[10px] font-bold tracking-[0.22em] text-[#C89B4B] uppercase mt-0.5">{t.tagline}</div>
              </div>
            </button>
          </div>

          <nav
            ref={navContainerRef}
            className={`pointer-events-auto relative hidden lg:flex items-center gap-1 rounded-full px-2 py-1.5 backdrop-blur-md border overflow-visible transition-all duration-300 ${
              isScrolled
                ? 'bg-white/75 dark:bg-[#0b1215]/75 border-white/70 dark:border-white/15 shadow-[0_8px_30px_rgba(15,23,42,0.08)]'
                : isDark
                ? 'bg-[#132026]/90 border-white/15 shadow-sm'
                : 'bg-white/90 border-stone-200/80 shadow-sm'
            }`}
          >
            <div
              aria-hidden="true"
              className="absolute top-1.5 bottom-1.5 rounded-full bg-[#d4b475] shadow-sm pointer-events-none transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]"
              style={{
                left: `${pillStyle.left}px`,
                width: `${pillStyle.width}px`,
                opacity: pillStyle.opacity,
              }}
            />

            {navLinks.map((lk) => {
              const active = activeNavId === lk.id;
              const linkTextClass = active
                ? 'text-[#0b1215] font-bold'
                : isDark
                ? 'text-slate-200 hover:text-white'
                : 'text-[#182026] hover:text-[#102A34]';

              if (lk.id === 'home') {
                return (
                  <div key={lk.id} className="relative group/home">
                    <button
                      ref={(el) => { navBtnRefs.current[lk.id] = el; }}
                      type="button"
                      onClick={() => navigate('home')}
                      className={`relative z-10 px-4 py-2 rounded-full text-[14.5px] font-semibold inline-flex items-center gap-1 cursor-pointer transition-colors duration-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#c9a96e]/60 ${linkTextClass}`}
                    >
                      <span>{lk.label}</span>
                      {/* Show chevron only while the user is on the Home page */}
                      {active && (
                        <ChevronDown className="w-3.5 h-3.5 opacity-70 transition-transform duration-200 group-hover/home:rotate-180" />
                      )}
                      {!active && (
                        <span
                          aria-hidden="true"
                          className="absolute bottom-1 left-4 right-4 h-[2px] rounded-full bg-[#c9a96e] origin-center scale-x-0 group-hover/home:scale-x-100 transition-transform duration-300 ease-out"
                        />
                      )}
                    </button>

                    {/* Quick-jump menu appears on hover only when Home is active */}
                    {active && (
                      <div className="absolute left-0 top-full pt-2 w-64 opacity-0 invisible translate-y-1 group-hover/home:opacity-100 group-hover/home:visible group-hover/home:translate-y-0 transition-all duration-200 z-50">
                        <div
                          className={`rounded-2xl p-3 border shadow-2xl z-50 ${
                            isDark
                              ? 'bg-[#0f1c22] border-[#d4b475]/35 text-slate-100'
                              : 'bg-[#faf7f0] border-[#c9a96e]/35 text-[#182026]'
                          }`}
                        >
                          <div className="px-3.5 pb-2.5 mb-2 border-b border-[#c9a96e]/20 text-[10px] font-bold uppercase tracking-[0.2em] text-[#C89B4B]">
                            Quick Jump · Home
                          </div>
                          <div className="space-y-0.5">
                            {homeQuickSections.map((sec) => (
                              <button
                                key={sec.id}
                                type="button"
                                onClick={() => jumpToHomeSection(sec.id)}
                                className={`group/item w-full px-3.5 py-2.5 rounded-xl text-left text-xs font-semibold flex items-center gap-2.5 transition-all duration-200 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#c9a96e]/60 ${
                                  isDark
                                    ? 'text-slate-200 hover:bg-[#c9a96e]/15 hover:text-[#d4b475]'
                                    : 'text-[#182026] hover:bg-[#c9a96e]/12 hover:text-[#9a7836]'
                                }`}
                              >
                                <span
                                  aria-hidden="true"
                                  className="w-1.5 h-1.5 rounded-full bg-[#c9a96e] opacity-0 scale-75 group-hover/item:opacity-100 group-hover/item:scale-100 transition-all duration-200 shrink-0"
                                />
                                <span>{sec.label}</span>
                              </button>
                            ))}
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                );
              }
              return (
                <button
                  key={lk.id}
                  ref={(el) => { navBtnRefs.current[lk.id] = el; }}
                  type="button"
                  onClick={() => navigate(lk.id)}
                  className={`group/nav relative z-10 px-4 py-2 rounded-full text-[14.5px] font-semibold cursor-pointer transition-colors duration-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#c9a96e]/60 ${linkTextClass}`}
                >
                  <span>{lk.label}</span>
                  {/* Gold underline expands from center on hover */}
                  {!active && (
                    <span
                      aria-hidden="true"
                      className="absolute bottom-1 left-4 right-4 h-[2px] rounded-full bg-[#c9a96e] origin-center scale-x-0 group-hover/nav:scale-x-100 transition-transform duration-300 ease-out"
                    />
                  )}
                </button>
              );
            })}
          </nav>

          <div
            className={`pointer-events-auto flex items-center gap-2 sm:gap-2.5 transition-all duration-300 ${
              isScrolled
                ? 'rounded-full px-2.5 py-1.5 bg-white/75 dark:bg-[#0b1215]/75 backdrop-blur-md border border-white/70 dark:border-white/15 shadow-[0_8px_30px_rgba(15,23,42,0.08)]'
                : ''
            }`}
          >
            <div className="hidden sm:flex items-center gap-2">
              <LanguageAndThemeBar lang={lang} setLang={setLang} isDark={isDark} setIsDark={setIsDark} currency={currency} setCurrency={setCurrency} large={true} />
            </div>

            <NotificationBellMenu
              notifications={notifications}
              onMarkRead={() => setNotifications((p) => p.map((n) => ({ ...n, read: true })))}
              onClickItem={(n) => {
                setNotifications((p) => p.map((x) => (x.id === n.id ? { ...x, read: true } : x)));
                if (n.target) navigate(n.target);
              }}
              isDark={isDark}
              large={true}
            />

            {currentUser?.role === 'owner' && (
              <button
                type="button"
                onClick={() => {
                  setIsDark(true);
                  setPortalMode('owner');
                }}
                className="h-10 px-3.5 sm:px-4 rounded-full bg-[#C89B4B] hover:bg-[#d6aa5b] text-[#091217] text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#c9a96e]/60"
              >
                <LayoutDashboard className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Owner Console</span>
              </button>
            )}

            {currentUser ? (
              /* User profile dropdown (houses wishlist, stays, portal switch, and Sign Out) */
              <div ref={profileRef} className="relative">
                <button
                  type="button"
                  onClick={() => setProfileOpen((o) => !o)}
                  aria-expanded={profileOpen}
                  className={`h-10 pl-1.5 pr-3 rounded-full border text-xs font-bold inline-flex items-center gap-2 cursor-pointer transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#c9a96e]/60 ${
                    isDark
                      ? 'bg-[#111c21]/90 border-white/15 text-slate-100 hover:border-[#C89B4B]'
                      : 'bg-white/90 border-[#DCD5C9] text-[#102A34] hover:border-[#C89B4B]'
                  }`}
                >
                  <span className="w-7 h-7 rounded-full bg-[#102A34] dark:bg-[#C89B4B] text-[#F1D399] dark:text-[#091217] font-mono-code text-[11px] font-bold flex items-center justify-center uppercase">
                    {(currentUser.name || 'G').slice(0, 2)}
                  </span>
                  <span className="hidden sm:inline max-w-[100px] truncate">{currentUser.name}</span>
                  <ChevronDown className={`w-3.5 h-3.5 opacity-65 transition-transform duration-200 ${profileOpen ? 'rotate-180' : ''}`} />
                </button>

                {profileOpen && (
                  <div
                    className={`absolute right-0 top-full mt-2.5 w-64 rounded-2xl border shadow-2xl z-50 overflow-hidden ${
                      isDark
                        ? 'bg-[#0f1c22] border-[#d4b475]/30 text-slate-100'
                        : 'bg-[#faf7f0] border-[#c9a96e]/35 text-[#182026]'
                    }`}
                  >
                    <div className="px-4 py-3.5 border-b border-[#c9a96e]/20">
                      <div className="text-sm font-bold truncate">{currentUser.name}</div>
                      <div className="text-[11px] opacity-65 truncate">{currentUser.email}</div>
                      <span className="inline-block mt-2 px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-[#c9a96e]/20 text-[#9a7836] dark:text-[#d4b475]">
                        {currentUser.role === 'owner' ? 'Managing Owner' : currentUser.role === 'admin' ? 'Front Desk' : 'Guest Member'}
                      </span>
                    </div>

                    <div className="p-2 space-y-0.5 text-xs font-semibold">
                      <button
                        type="button"
                        onClick={() => { setProfileOpen(false); navigate('account'); }}
                        className={`w-full px-3 py-2.5 rounded-xl flex items-center gap-2.5 cursor-pointer transition-colors ${isDark ? 'hover:bg-white/10' : 'hover:bg-[#c9a96e]/12'}`}
                      >
                        <User className="w-4 h-4 text-[#C89B4B]" />
                        <span>{t.nav.myStays} &amp; QR Vouchers</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => { setProfileOpen(false); navigate('suites'); }}
                        className={`w-full px-3 py-2.5 rounded-xl flex items-center justify-between cursor-pointer transition-colors ${isDark ? 'hover:bg-white/10' : 'hover:bg-[#c9a96e]/12'}`}
                      >
                        <span className="flex items-center gap-2.5">
                          <Heart className="w-4 h-4 text-[#C89B4B]" />
                          <span>Saved Wishlist</span>
                        </span>
                        <span className="font-mono-code text-[11px] px-1.5 py-0.5 rounded-full bg-[#c9a96e]/15 text-[#C89B4B]">
                          {favs.length}
                        </span>
                      </button>

                      {currentUser.role === 'owner' && (
                        <button
                          type="button"
                          onClick={() => { setProfileOpen(false); setIsDark(true); setPortalMode('owner'); }}
                          className={`w-full px-3 py-2.5 rounded-xl flex items-center gap-2.5 cursor-pointer transition-colors ${isDark ? 'hover:bg-white/10' : 'hover:bg-[#c9a96e]/12'}`}
                        >
                          <LayoutDashboard className="w-4 h-4 text-[#C89B4B]" />
                          <span>Owner Console</span>
                        </button>
                      )}

                      {currentUser.role === 'admin' && (
                        <button
                          type="button"
                          onClick={() => { setProfileOpen(false); setIsDark(true); setPortalMode('admin'); }}
                          className={`w-full px-3 py-2.5 rounded-xl flex items-center gap-2.5 cursor-pointer transition-colors ${isDark ? 'hover:bg-white/10' : 'hover:bg-[#c9a96e]/12'}`}
                        >
                          <LayoutDashboard className="w-4 h-4 text-teal-400" />
                          <span>Front Desk Portal</span>
                        </button>
                      )}
                    </div>

                    <div className="p-2 border-t border-[#c9a96e]/20">
                      <button
                        type="button"
                        onClick={() => { setProfileOpen(false); handleSignOut(); }}
                        className={`w-full px-3 py-2.5 rounded-xl flex items-center gap-2.5 text-xs font-bold cursor-pointer transition-colors ${
                          isDark ? 'text-rose-400 hover:bg-rose-500/15' : 'text-rose-600 hover:bg-rose-50'
                        }`}
                      >
                        <LogOut className="w-4 h-4" />
                        <span>Sign Out</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setAuthNotice('');
                  setAuthOpen(true);
                }}
                className={`h-10 px-4 sm:px-5 rounded-full border text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#c9a96e]/60 ${
                  isDark ? 'bg-[#111c21]/90 border-white/15 text-white hover:border-[#C89B4B]' : 'bg-white/90 border-[#DCD5C9] text-[#102A34] hover:border-[#C89B4B]'
                }`}
              >
                <User className="w-3.5 h-3.5 text-[#C89B4B]" /> {t.nav.signIn}
              </button>
            )}

            <button
              type="button"
              onClick={() => setMobileMenu(!mobileMenu)}
              aria-label="Toggle Menu"
              className={`lg:hidden w-10 h-10 rounded-full border flex items-center justify-center cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#c9a96e]/60 ${isDark ? 'bg-[#111c21]/90 border-white/15' : 'bg-white/90 border-[#DCD5C9]'}`}
            >
              {mobileMenu ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {mobileMenu && (
          <div
            className={`pointer-events-auto lg:hidden border-b px-5 py-5 space-y-5 max-h-[calc(100vh-5rem)] overflow-y-auto backdrop-blur-xl shadow-2xl ${
              isDark ? 'bg-[#0b1215]/95 border-white/10' : 'bg-[#faf8f4]/95 border-stone-200/80'
            }`}
          >
            <div className="grid grid-cols-2 gap-2">
              {navLinks.map((lk) => {
                const active = page === lk.id;
                return (
                  <button
                    key={lk.id}
                    type="button"
                    onClick={() => navigate(lk.id)}
                    className={`px-3.5 py-2.5 rounded-xl text-left text-sm font-semibold border transition-colors cursor-pointer ${
                      active
                        ? isDark
                          ? 'bg-[#d4b475] text-[#0b1215] border-[#d4b475]'
                          : 'bg-[#102A34] text-white border-[#102A34]'
                        : isDark
                        ? 'bg-[#111c21] border-white/10 text-slate-200'
                        : 'bg-white border-stone-200/80 text-[#182026]'
                    }`}
                  >
                    {lk.label}
                  </button>
                );
              })}
            </div>

            <div className="pt-3 border-t border-slate-500/15 space-y-2.5">
              <div className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#C89B4B]">
                Quick Jump · Home Sections
              </div>
              <div className="flex flex-wrap gap-2">
                {homeQuickSections.map((sec) => (
                  <button
                    key={sec.id}
                    type="button"
                    onClick={() => jumpToHomeSection(sec.id)}
                    className={`px-3 py-1.5 rounded-full text-xs font-semibold border cursor-pointer transition-colors ${
                      isDark
                        ? 'bg-[#111c21] border-white/10 text-slate-200 hover:border-[#d4b475]'
                        : 'bg-white border-stone-200 text-[#182026] hover:border-[#c9a96e]'
                    }`}
                  >
                    {sec.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="sm:hidden pt-3 border-t border-slate-500/15 flex items-center justify-between">
              <LanguageAndThemeBar lang={lang} setLang={setLang} isDark={isDark} setIsDark={setIsDark} currency={currency} setCurrency={setCurrency} />
            </div>
          </div>
        )}
      </header>

      {/* --- Main guest page content --- */}
      <main className="flex-1">
        {page === 'home' && (
          <GuestHome
            t={t}
            isDark={isDark}
            currency={currency}
            rooms={rooms}
            services={services}
            onDetails={(r) => {
              setSelectedRoom(r);
              navigate('room-detail');
            }}
            navigate={navigate}
          />
        )}
        {page === 'suites' && (
          <GuestSuites
            t={t}
            isDark={isDark}
            currency={currency}
            rooms={rooms}
            favs={favs}
            compareIds={compareIds}
            onToggleFav={toggleFav}
            onToggleCompare={toggleCompare}
            onDetails={(r) => {
              setSelectedRoom(r);
              navigate('room-detail');
            }}
            onReserve={requestReserve}
          />
        )}
        {page === 'room-detail' && selectedRoom && (
          <GuestRoomDetail
            room={selectedRoom}
            isDark={isDark}
            currency={currency}
            onBack={() => navigate('suites')}
            onReserve={(r) => requestReserve(r)}
          />
        )}
        {page === 'booking' && (
          <GuestBookingFlow
            rooms={rooms}
            services={services}
            initialRoom={bookingRoom || rooms[0]}
            currentUser={currentUser}
            isDark={isDark}
            currency={currency}
            onInspectRoom={(r) => {
              setSelectedRoom(r);
              navigate('room-detail');
            }}
            onComplete={handleBookingComplete}
            onCancel={() => navigate('home')}
          />
        )}
        {page === 'experiences' && (
          <GuestExperiences t={t} services={services} isDark={isDark} currency={currency} onOpenService={handleOpenService} />
        )}
        {page === 'gallery' && <GuestGallery rooms={rooms} services={services} isDark={isDark} />}
        {page === 'about' && <GuestAbout isDark={isDark} />}
        {page === 'contact' && <GuestContact isDark={isDark} onToast={showToast} />}
        {page === 'account' && (
          <GuestAccount
            currentUser={currentUser}
            reservations={reservations}
            rooms={rooms}
            isDark={isDark}
            currency={currency}
            onCancelRes={handleCancelReservation}
          />
        )}
      </main>

      {compareIds.length > 0 && (
        <div className="fixed bottom-5 left-5 z-40 px-4 py-2.5 rounded-2xl bg-[#102A34] text-white border border-[#C89B4B]/40 shadow-2xl flex items-center gap-3">
          <Scale className="w-4 h-4 text-[#E5C17B]" />
          <span className="text-xs font-bold">{compareIds.length} Suite{compareIds.length > 1 ? 's' : ''} Selected</span>
          <button
            type="button"
            onClick={() => setCompareOpen(true)}
            className="h-8 px-3 rounded-xl bg-[#C89B4B] text-[#091217] text-xs font-bold cursor-pointer"
          >
            Compare
          </button>
          <button
            type="button"
            onClick={() => setCompareIds([])}
            aria-label="Clear comparison"
            className="p-1 rounded-lg hover:bg-white/10 cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      <button
        type="button"
        onClick={() => setConciergeOpen(true)}
        className="fixed bottom-5 right-5 z-40 h-12 px-4 rounded-2xl bg-[#102A34] hover:bg-[#19404F] text-white border border-[#C89B4B]/40 shadow-2xl inline-flex items-center gap-2 text-xs font-bold cursor-pointer transition-all"
      >
        <MessageCircle className="w-4 h-4 text-[#E5C17B]" />
        <span className="hidden sm:inline">Concierge Help</span>
      </button>

      {/* --- Site footer --- */}
      <footer className="relative overflow-hidden bg-[#0B1920] text-slate-300 border-t border-[#c9a96e]/30 mt-auto">
        <KhmerPkaChanBackdrop tone="gold" />
        <RevealOnScroll className="relative z-10">
          <div className="max-w-[1280px] mx-auto px-6 lg:px-8 pt-16 pb-10">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-10">
              <div className="lg:col-span-4 space-y-4">
                <div className="flex items-center gap-3 text-white">
                  <div className="w-10 h-10 rounded-xl bg-[#C89B4B] flex items-center justify-center shadow-md">
                    <Waves className="w-5 h-5 text-[#091217]" />
                  </div>
                  <div>
                    <span className="font-luxury text-2xl font-semibold block leading-none">{t.brand} Resort</span>
                    <span className="text-[10px] font-bold tracking-[0.22em] text-[#c9a96e] uppercase">{t.tagline}</span>
                  </div>
                </div>
                <p className="text-sm leading-relaxed text-slate-400">
                  {(t.footer || TRANSLATIONS.EN.footer).aboutText}
                </p>
                <div className="flex items-center gap-2.5 pt-1">
                  <Tooltip label="Follow on Instagram" position="top" align="left">
                    <button
                      type="button"
                      onClick={() => showToast('Opening Sea Breeze Resort on Instagram...')}
                      aria-label="Follow on Instagram"
                      className="w-9 h-9 rounded-full bg-white/[0.06] border border-white/10 text-slate-300 hover:bg-gradient-to-tr hover:from-[#f9ce34] hover:via-[#ee2a7b] hover:to-[#6228d7] hover:border-transparent hover:text-white flex items-center justify-center transition-all duration-300 cursor-pointer"
                    >
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="w-4 h-4">
                        <rect x="3" y="3" width="18" height="18" rx="5" />
                        <circle cx="12" cy="12" r="4" />
                        <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
                      </svg>
                    </button>
                  </Tooltip>
                  <Tooltip label="Follow on Facebook" position="top">
                    <button
                      type="button"
                      onClick={() => showToast('Opening Sea Breeze Resort on Facebook...')}
                      aria-label="Follow on Facebook"
                      className="w-9 h-9 rounded-full bg-white/[0.06] border border-white/10 text-slate-300 hover:bg-[#1877F2] hover:border-[#1877F2] hover:text-white flex items-center justify-center transition-all duration-300 cursor-pointer"
                    >
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="w-4 h-4">
                        <path d="M15 3h-3a4 4 0 0 0-4 4v3H5v4h3v7h4v-7h3l1-4h-4V7a1 1 0 0 1 1-1h2V3z" />
                      </svg>
                    </button>
                  </Tooltip>
                  <Tooltip label="View on Google Maps" position="top">
                    <button
                      type="button"
                      onClick={() => navigate('contact')}
                      aria-label="View on Google Maps"
                      className="w-9 h-9 rounded-full bg-white/[0.06] border border-white/10 text-slate-300 hover:bg-[#EA4335] hover:border-[#EA4335] hover:text-white flex items-center justify-center transition-all duration-300 cursor-pointer"
                    >
                      <MapPin className="w-4 h-4" />
                    </button>
                  </Tooltip>
                </div>
              </div>

              <div className="lg:col-span-2 space-y-3.5">
                <div className="text-xs font-bold uppercase tracking-[0.18em] text-[#c9a96e]">
                  {(t.footer || TRANSLATIONS.EN.footer).explore}
                </div>
                <div className="flex flex-col gap-2.5 text-sm">
                  {navLinks.map((lk) => (
                    <button
                      key={lk.id}
                      type="button"
                      onClick={() => navigate(lk.id)}
                      className="inline-block text-left text-slate-300 transition-all duration-300 ease-out hover:-translate-x-1.5 hover:text-[#d4b475] cursor-pointer w-fit"
                    >
                      {lk.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="lg:col-span-3 space-y-3.5">
                <div className="text-xs font-bold uppercase tracking-[0.18em] text-[#c9a96e]">
                  {(t.footer || TRANSLATIONS.EN.footer).directContact}
                </div>
                <div className="space-y-3 text-sm text-slate-300">
                  <div
                    onClick={() => navigate('contact')}
                    className="group flex items-start gap-3 transition-all duration-300 ease-out hover:-translate-x-1.5 hover:text-white cursor-pointer"
                  >
                    <MapPin className="w-4 h-4 text-slate-400 group-hover:text-rose-500 transition-colors duration-300 shrink-0 mt-0.5" />
                    <span>Krabey Coastal Road, Kep Bay, Cambodia</span>
                  </div>
                  <div
                    onClick={() => showToast('Front Desk Phone: +855 36 882 900')}
                    className="group flex items-start gap-3 transition-all duration-300 ease-out hover:-translate-x-1.5 hover:text-white cursor-pointer"
                  >
                    <Phone className="w-4 h-4 text-slate-400 group-hover:text-emerald-400 transition-colors duration-300 shrink-0 mt-0.5" />
                    <span className="font-mono-code text-xs mt-0.5">+855 36 882 900</span>
                  </div>
                  <div
                    onClick={() => navigate('contact')}
                    className="group flex items-start gap-3 transition-all duration-300 ease-out hover:-translate-x-1.5 hover:text-white cursor-pointer"
                  >
                    <Mail className="w-4 h-4 text-slate-400 group-hover:text-sky-400 transition-colors duration-300 shrink-0 mt-0.5" />
                    <span>concierge@seabreezeresort.com</span>
                  </div>
                  <div
                    onClick={() => showToast('Express Check-In 14:00 · Check-Out 12:00 Noon')}
                    className="group flex items-start gap-3 transition-all duration-300 ease-out hover:-translate-x-1.5 hover:text-white cursor-pointer"
                  >
                    <Clock className="w-4 h-4 text-slate-400 group-hover:text-amber-400 transition-colors duration-300 shrink-0 mt-0.5" />
                    <span>{(t.footer || TRANSLATIONS.EN.footer).hours}</span>
                  </div>
                </div>
              </div>

              <div className="lg:col-span-3">
                <div className="bg-white/[0.04] border border-white/10 rounded-xl p-4 space-y-3">
                  <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.16em] text-[#c9a96e]">
                    <Shield className="w-3.5 h-3.5" />
                    <span>{(t.footer || TRANSLATIONS.EN.footer).managementAccess}</span>
                  </div>
                  <p className="text-xs leading-relaxed text-slate-400">
                    {(t.footer || TRANSLATIONS.EN.footer).managementDesc}
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setAuthNotice('Sign in with Owner or Front Desk credentials to enter the management suite.');
                      setAuthOpen(true);
                    }}
                    className="w-full h-10 px-4 rounded-xl bg-white/[0.06] hover:bg-[#C89B4B] hover:text-[#091217] border border-white/15 hover:border-[#C89B4B] text-xs font-semibold text-white inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
                  >
                    <ShieldCheck className="w-4 h-4" />
                    <span>{(t.footer || TRANSLATIONS.EN.footer).staffPortal}</span>
                  </button>
                </div>
              </div>
            </div>

            <div className="mt-12 pt-6 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-400">
              <div>{(t.footer || TRANSLATIONS.EN.footer).rights}</div>
              <div className="flex flex-wrap items-center gap-5">
                <button type="button" onClick={() => showToast('Privacy Policy: Your guest data is encrypted and never shared.')} className="hover:text-[#c9a96e] transition-colors cursor-pointer">
                  {(t.footer || TRANSLATIONS.EN.footer).privacy}
                </button>
                <button type="button" onClick={() => showToast('Terms of Stay: Check-in 14:00, Check-out 12:00, flexible pre-arrival cancellation.')} className="hover:text-[#c9a96e] transition-colors cursor-pointer">
                  {(t.footer || TRANSLATIONS.EN.footer).terms}
                </button>
                <button type="button" onClick={() => showToast('Cookie Preferences: Essential hospitality session cookies active.')} className="hover:text-[#c9a96e] transition-colors cursor-pointer">
                  {(t.footer || TRANSLATIONS.EN.footer).cookies}
                </button>
              </div>
            </div>
          </div>
        </RevealOnScroll>
      </footer>

      {compareOpen && comparedRooms.length > 0 && (
        <div onClick={() => setCompareOpen(false)} className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div onClick={(e) => e.stopPropagation()} className={`max-w-4xl w-full rounded-3xl border overflow-hidden ${isDark ? 'bg-[#111c21] border-white/15 text-white' : 'bg-white border-[#E5DFD5] text-[#182026]'}`}>
            <div className="px-6 py-4 border-b border-slate-500/15 flex items-center justify-between">
              <h3 className="font-luxury text-3xl font-semibold">Compare Suites Side by Side</h3>
              <button onClick={() => setCompareOpen(false)} className="p-1.5 rounded-xl hover:bg-white/10 cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-6 overflow-x-auto">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {comparedRooms.map((rm) => (
                  <div key={rm.id} className={`p-4 rounded-2xl border space-y-3 ${isDark ? 'bg-[#0b1215] border-white/10' : 'bg-[#FAF8F5] border-[#E5DFD5]'}`}>
                    <img src={rm.gallery[0].url} alt={rm.name} className="w-full h-32 object-cover rounded-xl" />
                    <div className="font-luxury text-xl font-semibold">{rm.name}</div>
                    <div className="text-xs space-y-1.5">
                      <div className="flex justify-between"><span className="opacity-65">Nightly Rate</span><strong className="font-mono-code text-[#C89B4B]">{formatMoney(rm.price, currency)}</strong></div>
                      <div className="flex justify-between"><span className="opacity-65">Area</span><strong>{rm.size} m²</strong></div>
                      <div className="flex justify-between"><span className="opacity-65">Bedding</span><strong>{rm.bed}</strong></div>
                      <div className="flex justify-between"><span className="opacity-65">Max Guests</span><strong>{rm.capacity} Guests</strong></div>
                      <div className="flex justify-between"><span className="opacity-65">View</span><strong>{rm.view}</strong></div>
                    </div>
                    <button
                      onClick={() => {
                        setCompareOpen(false);
                        requestReserve(rm);
                      }}
                      className="w-full h-9 rounded-xl bg-[#C89B4B] text-[#091217] text-xs font-bold cursor-pointer"
                    >
                      Reserve Suite
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {selectedService && (
        <div onClick={() => setSelectedService(null)} className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div onClick={(e) => e.stopPropagation()} className={`max-w-md w-full rounded-3xl border overflow-hidden ${isDark ? 'bg-[#111c21] border-white/15 text-white' : 'bg-white border-[#E5DFD5] text-[#182026]'}`}>
            <img src={selectedService.image} alt={selectedService.name} className="w-full h-44 object-cover" />
            <div className="p-6 space-y-4">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span className="text-xs font-bold uppercase text-[#C89B4B]">{selectedService.category} · {selectedService.duration}</span>
                  <h3 className="font-luxury text-2xl font-semibold mt-0.5">{selectedService.name}</h3>
                </div>
                <button onClick={() => setSelectedService(null)} className="p-1 cursor-pointer"><X className="w-5 h-5" /></button>
              </div>
              <p className="text-sm opacity-80">{selectedService.description}</p>
              <div className="flex items-center justify-between pt-2 border-t border-slate-500/15">
                <span className="font-mono-code text-lg font-bold text-[#C89B4B]">{formatMoney(selectedService.price, currency)}</span>
                <button
                  onClick={() => {
                    setServiceBookings((prev) => [
                      {
                        id: `SB-${Date.now()}`,
                        time: '16:00',
                        guest: currentUser?.name || 'Guest',
                        room: 'V-101',
                        service: selectedService.name,
                        staff: 'Concierge Team',
                        payment: 'Charge to Room',
                        status: 'Scheduled',
                      },
                      ...prev,
                    ]);
                    setSelectedService(null);
                    showToast(`Reserved "${selectedService.name}" for your stay!`);
                  }}
                  className="h-10 px-5 rounded-xl bg-[#C89B4B] text-[#091217] text-xs font-bold cursor-pointer"
                >
                  Confirm Experience
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {conciergeOpen && (
        <div onClick={() => setConciergeOpen(false)} className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex justify-end">
          <div onClick={(e) => e.stopPropagation()} className={`w-full max-w-sm h-full p-6 flex flex-col justify-between border-l ${isDark ? 'bg-[#111c21] border-white/10 text-white' : 'bg-white border-[#E5DFD5] text-[#182026]'}`}>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-xs font-bold uppercase text-[#C89B4B]">24/7 Hospitality Desk</div>
                  <h3 className="font-luxury text-2xl font-semibold">Resort Concierge</h3>
                </div>
                <button onClick={() => setConciergeOpen(false)} className="p-1.5 rounded-xl hover:bg-slate-500/15 cursor-pointer"><X className="w-5 h-5" /></button>
              </div>
              <div className="space-y-2.5 text-xs">
                {[
                  { q: 'Check-In & Check-Out Times', a: 'Express Check-In begins at 14:00 and Check-Out is at 12:00 noon.' },
                  { q: 'Airport & Kampot Transfers', a: 'Private SUV transfers are available daily from Phnom Penh & Sihanoukville.' },
                  { q: 'Cancellation Policy', a: 'Cancel upcoming reservations directly from My Stays before check-in.' },
                ].map((faq) => (
                  <div key={faq.q} className={`p-3.5 rounded-2xl border ${isDark ? 'bg-[#0b1215] border-white/10' : 'bg-[#FAF8F5] border-[#E5DFD5]'}`}>
                    <div className="font-bold text-[#C89B4B]">{faq.q}</div>
                    <p className="opacity-80 mt-1 leading-relaxed">{faq.a}</p>
                  </div>
                ))}
              </div>
            </div>
            <button
              onClick={() => {
                setConciergeOpen(false);
                navigate('contact');
              }}
              className="w-full h-11 rounded-xl bg-[#C89B4B] text-[#091217] text-xs font-bold cursor-pointer"
            >
              Message Front Desk Directly →
            </button>
          </div>
        </div>
      )}

      <AuthSplitModal
        isOpen={authOpen}
        onClose={() => setAuthOpen(false)}
        onLoginSuccess={handleLoginSuccess}
        notice={authNotice}
        isDark={isDark}
      />

      {toastBanner}
    </div>
  );
}