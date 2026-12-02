import React, { useMemo, useState } from 'react';
import { PatientProfile } from '../types';

type DiagnosticCategory = 'all' | 'test' | 'profile' | 'packages';
type CollectionType = 'home' | 'hospital';
type FilterMode = 'default' | 'no-fasting' | 'home-collection' | 'price-low';

interface DiagnosticItem {
  id: string;
  category: Exclude<DiagnosticCategory, 'all'>;
  tagLabel: string;
  tagStyle: 'amber' | 'indigo' | 'blue';
  parametersCount: number;
  title: string;
  subtitle: string;
  homeCollection: boolean;
  noFastingRequired: boolean;
  fastingLabel?: string;
  reportTime: string;
  offerPrice: number;
  originalPrice: number;
  discountBadge?: string;
  footnote: string;
}

const DIAGNOSTIC_ITEMS: DiagnosticItem[] = [
  {
    id: 'pkg-executive',
    category: 'packages',
    tagLabel: 'POPULAR PACKAGE',
    tagStyle: 'amber',
    parametersCount: 78,
    title: 'Woodlands Executive Full Body Checkup',
    subtitle: 'Includes CBC, Lipid, LFT, KFT, Thyroid, HbA1c',
    homeCollection: true,
    noFastingRequired: false,
    fastingLabel: '10 hr Fasting',
    reportTime: 'Report in 24 hrs',
    offerPrice: 2499,
    originalPrice: 4200,
    discountBadge: '40% OFF',
    footnote: 'Doctor review included',
  },
  {
    id: 'prof-lipid',
    category: 'profile',
    tagLabel: 'FULL PROFILE',
    tagStyle: 'indigo',
    parametersCount: 14,
    title: 'Comprehensive Lipid & Cardiac Profile',
    subtitle: 'Cholesterol, HDL, LDL, Triglycerides, hs-CRP',
    homeCollection: true,
    noFastingRequired: false,
    reportTime: 'Report in 6 hrs',
    offerPrice: 850,
    originalPrice: 1200,
    footnote: '10 hrs overnight fasting',
  },
  {
    id: 'test-hba1c',
    category: 'test',
    tagLabel: 'LAB TEST',
    tagStyle: 'blue',
    parametersCount: 2,
    title: 'HbA1c (Glycated Hemoglobin)',
    subtitle: '3-month average blood glucose & eAG...',
    homeCollection: true,
    noFastingRequired: true,
    reportTime: 'Report in 4 hrs',
    offerPrice: 450,
    originalPrice: 600,
    footnote: 'EDTA Blood Sample',
  },
  {
    id: 'prof-thyroid',
    category: 'profile',
    tagLabel: 'FULL PROFILE',
    tagStyle: 'indigo',
    parametersCount: 8,
    title: 'Complete Thyroid & Metabolic Profile',
    subtitle: 'TSH, Free T3, Free T4, Vitamin B12 & Fasting',
    homeCollection: true,
    noFastingRequired: false,
    reportTime: 'Report in 8 hrs',
    offerPrice: 699,
    originalPrice: 1050,
    footnote: 'Morning sample preferred',
  },
  {
    id: 'pkg-senior',
    category: 'packages',
    tagLabel: 'SENIOR CARE',
    tagStyle: 'amber',
    parametersCount: 86,
    title: 'Senior Citizen Cardiac & Wellness Package',
    subtitle: 'ECG, Cardiac Markers, Bone Health, Vitamin...',
    homeCollection: true,
    noFastingRequired: false,
    reportTime: 'Report in 24 hrs',
    offerPrice: 3199,
    originalPrice: 5400,
    discountBadge: '41% OFF',
    footnote: 'Priority lab processing',
  },
  {
    id: 'test-cbc',
    category: 'test',
    tagLabel: 'LAB TEST',
    tagStyle: 'blue',
    parametersCount: 24,
    title: 'Complete Blood Count (CBC)',
    subtitle: 'Hemoglobin, RBC, WBC, Platelets &...',
    homeCollection: true,
    noFastingRequired: true,
    reportTime: 'Report in 3 hrs',
    offerPrice: 320,
    originalPrice: 450,
    footnote: 'NABL Automated Hematology',
  },
];

