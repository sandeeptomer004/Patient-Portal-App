import React, { useEffect, useState } from 'react';
import { HOSPITAL_CAMPUSES, STITCH_IMAGES } from '../data/hospitalData';
import { AppScreen, AppointmentRecord, PatientProfile } from '../types';
import { BrandWordmark, SafeImage } from './BrandMark';

interface DashboardScreenProps {
  isGuest?: boolean;
  activePatient: PatientProfile;
  allPatients: PatientProfile[];
  onSwitchPatient: (patientId: string) => void;
  campus: string;
  onCampusChange: (campus: string) => void;
  walletBalance: number;
  appointments: AppointmentRecord[];
  newReportsCount: number;
  onOpenDrawer: () => void;
  onNavigate: (screen: AppScreen, opts?: { specialty?: string }) => void;
  onViewPass: (apt: AppointmentRecord) => void;
  onOpenTopUp: () => void;
  onPromptLogin: (title: string, message: string, returnScreen?: AppScreen) => void;
  onNotify: (msg: string) => void;
}

export function DashboardScreen({
  isGuest = false,
  activePatient,
  allPatients,
  onSwitchPatient,
  campus,
  onCampusChange,
  walletBalance,
  appointments,
  newReportsCount,
  onOpenDrawer,
  onNavigate,
  onViewPass,
  onOpenTopUp,
  onPromptLogin,
  onNotify,
}: DashboardScreenProps) {
  const [slideIndex, setSlideIndex] = useState(0);
  const [showCampusMenu, setShowCampusMenu] = useState(false);
  const [showPatientSwitcher, setShowPatientSwitcher] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);

  useEffect(() => {
    const timer = setInterval(() => {
      setSlideIndex((prev) => (prev + 1) % 3);
    }, 3500);
    return () => clearInterval(timer);
  }, []);

  const formattedWallet = new Intl.NumberFormat('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(walletBalance);

  const dateRank = (label: string) => {
    const match = label.match(/\b(\d{1,2})\b/);
    return match ? Number(match[1]) : 99;
  };
  const confirmedAppointments = isGuest
    ? []
    : appointments
        .filter((a) => a.status === 'Confirmed')
        .sort((a, b) => dateRank(a.dateLabel) - dateRank(b.dateLabel));
  const upcomingApt = confirmedAppointments[0];

  return (
    <div className="min-h-screen bg-[#f9f9ff] text-[#0b1c31] flex flex-col pb-28">
      {/* Top Sticky App Header */}
      <header className="sticky top-0 inset-x-0 z-40 bg-[#f9f9ff]/90 backdrop-blur-xl shadow-[0_1px_8px_rgba(11,43,78,0.04)]">
        <div className="max-w-6xl mx-auto h-16 px-5 flex items-center justify-between gap-2">
          <div className="flex items-center gap-3 min-w-0 flex-1">
            <button
              type="button"
              aria-label="Open Navigation Menu"
              onClick={onOpenDrawer}
              className="w-10 h-10 -ml-1 flex items-center justify-center rounded-full text-[#001630] hover:bg-[#d4e3ff]/40 active:scale-95 transition-all cursor-pointer"
            >
              <span className="material-symbols-outlined text-[24px]">menu</span>
            </button>
            <BrandWordmark variant="dashboard" />
          </div>

          <div className="flex items-center gap-1 shrink-0 relative">
            <button
              type="button"
              aria-label="Notifications"
              onClick={() => setShowNotifications((n) => !n)}
              className="w-10 h-10 flex items-center justify-center rounded-full text-[#0b1c31] hover:bg-[#d4e3ff]/40 active:scale-95 transition-all relative cursor-pointer"
            >
              <span className="material-symbols-outlined text-[22px]">notifications</span>
              {!isGuest && (
                <span className="absolute top-2.5 right-2.5 w-2 h-2 rounded-full bg-[#125db2] ring-2 ring-[#f9f9ff]" />
              )}
            </button>
            <button
              type="button"
              aria-label={isGuest ? 'Sign in to Patient Account' : 'User Profile'}
              onClick={() => {
                if (isGuest) {
                  onPromptLogin(
                    'Sign In to Your Account',
                    'Log in with your mobile number or mPIN to access your UHID, family profiles, and hospital records.',
                    'dashboard'
                  );
                } else {
                  setShowPatientSwitcher(true);
                }
              }}
              className="w-10 h-10 flex items-center justify-center rounded-full hover:bg-[#d4e3ff]/40 active:scale-95 transition-all cursor-pointer"
            >
              <div className="w-8 h-8 rounded-full bg-[#001630] flex items-center justify-center shrink-0 shadow-sm ring-1 ring-[#D8E3EF]">
                <span className="material-symbols-outlined text-white text-[18px]">person</span>
              </div>
            </button>

            {showNotifications && (
              <>
                <div className="fixed inset-0 z-40" onClick={() => setShowNotifications(false)} />
                <div className="absolute right-0 top-12 w-72 sm:w-80 bg-white rounded-2xl shadow-xl border border-[#D8E3EF] p-3.5 z-50">
                  <div className="flex items-center justify-between pb-2 border-b border-[#D8E3EF]/60">
                    <span className="text-[13px] font-bold text-[#001630]">Notifications</span>
                    {!isGuest && (
                      <button
                        type="button"
                        onClick={() => {
                          setShowNotifications(false);
                          onNavigate('clinical-records');
                        }}
                        className="text-[11px] font-semibold text-[#125db2] hover:underline cursor-pointer"
                      >
                        View Reports
                      </button>
                    )}
                  </div>
                  {isGuest ? (
                    <div className="py-3 text-center space-y-2.5">
                      <p className="text-[12.5px] font-semibold text-[#001630]">
                        Browsing in Guest Mode
                      </p>
                      <p className="text-[11.5px] text-[#546882]">
                        Sign in to receive lab report alerts, OPD token updates, and appointment reminders.
                      </p>
                      <button
                        type="button"
                        onClick={() => {
                          setShowNotifications(false);
                          onPromptLogin(
                            'Sign In for Personalized Alerts',
                            'Log in to view your lab report alerts and appointment notifications.',
                            'dashboard'
                          );
                        }}
                        className="h-9 px-4 rounded-xl bg-[#001630] hover:bg-[#125db2] text-white text-[12px] font-semibold cursor-pointer"
                      >
                        Sign In Now
                      </button>
                    </div>
                  ) : (
                    <div className="divide-y divide-[#D8E3EF]/50 mt-1">
                      <div className="py-2.5">
                        <p className="text-[12.5px] font-semibold text-[#001630]">
                          2 New Lab Reports Ready
                        </p>
                        <p className="text-[11px] text-[#546882] mt-0.5">
                          Lipid Profile &amp; HbA1c verified by NABL Lab.
                        </p>
                      </div>
                      <div className="py-2.5">
                        <p className="text-[12.5px] font-semibold text-[#001630]">
                          {upcomingApt
                            ? `Upcoming: ${upcomingApt.doctor.name}`
                            : 'Book Annual Cardiology Review'}
                        </p>
                        <p className="text-[11px] text-[#546882] mt-0.5">
                          {upcomingApt
                            ? `${upcomingApt.dateLabel} at ${upcomingApt.timeSlot} • ${upcomingApt.doctor.location}`
                            : 'Zero waiting time for WalleTree members.'}
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Main Content Container */}
      <main className="flex-1 w-full max-w-6xl mx-auto px-5 pt-3 pb-6 flex flex-col gap-4">
        {/* Branch Location & Quick Status Bar */}
        <div className="flex items-center justify-between relative">
          <div className="relative">
            <button
              type="button"
              onClick={() => setShowCampusMenu((m) => !m)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#EBF3FC] text-[#125db2] shadow-xs hover:bg-[#dcebfa] transition-colors cursor-pointer"
            >
              <span className="material-symbols-outlined text-[16px] text-[#125db2]">location_on</span>
              <span className="text-[11.5px] font-semibold tracking-wide text-[#001630] whitespace-nowrap">
                {campus}
              </span>
              <span className="material-symbols-outlined text-[14px] text-[#546882]">
                keyboard_arrow_down
              </span>
            </button>

            {showCampusMenu && (
              <>
                <div className="fixed inset-0 z-30" onClick={() => setShowCampusMenu(false)} />
                <div className="absolute left-0 mt-1.5 w-64 bg-white rounded-2xl shadow-xl border border-[#D8E3EF] py-1.5 z-40">
                  {HOSPITAL_CAMPUSES.map((c) => (
                    <button
                      key={c}
                      type="button"
                      onClick={() => {
                        onCampusChange(c);
                        setShowCampusMenu(false);
                        onNotify(`Switched hospital campus to ${c}`);
                      }}
                      className={`w-full text-left px-3.5 py-2 text-[12.5px] font-semibold flex items-center justify-between hover:bg-[#eff3ff] cursor-pointer ${
                        campus === c ? 'text-[#125db2] bg-[#EBF3FC]/60' : 'text-[#001630]'
                      }`}
                    >
                      <span>{c}</span>
                      {campus === c && (
                        <span className="material-symbols-outlined text-[16px] text-[#125db2]">
                          check
                        </span>
                      )}
                    </button>
                  ))}
                </div>
              </>
            )}
          </div>

          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#eff3ff] text-[#125db2] text-[11px] font-semibold">
              <span className="w-2 h-2 rounded-full bg-[#127A48] animate-pulse" />
              <span>OPD Open</span>
            </div>
          </div>
        </div>

        {/* Desktop 2-Column Top Grid / Mobile Vertical Stack */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
          {/* Left Column on Desktop: Patient Identity + WalleTree + Compact Booking */}
          <div className="lg:col-span-5 flex flex-col gap-3.5">
            {/* Patient Identity Banner Card */}
            {isGuest ? (
              <div className="w-full bg-white rounded-2xl p-4 shadow-[0_2px_12px_rgba(11,43,78,0.06)] border border-[#125db2]/15 flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-[#EBF3FC] to-[#D4E3FF] flex items-center justify-center text-[#125db2] shrink-0">
                    <span className="material-symbols-outlined text-[26px]">person_outline</span>
                  </div>
                  <div className="flex flex-col min-w-0">
                    <div className="flex items-center gap-1.5">
                      <h2 className="text-[15.5px] text-[#001630] font-bold truncate">
                        Guest Visitor
                      </h2>
                      <span className="px-1.5 py-0.5 rounded-md bg-amber-100 text-amber-800 text-[10px] font-bold tracking-tight uppercase">
                        Guest
                      </span>
                    </div>
                    <p className="text-[11.5px] text-[#546882] mt-0.5 truncate">
                      Sign in to link UHID &amp; book slots
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    onPromptLogin(
                      'Sign In to Woodlands Portal',
                      'Access your UHID, linked family profiles, instant appointment booking, and diagnostic reports.',
                      'dashboard'
                    )
                  }
                  className="h-9 px-3.5 rounded-xl bg-[#001630] hover:bg-[#125db2] text-white text-[12px] font-semibold flex items-center gap-1 shadow-sm active:scale-95 transition-all shrink-0 cursor-pointer"
                >
                  <span>Sign In</span>
                  <span className="material-symbols-outlined text-[15px]">login</span>
                </button>
              </div>
            ) : (
              <div
                onClick={() => setShowPatientSwitcher(true)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => e.key === 'Enter' && setShowPatientSwitcher(true)}
                className="w-full bg-white rounded-2xl p-4 shadow-[0_2px_12px_rgba(11,43,78,0.06)] flex items-center justify-between transition-all active:scale-[0.99] cursor-pointer hover:shadow-md"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="relative shrink-0">
                    <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-[#001630] via-[#0b2b4e] to-[#125db2] flex items-center justify-center text-white shadow-sm">
                      <span className="material-symbols-outlined text-[26px]">person</span>
                    </div>
                    <div className="absolute -bottom-1 -right-1 w-5 h-5 rounded-full bg-[#127A48] flex items-center justify-center ring-2 ring-white text-white">
                      <span className="material-symbols-outlined text-[12px] font-bold">check</span>
                    </div>
                  </div>
                  <div className="flex flex-col min-w-0">
                    <div className="flex items-center gap-1.5">
                      <h2 className="text-[16px] text-[#001630] font-bold truncate">
                        {activePatient.name}
                      </h2>
                      <span className="px-1.5 py-0.5 rounded-md bg-[#125db2]/10 text-[#125db2] text-[10px] font-bold tracking-tight uppercase">
                        {activePatient.relation}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 mt-0.5">
                      <span className="text-[11px] text-[#546882] font-bold">UHID:</span>
                      <span className="text-[11px] text-[#001630] font-semibold tracking-wide font-mono">
                        {activePatient.uhid}
                      </span>
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  aria-label="Switch Patient Profile"
                  className="w-9 h-9 rounded-full bg-[#eff3ff] hover:bg-[#d4e3ff] flex items-center justify-center text-[#125db2] shrink-0 transition-colors cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[20px]">expand_circle_down</span>
                </button>
              </div>
            )}

            {/* My WalleTree Balance Card */}
            <div className="relative w-full rounded-xl overflow-hidden bg-gradient-to-r from-[#FFF9F2] via-white to-[#FFF4E5] border border-[#D8E3EF] py-3 px-4 shadow-[0_2px_8px_rgba(11,43,78,0.04)] flex items-center justify-between gap-3">
              <div
                onClick={() => onNavigate('billing-wallet')}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => e.key === 'Enter' && onNavigate('billing-wallet')}
                className="flex items-center gap-2.5 min-w-0 flex-1 cursor-pointer"
              >
                <div className="w-9 h-9 rounded-lg bg-[#FFF4E5] text-[#B45309] flex items-center justify-center shrink-0 border border-[#D8E3EF]/70">
                  <span className="material-symbols-outlined material-symbols-filled text-[20px]">
                    account_balance_wallet
                  </span>
                </div>
                <div className="flex flex-col min-w-0">
                  <span className="text-[11px] font-semibold text-[#546882] uppercase tracking-wider">
                    My WalleTree
                  </span>
                  {isGuest ? (
                    <span className="text-[12.5px] font-semibold text-[#001630] leading-tight mt-0.5 truncate">
                      Sign in for 1-Tap Wallet
                    </span>
                  ) : (
                    <span className="text-[16px] font-bold text-[#001630] tracking-tight leading-tight mt-0.5 truncate tabular-nums">
                      ₹ {formattedWallet}
                    </span>
                  )}
                </div>
              </div>
              <button
                type="button"
                onClick={
                  isGuest
                    ? () =>
                        onPromptLogin(
                          'Sign In to Access My WalleTree',
                          'Log in to view your WalleTree balance, top up funds, and pay for consultations in 1 tap.',
                          'billing-wallet'
                        )
                    : onOpenTopUp
                }
                className="h-8 px-3 rounded-lg bg-[#001630] hover:bg-[#125db2] text-white text-[12px] font-semibold flex items-center gap-1 shadow-sm active:scale-95 transition-all shrink-0 cursor-pointer"
              >
                <span className="material-symbols-outlined text-[15px] font-bold">
                  {isGuest ? 'lock' : 'add'}
                </span>
                <span>{isGuest ? 'Unlock' : 'Top Up'}</span>
              </button>
            </div>

            {/* Compact Booking Card (0 bookings) OR My Booking Section (>= 1 booking) */}
            {!upcomingApt ? (
              <div className="relative w-full rounded-xl overflow-hidden bg-gradient-to-r from-[#F0F5FD] via-white to-[#EBF3FC] border border-[#125db2]/20 py-3 px-4 shadow-[0_2px_8px_rgba(11,43,78,0.04)] flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5 min-w-0 flex-1">
                  <div className="w-9 h-9 rounded-lg bg-[#125db2]/10 text-[#125db2] flex items-center justify-center shrink-0">
                    <span className="material-symbols-outlined material-symbols-filled text-[20px]">
                      calendar_month
                    </span>
                  </div>
                  <div className="flex flex-col min-w-0">
                    <h3 className="text-[14px] text-[#001630] font-bold leading-tight truncate">
                      Book Doctor Appointment
                    </h3>
                    <p className="text-[11px] text-[#546882] leading-tight mt-0.5 truncate">
                      Top specialists • Zero waiting time
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigate('select-specialty')}
                  className="h-8 px-3 rounded-lg bg-[#001630] hover:bg-[#125db2] text-white text-[12px] font-semibold flex items-center gap-1 shadow-sm active:scale-95 transition-all shrink-0 cursor-pointer"
                >
                  <span>Book Now</span>
                  <span className="material-symbols-outlined text-[15px]">arrow_forward</span>
                </button>
              </div>
            ) : (
              <div className="relative w-full rounded-2xl overflow-hidden bg-white border border-[#125db2]/25 p-3.5 shadow-[0_2px_12px_rgba(11,43,78,0.06)] flex flex-col gap-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-[#127A48] animate-pulse" />
                    <h3 className="text-[13px] font-bold text-[#001630] tracking-tight">
                      My Booking
                    </h3>
                    <span className="px-2 py-0.5 rounded-full bg-[#127A48]/10 text-[#127A48] text-[10px] font-bold">
                      {confirmedAppointments.length > 1
                        ? `Next (${confirmedAppointments.length} Active)`
                        : 'Next Upcoming'}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => onNavigate('bookings-hub')}
                    className="text-[11.5px] font-semibold text-[#125db2] hover:underline flex items-center gap-0.5 cursor-pointer"
                  >
                    <span>View All</span>
                    <span className="material-symbols-outlined text-[14px]">chevron_right</span>
                  </button>
                </div>

                <div className="flex items-center gap-3">
                  <div className="relative shrink-0">
                    <SafeImage
                      src={upcomingApt.doctor.photoUrl}
                      alt={upcomingApt.doctor.name}
                      className="w-12 h-12 rounded-xl object-cover ring-1 ring-[#D8E3EF]"
                    />
                    <span className="absolute -bottom-1 -right-1 px-1.5 py-0.5 rounded-md bg-[#001630] text-white text-[9px] font-bold font-mono shadow-xs">
                      {upcomingApt.tokenNumber}
                    </span>
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-[14px] font-bold text-[#001630] truncate leading-snug">
                      {upcomingApt.doctor.name}
                    </p>
                    <p className="text-[11.5px] text-[#546882] truncate">
                      {upcomingApt.doctor.specialty} •{' '}
                      {upcomingApt.mode === 'opd' ? 'OPD Visit' : 'Video Consult'}
                    </p>
                    <p className="text-[11px] text-[#125db2] font-semibold mt-0.5 truncate">
                      Patient: {upcomingApt.patient.name}
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-2 bg-[#F0F5FD] rounded-xl px-3 py-2 border border-[#D8E3EF]/70">
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="material-symbols-outlined text-[17px] text-[#125db2] shrink-0">
                      event_available
                    </span>
                    <div className="min-w-0">
                      <p className="text-[12px] font-bold text-[#001630] truncate tabular-nums">
                        {upcomingApt.dateLabel}, {upcomingApt.timeSlot}
                      </p>
                      <p className="text-[10.5px] text-[#546882] truncate">
                        {upcomingApt.mode === 'opd'
                          ? `${upcomingApt.doctor.location} • ${upcomingApt.doctor.campus}`
                          : 'HD Video Teleconsult Link Ready'}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => onViewPass(upcomingApt)}
                    className="h-8 px-3 rounded-lg bg-[#001630] hover:bg-[#125db2] text-white text-[11.5px] font-semibold flex items-center gap-1 shadow-xs active:scale-95 transition-all shrink-0 cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-[14px]">qr_code_2</span>
                    <span>E-Pass</span>
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Right Column on Desktop: Auto-Slide Hospital Promotional Ads Carousel + Upcoming Strip */}
          <div className="lg:col-span-7 flex flex-col gap-3.5">
            <div
              className="w-full relative overflow-hidden rounded-2xl shadow-[0_3px_14px_rgba(11,43,78,0.06)] border border-[#D8E3EF]/70 flex-1 min-h-[154px] lg:min-h-[210px]"
              id="hospitalAdsCarousel"
            >
              {/* Slide 1: Comprehensive Health Checkup 2025 */}
              <div
                className={`absolute inset-0 transition-opacity duration-700 ease-in-out flex flex-col justify-between bg-gradient-to-br from-[#EBF3FC] via-[#F0F7FF] to-[#DCEBFF] ${
                  slideIndex === 0 ? 'opacity-100 z-10' : 'opacity-0 pointer-events-none z-0'
                }`}
              >
                <div className="absolute inset-0 overflow-hidden">
                  <SafeImage
                    src={STITCH_IMAGES.healthCheckupBanner}
                    alt="Doctor consulting patient at Woodlands Hospital"
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-r from-white via-white/90 to-transparent" />
                </div>
                <div className="relative z-10 flex flex-col justify-between h-full p-4 lg:p-6">
                  <div className="flex flex-col max-w-[72%]">
                    <div className="inline-flex items-center gap-1.5 self-start px-2 py-0.5 rounded-full bg-[#C5221F] text-white text-[10px] font-bold tracking-wider uppercase shadow-xs">
                      <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" />
                      LIMITED OFFER
                    </div>
                    <h3 className="text-[16px] lg:text-[20px] text-[#001630] font-bold mt-1.5 leading-snug">
                      Comprehensive Health Checkup 2025
                    </h3>
                    <p className="text-[12px] lg:text-[13px] text-[#546882] mt-0.5 line-clamp-1">
                      Up to 40% OFF on Full Body Diagnostics
                    </p>
                  </div>
                  <div className="flex items-center justify-between pt-1">
                    <button
                      type="button"
                      onClick={() => onNavigate('health-packages')}
                      className="inline-flex items-center gap-1 px-3.5 py-1.5 rounded-lg bg-[#125db2] text-white text-[12px] font-semibold shadow-sm active:scale-95 transition-transform hover:bg-[#0f4f99] cursor-pointer"
                    >
                      <span>Book Test</span>
                      <span className="material-symbols-outlined text-[15px]">arrow_forward</span>
                    </button>
                    <span className="text-[10px] font-medium text-[#546882] tracking-tight bg-white/90 px-2.5 py-1 rounded-full">
                      NABL Accredited Lab
                    </span>
                  </div>
                </div>
              </div>

              {/* Slide 2: Advanced Robotic Joint Surgery */}
              <div
                className={`absolute inset-0 transition-opacity duration-700 ease-in-out flex flex-col justify-between p-4 lg:p-6 bg-gradient-to-br from-[#EBF9F5] via-[#F2FCF8] to-[#D5F5EA] ${
                  slideIndex === 1 ? 'opacity-100 z-10' : 'opacity-0 pointer-events-none z-0'
                }`}
              >
                <div className="absolute -right-6 -bottom-6 w-32 h-32 rounded-full bg-[#127A48]/10 pointer-events-none blur-sm" />
                <div className="absolute right-4 top-4 w-16 h-16 rounded-2xl bg-[#127A48]/10 flex items-center justify-center pointer-events-none">
                  <span className="material-symbols-outlined material-symbols-filled text-[#127A48] text-[36px]">
                    precision_manufacturing
                  </span>
                </div>
                <div className="relative z-10 flex flex-col max-w-[78%]">
                  <div className="inline-flex items-center gap-1.5 self-start px-2 py-0.5 rounded-full bg-[#0E6238] text-white text-[10px] font-bold tracking-wider uppercase shadow-xs">
                    CENTRE OF EXCELLENCE
                  </div>
                  <h3 className="text-[16px] lg:text-[20px] text-[#001630] font-bold mt-1.5 leading-snug">
                    Advanced Robotic Joint Surgery
                  </h3>
                  <p className="text-[12px] lg:text-[13px] text-[#546882] mt-0.5 line-clamp-1">
                    Fast-track recovery with cutting-edge robotic knee &amp; hip tech
                  </p>
                </div>
                <div className="relative z-10 flex items-center justify-between pt-1">
                  <button
                    type="button"
                    onClick={() => onNavigate('select-doctor', { specialty: 'Orthopaedics' })}
                    className="inline-flex items-center gap-1 px-3.5 py-1.5 rounded-lg bg-[#001630] text-white text-[12px] font-semibold shadow-sm active:scale-95 transition-transform hover:bg-[#0b2b4e] cursor-pointer"
                  >
                    <span>Consult Surgeon</span>
                    <span className="material-symbols-outlined text-[15px]">arrow_forward</span>
                  </button>
                  <span className="text-[10px] font-medium text-[#546882] tracking-tight">
                    Next-Day Mobility
                  </span>
                </div>
              </div>

              {/* Slide 3: 24x7 Pediatric Emergency & Neonatal ICU */}
              <div
                className={`absolute inset-0 transition-opacity duration-700 ease-in-out flex flex-col justify-between p-4 lg:p-6 bg-gradient-to-br from-[#FFF5F3] via-[#FFF8F6] to-[#FFE3DC] ${
                  slideIndex === 2 ? 'opacity-100 z-10' : 'opacity-0 pointer-events-none z-0'
                }`}
              >
                <div className="absolute -right-6 -bottom-6 w-32 h-32 rounded-full bg-[#C5221F]/10 pointer-events-none blur-sm" />
                <div className="absolute right-4 top-4 w-16 h-16 rounded-2xl bg-[#C5221F]/10 flex items-center justify-center pointer-events-none">
                  <span className="material-symbols-outlined material-symbols-filled text-[#C5221F] text-[36px]">
                    child_care
                  </span>
                </div>
                <div className="relative z-10 flex flex-col max-w-[78%]">
                  <div className="inline-flex items-center gap-1.5 self-start px-2 py-0.5 rounded-full bg-[#C5221F] text-white text-[10px] font-bold tracking-wider uppercase shadow-xs">
                    <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" />
                    ROUND THE CLOCK CARE
                  </div>
                  <h3 className="text-[16px] lg:text-[20px] text-[#001630] font-bold mt-1.5 leading-snug">
                    24x7 Pediatric Emergency &amp; NICU
                  </h3>
                  <p className="text-[12px] lg:text-[13px] text-[#546882] mt-0.5 line-clamp-1">
                    Dedicated pediatric specialists round-the-clock for your little ones
                  </p>
                </div>
                <div className="relative z-10 flex items-center justify-between pt-1">
                  <button
                    type="button"
                    onClick={() => onNavigate('select-doctor', { specialty: 'Paediatrics' })}
                    className="inline-flex items-center gap-1 px-3.5 py-1.5 rounded-lg bg-[#C5221F] text-white text-[12px] font-semibold shadow-sm active:scale-95 transition-transform hover:bg-[#a51b18] cursor-pointer"
                  >
                    <span>Find Specialist</span>
                    <span className="material-symbols-outlined text-[15px]">arrow_forward</span>
                  </button>
                  <span className="text-[10px] font-medium text-[#546882] tracking-tight">
                    Level III NICU
                  </span>
                </div>
              </div>

              {/* Carousel Dot Indicators */}
              <div className="absolute bottom-2.5 right-4 z-20 flex items-center gap-1.5 bg-black/10 backdrop-blur-sm px-2 py-1 rounded-full">
                {[0, 1, 2].map((i) => (
                  <button
                    key={i}
                    type="button"
                    aria-label={`Go to slide ${i + 1}`}
                    onClick={() => setSlideIndex(i)}
                    className={`h-1.5 rounded-full transition-all cursor-pointer ${
                      slideIndex === i ? 'w-3.5 bg-[#125db2]' : 'w-1.5 bg-[#546882]/40'
                    }`}
                  />
                ))}
              </div>
            </div>

          </div>
        </div>

        {/* Section Header */}
        <div className="flex items-center justify-between pt-1">
          <div className="flex items-center gap-2">
            <span className="w-1.5 h-4 rounded-full bg-[#125db2]" />
            <h3 className="text-[16px] text-[#001630] font-bold">Hospital Care Services</h3>
          </div>
        </div>

        {/* Quick Care Services 3-Column (6-Col Desktop) Grid */}
        <div className="grid grid-cols-3 lg:grid-cols-6 gap-2.5 lg:gap-4 w-full">
          {/* 1. Book Appointment */}
          <button
            type="button"
            onClick={() => onNavigate('select-specialty')}
            className="group flex flex-col items-center text-center p-3 lg:p-4 rounded-2xl bg-white shadow-[0_2px_8px_rgba(11,43,78,0.04)] hover:shadow-md transition-all active:scale-95 cursor-pointer"
          >
            <div className="w-14 h-14 rounded-2xl bg-[#EBF3FC] flex items-center justify-center text-[#125db2] relative mb-2.5 group-hover:scale-105 transition-transform">
              <span className="material-symbols-outlined material-symbols-filled text-[28px]">
                calendar_clock
              </span>
              <div className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-[#6ea6ff] flex items-center justify-center">
                <span className="material-symbols-outlined text-[10px] text-white font-bold">add</span>
              </div>
            </div>
            <span className="text-[12px] text-[#001630] font-semibold leading-tight line-clamp-2">
              Book Appointment
            </span>
          </button>

          {/* 2. Book Test/Package */}
          <button
            type="button"
            onClick={() => onNavigate('health-packages')}
            className="group flex flex-col items-center text-center p-3 lg:p-4 rounded-2xl bg-white shadow-[0_2px_8px_rgba(11,43,78,0.04)] hover:shadow-md transition-all active:scale-95 cursor-pointer"
          >
            <div className="w-14 h-14 rounded-2xl bg-[#E8F8F2] flex items-center justify-center text-[#127A48] relative mb-2.5 group-hover:scale-105 transition-transform">
              <span className="material-symbols-outlined material-symbols-filled text-[28px]">biotech</span>
              <div className="absolute -top-1 -right-1 px-1 rounded-full bg-[#127A48] text-white text-[9px] font-bold tracking-tight">
                NABL
              </div>
            </div>
            <span className="text-[12px] text-[#001630] font-semibold leading-tight line-clamp-2">
              Book Test/Package
            </span>
          </button>

          {/* 3. Vital Tracker */}
          <button
            type="button"
            onClick={() => onNavigate('vital-tracker')}
            className="group flex flex-col items-center text-center p-3 lg:p-4 rounded-2xl bg-white shadow-[0_2px_8px_rgba(11,43,78,0.04)] hover:shadow-md transition-all active:scale-95 cursor-pointer"
          >
            <div className="w-14 h-14 rounded-2xl bg-[#FFEAF0] flex items-center justify-center text-[#C5221F] relative mb-2.5 group-hover:scale-105 transition-transform">
              <span className="material-symbols-outlined material-symbols-filled text-[28px]">
                ecg_heart
              </span>
            </div>
            <span className="text-[12px] text-[#001630] font-semibold leading-tight line-clamp-2">
              Vital
              <br />
              Tracker
            </span>
          </button>

          {/* 4. Lab Reports */}
          <button
            type="button"
            onClick={() => onNavigate('clinical-records')}
            className="group flex flex-col items-center text-center p-3 lg:p-4 rounded-2xl bg-white shadow-[0_2px_8px_rgba(11,43,78,0.04)] hover:shadow-md transition-all active:scale-95 cursor-pointer"
          >
            <div className="w-14 h-14 rounded-2xl bg-[#E8F5E9] flex items-center justify-center text-[#2E7D32] relative mb-2.5 group-hover:scale-105 transition-transform">
              <span className="material-symbols-outlined material-symbols-filled text-[28px]">
                description
              </span>
              {!isGuest && newReportsCount > 0 && (
                <div className="absolute -top-1.5 -right-2 px-1.5 py-0.5 rounded-full bg-[#127A48] text-white text-[9px] font-bold tracking-tight shadow-sm flex items-center gap-0.5 ring-2 ring-white">
                  <span className="w-1 h-1 rounded-full bg-white animate-pulse" />
                  <span>{newReportsCount} New</span>
                </div>
              )}
            </div>
            <span className="text-[12px] text-[#001630] font-semibold leading-tight line-clamp-2">
              Lab
              <br />
              Reports
            </span>
          </button>

          {/* 5. In Patient (IP Care) */}
          <button
            type="button"
            onClick={() => onNavigate('ip-care')}
            className="group flex flex-col items-center text-center p-3 lg:p-4 rounded-2xl bg-white shadow-[0_2px_8px_rgba(11,43,78,0.04)] hover:shadow-md transition-all active:scale-95 cursor-pointer"
          >
            <div className="w-14 h-14 rounded-2xl bg-[#EFF3FF] flex items-center justify-center text-[#001630] relative mb-2.5 group-hover:scale-105 transition-transform">
              <span className="material-symbols-outlined material-symbols-filled text-[28px]">bed</span>
            </div>
            <span className="text-[12px] text-[#001630] font-semibold leading-tight line-clamp-2">
              In Patient (IP Care)
            </span>
          </button>

          {/* 6. More Services */}
          <button
            type="button"
            onClick={onOpenDrawer}
            className="group flex flex-col items-center text-center p-3 lg:p-4 rounded-2xl bg-white shadow-[0_2px_8px_rgba(11,43,78,0.04)] hover:shadow-md transition-all active:scale-95 cursor-pointer"
          >
            <div className="w-14 h-14 rounded-2xl bg-[#FFF4E5] flex items-center justify-center text-[#B45309] relative mb-2.5 group-hover:scale-105 transition-transform">
              <span className="material-symbols-outlined material-symbols-filled text-[28px]">apps</span>
            </div>
            <span className="text-[12px] text-[#001630] font-semibold leading-tight line-clamp-2">
              More
              <br />
              Services
            </span>
          </button>
        </div>

      </main>

      {/* Switch Patient / Family Profile Modal */}
      {showPatientSwitcher && (
        <div
          onClick={() => setShowPatientSwitcher(false)}
          className="fixed inset-0 z-[90] flex items-end sm:items-center justify-center bg-[#001630]/50 backdrop-blur-sm p-0 sm:p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md max-h-[85vh] flex flex-col bg-white rounded-t-3xl sm:rounded-3xl p-5 pb-6 sm:pb-5 shadow-2xl"
          >
            <div className="flex items-center justify-between pb-3 border-b border-[#D8E3EF] shrink-0">
              <div>
                <h3 className="text-[16px] font-bold text-[#001630]">Switch Patient Profile</h3>
                <p className="text-[12px] text-[#546882]">
                  Manage appointments &amp; records for linked family members
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowPatientSwitcher(false)}
                className="w-8 h-8 rounded-full bg-[#eff3ff] flex items-center justify-center text-[#546882] cursor-pointer"
              >
                <span className="material-symbols-outlined text-[18px]">close</span>
              </button>
            </div>
            <div className="space-y-2.5 my-4 overflow-y-auto flex-1 min-h-0">
              {allPatients.map((p) => {
                const selected = p.id === activePatient.id;
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => {
                      onSwitchPatient(p.id);
                      setShowPatientSwitcher(false);
                      onNotify(`Switched active profile to ${p.name}`);
                    }}
                    className={`w-full text-left p-3 rounded-2xl flex items-center justify-between border transition-all cursor-pointer ${
                      selected
                        ? 'bg-[#EBF3FC] border-[#125db2] ring-1 ring-[#125db2]'
                        : 'bg-white border-[#D8E3EF] hover:bg-[#F5F8FC]'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <SafeImage
                        src={p.avatarUrl}
                        alt={p.name}
                        className="w-11 h-11 rounded-xl object-cover shrink-0"
                      />
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <span className="text-[14px] font-bold text-[#001630] truncate">{p.name}</span>
                          <span className="px-1.5 py-0.5 rounded bg-[#125db2]/10 text-[#125db2] text-[10px] font-bold">
                            {p.relation}
                          </span>
                        </div>
                        <p className="text-[11.5px] text-[#546882] font-mono">
                          {p.uhid} • {p.age} Yrs / {p.gender}
                        </p>
                      </div>
                    </div>
                    {selected && (
                      <span className="material-symbols-outlined material-symbols-filled text-[#125db2] text-[20px]">
                        check_circle
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
            <button
              type="button"
              onClick={() => {
                setShowPatientSwitcher(false);
                onNavigate('family-members');
              }}
              className="w-full h-11 rounded-xl bg-[#001630] hover:bg-[#125db2] text-white font-semibold text-[13.5px] flex items-center justify-center gap-2 shadow-sm active:scale-[0.99] transition-all shrink-0 cursor-pointer"
            >
              <span className="material-symbols-outlined text-[18px]">person_add</span>
              <span>Add New Member</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