const SLOT_DATES = [
  { id: 'd1', day: 'Today', date: '24 Oct' },
  { id: 'd2', day: 'Tomorrow', date: '25 Oct' },
  { id: 'd3', day: 'Sat', date: '26 Oct' },
  { id: 'd4', day: 'Sun', date: '27 Oct' },
];

const SLOT_TIMES = [
  '06:30 AM – 07:30 AM',
  '07:30 AM – 08:30 AM',
  '08:30 AM – 09:30 AM',
  '10:00 AM – 11:00 AM',
];

interface BookTestPackagesScreenProps {
  isGuest?: boolean;
  patient: PatientProfile;
  campus: string;
  onBack: () => void;
  onBookPackage: (title: string, price: number) => void;
  onPromptLogin: (title: string, message: string, returnScreen?: 'health-packages') => void;
}

export function BookTestPackagesScreen({
  isGuest = false,
  patient,
  campus,
  onBack,
  onBookPackage,
  onPromptLogin,
}: BookTestPackagesScreenProps) {
  const [collectionType, setCollectionType] = useState<CollectionType>('home');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState<DiagnosticCategory>('all');
  const [filterMode, setFilterMode] = useState<FilterMode>('default');
  const [showFilterMenu, setShowFilterMenu] = useState(false);
  const [selectedIds, setSelectedIds] = useState<string[]>(['pkg-executive']);
  const [showSlotSheet, setShowSlotSheet] = useState(false);
  const [selectedDate, setSelectedDate] = useState(SLOT_DATES[1].id);
  const [selectedTime, setSelectedTime] = useState(SLOT_TIMES[1]);

  const campusShort = campus.split(',')[0] || 'Alipore';

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    let list = DIAGNOSTIC_ITEMS.filter((item) => {
      if (activeTab !== 'all' && item.category !== activeTab) return false;
      if (filterMode === 'no-fasting' && !item.noFastingRequired) return false;
      if (filterMode === 'home-collection' && !item.homeCollection) return false;
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        item.subtitle.toLowerCase().includes(q) ||
        item.tagLabel.toLowerCase().includes(q)
      );
    });
    if (filterMode === 'price-low') {
      list = [...list].sort((a, b) => a.offerPrice - b.offerPrice);
    }
    return list;
  }, [activeTab, filterMode, searchQuery]);

  const selectedItems = useMemo(
    () => DIAGNOSTIC_ITEMS.filter((item) => selectedIds.includes(item.id)),
    [selectedIds]
  );

  const totalAmount = useMemo(
    () => selectedItems.reduce((sum, item) => sum + item.offerPrice, 0),
    [selectedItems]
  );

  const toggleSelect = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const selectionSummaryLabel = useMemo(() => {
    if (selectedItems.length === 0) return 'No Test Selected';
    if (selectedItems.length === 1) {
      const cat = selectedItems[0].category;
      if (cat === 'packages') return '1 Package Selected';
      if (cat === 'profile') return '1 Profile Selected';
      return '1 Test Selected';
    }
    const allPackages = selectedItems.every((i) => i.category === 'packages');
    const allTests = selectedItems.every((i) => i.category === 'test');
    if (allPackages) return `${selectedItems.length} Packages Selected`;
    if (allTests) return `${selectedItems.length} Tests Selected`;
    return `${selectedItems.length} Items Selected`;
  }, [selectedItems]);

  const handleScheduleClick = () => {
    if (selectedItems.length === 0) return;
    if (isGuest) {
      onPromptLogin(
        'Sign In to Schedule Lab Slot',
        `Log in or register to schedule your ${
          collectionType === 'home' ? 'home sample collection' : 'Alipore Lab visit'
        } for ${selectedItems.length === 1 ? selectedItems[0].title : `${selectedItems.length} selected tests & packages`}.`,
        'health-packages'
      );
      return;
    }
    setShowSlotSheet(true);
  };

  const handleConfirmSlotBooking = () => {
    const dateObj = SLOT_DATES.find((d) => d.id === selectedDate) ?? SLOT_DATES[1];
    const visitMode = collectionType === 'home' ? 'Home Visit' : `${campusShort} Lab`;
    const bookingTitle =
      selectedItems.length === 1
        ? `${selectedItems[0].title} (${visitMode} • ${dateObj.date})`
        : `${selectedItems.length} Lab Tests & Packages (${visitMode} • ${dateObj.date})`;
    onBookPackage(bookingTitle, totalAmount);
    setShowSlotSheet(false);
  };

  const renderCategoryIcon = (category: Exclude<DiagnosticCategory, 'all'>) => {
    if (category === 'packages') {
      return (
        <div className="w-11 h-11 rounded-2xl bg-[#FFF7E6] border border-[#FDE68A]/80 text-[#D97706] flex items-center justify-center shrink-0">
          <span className="material-symbols-outlined text-[22px]">inventory_2</span>
        </div>
      );
    }
    if (category === 'profile') {
      return (
        <div className="w-11 h-11 rounded-2xl bg-[#EEF0FF] border border-[#DCE1FF] text-[#4F46E5] flex items-center justify-center shrink-0">
          <span className="material-symbols-outlined text-[22px]">monitor_heart</span>
        </div>
      );
    }
    return (
      <div className="w-11 h-11 rounded-2xl bg-[#EAF3FF] border border-[#D3E6FF] text-[#1D63B8] flex items-center justify-center shrink-0">
        <span className="material-symbols-outlined text-[22px]">science</span>
      </div>
    );
  };

  const tagClasses = (style: DiagnosticItem['tagStyle']) => {
    if (style === 'amber') return 'bg-[#FEF3C7] text-[#B45309]';
    if (style === 'indigo') return 'bg-[#EEF0FF] text-[#4F46E5]';
    return 'bg-[#EAF3FF] text-[#1D63B8]';
  };

  return (
    <div className="min-h-screen bg-[#F4F7FB] text-[#0D1B2A] flex flex-col pb-28">
      {/* Top Sticky App Header */}
      <header className="sticky top-0 inset-x-0 z-40 bg-white border-b border-[#E5ECF4]/80">
        <div className="max-w-3xl mx-auto h-14 px-4 flex items-center gap-3">
          <button
            type="button"
            aria-label="Go back"
            onClick={onBack}
            className="w-9 h-9 -ml-1 rounded-full flex items-center justify-center text-[#0D1B2A] hover:bg-[#EFF4FA] active:scale-95 transition-all cursor-pointer"
          >
            <span className="material-symbols-outlined text-[22px]">arrow_back</span>
          </button>
          <h1 className="text-[17px] font-bold text-[#0D1B2A] tracking-tight">
            Book Test &amp; Packages
          </h1>
        </div>
      </header>

      {/* Top Section: Title, Collection Type, Search & Category Tabs */}
      <div className="w-full max-w-3xl mx-auto">
        <div className="px-4 pt-4 pb-3 space-y-3.5">
          {/* Diagnostics & Lab Heading + NABL Badge */}
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-[21px] font-extrabold text-[#0D1B2A] tracking-tight">
              Diagnostics &amp; Lab
            </h2>
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#E3F6F0] text-[#046C4E] text-[11px] font-bold whitespace-nowrap">
              <span className="material-symbols-outlined material-symbols-filled text-[14px]">
                verified
              </span>
              <span>NABL Lab • {campusShort}</span>
            </span>
          </div>

          {/* Sample Collection Type Card */}
          <div className="bg-white rounded-2xl p-3.5 shadow-[0_2px_10px_rgba(11,43,78,0.05)] border border-[#E5ECF4]">
            <div className="flex items-center justify-between gap-2 mb-2.5">
              <div className="flex items-center gap-1.5">
                <span className="material-symbols-outlined text-[18px] text-[#046C4E]">
                  biotech
                </span>
                <span className="text-[13.5px] font-bold text-[#0D1B2A]">
                  Sample Collection Type
                </span>
              </div>
              <span className="px-2.5 py-0.5 rounded-full bg-[#EAF3FF] text-[#1D63B8] text-[11px] font-semibold">
                2 Options
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              {/* Home Visit Option */}
              <button
                type="button"
                onClick={() => setCollectionType('home')}
                className={`rounded-xl p-2.5 flex items-center justify-between gap-2 text-left transition-all cursor-pointer ${
                  collectionType === 'home'
                    ? 'bg-[#EFFAF5] border-[1.5px] border-[#057A55] shadow-xs'
                    : 'bg-[#F8FAFC] border border-[#E2E8F0] hover:bg-[#F1F5F9]'
                }`}
              >
                <div className="flex items-center gap-2 min-w-0">
                  <div
                    className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ${
                      collectionType === 'home'
                        ? 'bg-[#057A55] text-white'
                        : 'bg-[#E6F7EF] text-[#057A55]'
                    }`}
                  >
                    <span className="material-symbols-outlined text-[20px]">home_health</span>
                  </div>
                  <div className="min-w-0">
                    <p className="text-[12.5px] font-bold text-[#0D1B2A] leading-tight truncate">
                      Home Visit
                    </p>
                    <p className="text-[10.5px] font-semibold text-[#057A55] mt-0.5 truncate">
                      Free &gt; ₹500
                    </p>
                  </div>
                </div>
                {collectionType === 'home' && (
                  <span className="material-symbols-outlined material-symbols-filled text-[#057A55] text-[18px] shrink-0">
                    check_circle
                  </span>
                )}
              </button>

              {/* Hospital Visit Option */}
              <button
                type="button"
                onClick={() => setCollectionType('hospital')}
                className={`rounded-xl p-2.5 flex items-center justify-between gap-2 text-left transition-all cursor-pointer ${
                  collectionType === 'hospital'
                    ? 'bg-[#EFF6FF] border-[1.5px] border-[#1D63B8] shadow-xs'
                    : 'bg-[#F8FAFC] border border-[#E2E8F0] hover:bg-[#F1F5F9]'
                }`}
              >
                <div className="flex items-center gap-2 min-w-0">
                  <div
                    className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ${
                      collectionType === 'hospital'
                        ? 'bg-[#1D63B8] text-white'
                        : 'bg-[#EBF3FC] text-[#1D63B8]'
                    }`}
                  >
                    <span className="material-symbols-outlined text-[20px]">domain</span>
                  </div>
                  <div className="min-w-0">
                    <p className="text-[12.5px] font-bold text-[#0D1B2A] leading-tight truncate">
                      Hospital Visit
                    </p>
                    <p className="text-[10.5px] font-semibold text-[#1D63B8] mt-0.5 truncate">
                      {campusShort} Lab
                    </p>
                  </div>
                </div>
                {collectionType === 'hospital' && (
                  <span className="material-symbols-outlined material-symbols-filled text-[#1D63B8] text-[18px] shrink-0">
                    check_circle
                  </span>
                )}
              </button>
            </div>
          </div>

          {/* Search & Filter Input */}
          <div className="relative">
            <div className="flex items-center h-12 rounded-2xl bg-white border border-[#94A3B8]/60 focus-within:border-[#057A55] focus-within:ring-2 focus-within:ring-[#057A55]/15 px-3.5 gap-2.5 shadow-xs transition-all">
              <span className="material-symbols-outlined text-[20px] text-[#334155]">search</span>
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search tests, profiles, packages..."
                className="flex-1 bg-transparent text-[13.5px] font-medium text-[#0D1B2A] placeholder:text-[#64748B] focus:outline-none min-w-0"
              />
              {searchQuery && (
                <button
                  type="button"
                  aria-label="Clear search"
                  onClick={() => setSearchQuery('')}
                  className="text-[#64748B] hover:text-[#0D1B2A] cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[18px]">close</span>
                </button>
              )}
              <button
                type="button"
                aria-label="Filter tests"
                onClick={() => setShowFilterMenu((v) => !v)}
                className={`w-8 h-8 rounded-lg flex items-center justify-center transition-colors shrink-0 cursor-pointer ${
                  filterMode !== 'default'
                    ? 'bg-[#1D63B8] text-white'
                    : 'bg-[#EAF3FF] text-[#1D63B8] hover:bg-[#dcebfa]'
                }`}
              >
                <span className="material-symbols-outlined text-[18px]">tune</span>
              </button>
            </div>

            {showFilterMenu && (
              <>
                <div className="fixed inset-0 z-20" onClick={() => setShowFilterMenu(false)} />
                <div className="absolute right-0 mt-1.5 w-52 bg-white rounded-2xl shadow-xl border border-[#E2E8F0] py-1.5 z-30">
                  {[
                    { id: 'default' as FilterMode, label: 'Recommended Order' },
                    { id: 'no-fasting' as FilterMode, label: 'No Fasting Required' },
                    { id: 'home-collection' as FilterMode, label: 'Home Collection Ready' },
                    { id: 'price-low' as FilterMode, label: 'Price: Low to High' },
                  ].map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => {
                        setFilterMode(opt.id);
                        setShowFilterMenu(false);
                      }}
                      className={`w-full text-left px-3.5 py-2 text-[12.5px] font-semibold flex items-center justify-between hover:bg-[#F4F7FB] cursor-pointer ${
                        filterMode === opt.id ? 'text-[#057A55] bg-[#EFFAF5]' : 'text-[#0D1B2A]'
                      }`}
                    >
                      <span>{opt.label}</span>
                      {filterMode === opt.id && (
                        <span className="material-symbols-outlined text-[16px]">check</span>
                      )}
                    </button>
                  ))}
                </div>
              </>
            )}
          </div>
        </div>

        {/* Category Tabs Bar */}
        <div className="px-4 pt-2 bg-gradient-to-r from-[#EEF4FB] via-[#F1F3FC] to-[#FCEEEB]">
          <div className="grid grid-cols-4 gap-1">
            {[
              { id: 'all' as DiagnosticCategory, label: 'All', icon: 'biotech', color: 'text-[#046C4E]' },
              { id: 'test' as DiagnosticCategory, label: 'Test', icon: 'science', color: 'text-[#1D63B8]' },
              { id: 'profile' as DiagnosticCategory, label: 'Full Profile', icon: 'monitor_heart', color: 'text-[#4F46E5]' },
              { id: 'packages' as DiagnosticCategory, label: 'Packages', icon: 'inventory_2', color: 'text-[#D97706]' },
            ].map((tab) => {
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`relative pt-2.5 pb-2 px-1 flex flex-col items-center justify-center gap-1 rounded-t-2xl transition-all cursor-pointer ${
                    active ? 'bg-white shadow-[0_-2px_10px_rgba(11,43,78,0.04)]' : 'bg-transparent hover:bg-white/40'
                  }`}
                >
                  <span className={`material-symbols-outlined text-[21px] ${tab.color}`}>
                    {tab.icon}
                  </span>
                  <span
                    className={`text-[11.5px] leading-tight whitespace-nowrap ${
                      active ? 'font-bold text-[#0D1B2A]' : 'font-medium text-[#475569]'
                    }`}
                  >
                    {tab.label}
                  </span>
                  <span
                    className={`h-[2.5px] w-5 rounded-full mt-0.5 transition-opacity ${
                      active ? 'bg-[#D93025] opacity-100' : 'opacity-0'
                    }`}
                  />
                </button>
              );
            })}
          </div>
        </div>

        {/* Listing Area */}
        <main className="px-4 pt-4 space-y-3.5">
          {/* Count & Same-day Reports Row */}
          <div className="flex items-center justify-between gap-2">
            <p className="text-[12.5px] font-medium text-[#475569]">
              Showing {filteredItems.length}{' '}
              {filteredItems.length === 1 ? 'Test & Package' : 'Tests & Packages'}
            </p>
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#E3F6F0] text-[#046C4E] text-[11px] font-semibold">
              <span className="material-symbols-outlined text-[14px]">bolt</span>
              <span>Same-day Reports</span>
            </span>
          </div>

          {filteredItems.length === 0 ? (
            <div className="bg-white rounded-2xl p-8 text-center border border-[#E5ECF4] shadow-xs">
              <span className="material-symbols-outlined text-[36px] text-[#94A3B8]">
                search_off
              </span>
              <p className="text-[14.5px] font-bold text-[#0D1B2A] mt-2">
                No matching tests or packages found
              </p>
              <p className="text-[12.5px] text-[#64748B] mt-1">
                Try clearing your search or switching category tabs.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setActiveTab('all');
                  setFilterMode('default');
                }}
                className="mt-3 h-9 px-4 rounded-xl bg-[#00695C] text-white text-[12.5px] font-semibold cursor-pointer"
              >
                Reset Filters
              </button>
            </div>
          ) : (
            <div className="space-y-3.5">
              {filteredItems.map((item) => {
                const isAdded = selectedIds.includes(item.id);
                return (
                  <article
                    key={item.id}
                    className="bg-white rounded-2xl p-4 shadow-[0_2px_12px_rgba(11,43,78,0.05)] border border-[#E5ECF4]/90 space-y-3"
                  >
                    {/* Top Row: Icon + Badges + Title + Subtitle */}
                    <div className="flex items-start gap-3">
                      {renderCategoryIcon(item.category)}
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center flex-wrap gap-1.5">
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wide ${tagClasses(
                              item.tagStyle
                            )}`}
                          >
                            {item.tagLabel}
                          </span>
                          <span className="px-2 py-0.5 rounded-full bg-[#EEF2F7] text-[#475569] text-[10.5px] font-semibold">
                            {item.parametersCount} Parameters
                          </span>
                        </div>
                        <h3 className="text-[15.5px] font-bold text-[#0D1B2A] leading-snug mt-1.5">
                          {item.title}
                        </h3>
                        <p className="text-[12px] text-[#64748B] mt-0.5 line-clamp-1">
                          {item.subtitle}
                        </p>
                      </div>
                    </div>

                    {/* Feature Chips */}
                    <div className="flex items-center flex-wrap gap-2">
                      {item.noFastingRequired ? (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#E6F7EF] text-[#046C4E] text-[11px] font-semibold">
                          <span className="material-symbols-outlined text-[13px]">check_circle</span>
                          <span>No Fasting Required</span>
                        </span>
                      ) : (
                        item.homeCollection && (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#E6F7EF] text-[#046C4E] text-[11px] font-semibold">
                            <span className="material-symbols-outlined text-[13px]">
                              home_health
                            </span>
                            <span>Home Collection</span>
                          </span>
                        )
                      )}

                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#EAF3FF] text-[#1D63B8] text-[11px] font-semibold">
                        <span className="material-symbols-outlined text-[13px]">schedule</span>
                        <span>{item.reportTime}</span>
                      </span>

                      {item.fastingLabel && (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#FFF1E6] text-[#C2410C] text-[11px] font-semibold">
                          <span className="material-symbols-outlined text-[13px]">restaurant</span>
                          <span>{item.fastingLabel}</span>
                        </span>
                      )}
                    </div>

                    {/* Price & Add/Added Action Box */}
                    <div className="rounded-xl bg-[#F4F8FB] px-3.5 py-3 flex items-center justify-between gap-3">
                      <div className="min-w-0">
                        <div className="flex items-center flex-wrap gap-1.5">
                          <span className="text-[18px] font-extrabold text-[#005A52] tabular-nums leading-none">
                            ₹{item.offerPrice.toLocaleString('en-IN')}
                          </span>
                          <span className="text-[12px] font-medium text-[#64748B] line-through tabular-nums">
                            ₹{item.originalPrice.toLocaleString('en-IN')}
                          </span>
                          {item.discountBadge && (
                            <span className="px-2 py-0.5 rounded-full bg-[#057A55] text-white text-[9.5px] font-bold tracking-wide">
                              {item.discountBadge}
                            </span>
                          )}
                        </div>
                        <p className="text-[11px] text-[#64748B] font-medium mt-1">
                          {item.footnote}
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={() => toggleSelect(item.id)}
                        className={`h-9 min-w-[92px] px-3.5 rounded-xl text-[13px] font-semibold flex items-center justify-center gap-1 transition-all active:scale-95 shrink-0 cursor-pointer ${
                          isAdded
                            ? 'bg-[#B2F2E2] text-[#065F46] hover:bg-[#9BEAD7]'
                            : 'bg-[#00695C] hover:bg-[#00554A] text-white shadow-xs'
                        }`}
                      >
                        <span className="material-symbols-outlined text-[16px] font-bold">
                          {isAdded ? 'check' : 'add'}
                        </span>
                        <span>{isAdded ? 'Added' : 'Add'}</span>
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </main>
      </div>

      {/* Sticky Bottom Summary & Schedule Slot Bar */}
      <div className="fixed bottom-0 inset-x-0 z-40 bg-white border-t border-[#E5ECF4] shadow-[0_-4px_20px_rgba(11,43,78,0.08)]">
        <div className="max-w-3xl mx-auto px-4 py-3 flex items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="text-[12px] font-medium text-[#475569] truncate">
              {selectionSummaryLabel}
            </p>
            <p className="text-[18px] font-extrabold text-[#0D1B2A] tabular-nums leading-tight">
              ₹{totalAmount.toLocaleString('en-IN')}
            </p>
          </div>
          <button
            type="button"
            disabled={selectedItems.length === 0}
            onClick={handleScheduleClick}
            className={`h-11 px-5 rounded-xl font-semibold text-[14px] flex items-center justify-center gap-2 shadow-sm transition-all shrink-0 ${
              selectedItems.length === 0
                ? 'bg-[#CBD5E1] text-white cursor-not-allowed'
                : 'bg-[#00695C] hover:bg-[#00554A] text-white active:scale-[0.98] cursor-pointer'
            }`}
          >
            <span>Schedule Slot</span>
            <span className="material-symbols-outlined text-[18px]">arrow_forward</span>
          </button>
        </div>
      </div>

      {/* Schedule Sample Collection Slot Modal */}
      {showSlotSheet && (
        <div
          onClick={() => setShowSlotSheet(false)}
          className="fixed inset-0 z-[90] flex items-end sm:items-center justify-center bg-[#001630]/55 backdrop-blur-sm p-0 sm:p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md max-h-[88vh] flex flex-col bg-white rounded-t-3xl sm:rounded-3xl p-5 shadow-2xl"
          >
            <div className="flex items-center justify-between pb-3 border-b border-[#E5ECF4]">
              <div>
                <h3 className="text-[16px] font-bold text-[#0D1B2A]">
                  Schedule Sample Collection
                </h3>
                <p className="text-[12px] text-[#64748B]">
                  {collectionType === 'home'
                    ? `Home Phlebotomist Visit • ${patient.name}`
                    : `${campusShort} NABL Lab • ${patient.name}`}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowSlotSheet(false)}
                className="w-8 h-8 rounded-full bg-[#EFF4FA] flex items-center justify-center text-[#475569] cursor-pointer"
              >
                <span className="material-symbols-outlined text-[18px]">close</span>
              </button>
            </div>

            <div className="py-4 space-y-4 overflow-y-auto flex-1 min-h-0">
              {/* Selected Items Summary */}
              <div className="rounded-xl bg-[#F4F8FB] p-3 space-y-1.5 border border-[#E5ECF4]">
                <p className="text-[11px] font-bold uppercase tracking-wider text-[#64748B]">
                  Selected ({selectedItems.length})
                </p>
                {selectedItems.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center justify-between gap-2 text-[12.5px]"
                  >
                    <span className="font-semibold text-[#0D1B2A] truncate">{item.title}</span>
                    <span className="font-bold text-[#005A52] tabular-nums shrink-0">
                      ₹{item.offerPrice.toLocaleString('en-IN')}
                    </span>
                  </div>
                ))}
              </div>

              {/* Date Picker */}
              <div>
                <p className="text-[12.5px] font-bold text-[#0D1B2A] mb-2">Choose Date</p>
                <div className="grid grid-cols-4 gap-2">
                  {SLOT_DATES.map((d) => {
                    const active = selectedDate === d.id;
                    return (
                      <button
                        key={d.id}
                        type="button"
                        onClick={() => setSelectedDate(d.id)}
                        className={`py-2 px-1 rounded-xl border text-center transition-all cursor-pointer ${
                          active
                            ? 'bg-[#00695C] text-white border-[#00695C] shadow-xs'
                            : 'bg-[#F8FAFC] text-[#0D1B2A] border-[#E2E8F0] hover:bg-[#EFFAF5]'
                        }`}
                      >
                        <span className="block text-[10.5px] opacity-85">{d.day}</span>
                        <span className="block text-[12.5px] font-bold mt-0.5">{d.date}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Time Slot Picker */}
              <div>
                <p className="text-[12.5px] font-bold text-[#0D1B2A] mb-2">Preferred Time Slot</p>
                <div className="grid grid-cols-2 gap-2">
                  {SLOT_TIMES.map((slot) => {
                    const active = selectedTime === slot;
                    return (
                      <button
                        key={slot}
                        type="button"
                        onClick={() => setSelectedTime(slot)}
                        className={`py-2.5 px-2.5 rounded-xl border text-[12px] font-semibold transition-all cursor-pointer ${
                          active
                            ? 'bg-[#EFFAF5] text-[#046C4E] border-[#057A55] ring-1 ring-[#057A55]'
                            : 'bg-white text-[#334155] border-[#E2E8F0] hover:bg-[#F8FAFC]'
                        }`}
                      >
                        {slot}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={handleConfirmSlotBooking}
              className="w-full h-11 rounded-xl bg-[#00695C] hover:bg-[#00554A] text-white text-[14px] font-semibold flex items-center justify-center gap-2 shadow-sm active:scale-[0.98] transition-all cursor-pointer"
            >
              <span>Confirm &amp; Pay ₹{totalAmount.toLocaleString('en-IN')}</span>
              <span className="material-symbols-outlined text-[18px]">check_circle</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
