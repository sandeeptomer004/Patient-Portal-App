import React, { useState } from 'react';
import { HEALTH_PACKAGES } from '../data/hospitalData';
import {
  AppScreen,
  AppointmentRecord,
  LabReportItem,
  PatientProfile,
  PrescriptionItem,
  VitalEntry,
  WalletTransaction,
} from '../types';
import { BrandWordmark, SafeImage } from './BrandMark';

function SubViewHeader({
  title,
  onBack,
  onOpenDrawer,
  patient,
}: {
  title: string;
  onBack: () => void;
  onOpenDrawer: () => void;
  patient: PatientProfile;
}) {
  return (
    <header className="sticky top-0 inset-x-0 z-40 bg-[#f9f9ff]/90 backdrop-blur-xl shadow-[0_1px_8px_rgba(11,43,78,0.04)]">
      <div className="max-w-6xl mx-auto h-16 px-5 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <button
            type="button"
            aria-label="Go back"
            onClick={onBack}
            className="w-10 h-10 -ml-1 rounded-full flex items-center justify-center text-[#001630] hover:bg-[#EBF3FC] active:scale-95 transition-all cursor-pointer"
          >
            <span className="material-symbols-outlined text-[22px]">arrow_back</span>
          </button>
          <h1 className="text-[17px] font-bold text-[#001630] truncate">{title}</h1>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            aria-label="Open menu"
            onClick={onOpenDrawer}
            className="w-9 h-9 rounded-full bg-[#eff3ff] flex items-center justify-center text-[#001630] cursor-pointer"
          >
            <span className="material-symbols-outlined text-[20px]">menu</span>
          </button>
          <SafeImage
            src={patient.avatarUrl}
            alt={patient.name}
            className="w-8 h-8 rounded-full object-cover ring-1 ring-[#D8E3EF]"
          />
        </div>
      </div>
    </header>
  );
}

/* 1. Bookings Hub */
export function BookingsHubView({
  patient,
  appointments,
  onBack,
  onOpenDrawer,
  onViewPass,
  onCancelAppointment,
  onBookNew,
}: {
  patient: PatientProfile;
  appointments: AppointmentRecord[];
  onBack: () => void;
  onOpenDrawer: () => void;
  onViewPass: (apt: AppointmentRecord) => void;
  onCancelAppointment: (id: string) => void;
  onBookNew: () => void;
}) {
  const [tab, setTab] = useState<'upcoming' | 'past'>('upcoming');
  const filtered = appointments.filter((a) =>
    tab === 'upcoming' ? a.status === 'Confirmed' : a.status !== 'Confirmed'
  );

  return (
    <div className="min-h-screen bg-[#f9f9ff] text-[#0b1c31] flex flex-col pb-28">
      <SubViewHeader
        title="My Appointments"
        onBack={onBack}
        onOpenDrawer={onOpenDrawer}
        patient={patient}
      />

      <main className="flex-1 w-full max-w-4xl mx-auto px-5 pt-4 space-y-4">
        <div className="flex items-center justify-between gap-3 flex-wrap">
          <div className="inline-flex p-1 bg-[#eff3ff] rounded-xl">
            <button
              type="button"
              onClick={() => setTab('upcoming')}
              className={`px-4 py-2 rounded-lg text-[13px] font-semibold transition-all cursor-pointer ${
                tab === 'upcoming' ? 'bg-white text-[#001630] shadow-xs' : 'text-[#546882]'
              }`}
            >
              Upcoming ({appointments.filter((a) => a.status === 'Confirmed').length})
            </button>
            <button
              type="button"
              onClick={() => setTab('past')}
              className={`px-4 py-2 rounded-lg text-[13px] font-semibold transition-all cursor-pointer ${
                tab === 'past' ? 'bg-white text-[#001630] shadow-xs' : 'text-[#546882]'
              }`}
            >
              Past / Cancelled ({appointments.filter((a) => a.status !== 'Confirmed').length})
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filtered.map((apt) => (
            <div
              key={apt.id}
              className="bg-white rounded-2xl p-4 shadow-sm border border-[#D8E3EF]/80 flex flex-col gap-3"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-3 min-w-0">
                  <SafeImage
                    src={apt.doctor.photoUrl}
                    alt={apt.doctor.name}
                    className="w-12 h-12 rounded-xl object-cover shrink-0"
                  />
                  <div className="min-w-0">
                    <h3 className="text-[15px] font-bold text-[#001630] truncate">
                      {apt.doctor.name}
                    </h3>
                    <p className="text-[12px] text-[#546882] truncate">
                      {apt.doctor.specialty} • {apt.mode === 'opd' ? 'OPD Visit' : 'Video Consult'}
                    </p>
                  </div>
                </div>
                <span
                  className={`px-2 py-0.5 rounded-full text-[11px] font-bold shrink-0 ${
                    apt.status === 'Confirmed'
                      ? 'bg-[#127A48]/10 text-[#127A48]'
                      : 'bg-slate-100 text-slate-600'
                  }`}
                >
                  {apt.status}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-2 bg-[#F5F8FC] rounded-xl p-3 text-[12px]">
                <div>
                  <span className="text-[#546882] block">Date &amp; Time</span>
                  <span className="font-bold text-[#001630]">
                    {apt.dateLabel}, {apt.timeSlot}
                  </span>
                </div>
                <div>
                  <span className="text-[#546882] block">Token / Ref</span>
                  <span className="font-bold text-[#125db2] font-mono">
                    {apt.tokenNumber} • {apt.ref}
                  </span>
                </div>
              </div>

              <div className="flex items-center justify-between text-[12px] text-[#546882]">
                <span>Patient: {apt.patient.name}</span>
                <span className="font-bold text-[#001630] tabular-nums">
                  ₹{apt.feePaid.toLocaleString('en-IN')}
                </span>
              </div>

              {apt.status === 'Confirmed' && (
                <div className="grid grid-cols-2 gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => onCancelAppointment(apt.id)}
                    className="h-9 rounded-xl bg-red-50 hover:bg-red-100 text-[#C5221F] text-[12.5px] font-semibold cursor-pointer"
                  >
                    Cancel Slot
                  </button>
                  <button
                    type="button"
                    onClick={() => onViewPass(apt)}
                    className="h-9 rounded-xl bg-[#001630] hover:bg-[#125db2] text-white text-[12.5px] font-semibold flex items-center justify-center gap-1 cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-[16px]">qr_code_2</span>
                    <span>View E-Pass</span>
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>

        {filtered.length === 0 && (
          <div className="bg-white rounded-2xl p-8 text-center shadow-sm">
            <span className="material-symbols-outlined text-[36px] text-[#125db2]">event_busy</span>
            <p className="text-[15px] font-bold text-[#001630] mt-2">
              No {tab} appointments found
            </p>
            <button
              type="button"
              onClick={onBookNew}
              className="mt-4 px-5 py-2.5 rounded-xl bg-[#001630] text-white text-[13px] font-semibold cursor-pointer"
            >
              Book Doctor Appointment
            </button>
          </div>
        )}
      </main>
    </div>
  );
}

/* 2. Clinical Records (Lab Reports & Prescriptions) */
export function ClinicalRecordsView({
  patient,
  reports,
  prescriptions,
  onBack,
  onOpenDrawer,
  onMarkReportRead,
  onRequestRefill,
}: {
  patient: PatientProfile;
  reports: LabReportItem[];
  prescriptions: PrescriptionItem[];
  onBack: () => void;
  onOpenDrawer: () => void;
  onMarkReportRead: (id: string) => void;
  onRequestRefill: (id: string) => void;
}) {
  const [selectedReport, setSelectedReport] = useState<LabReportItem | null>(null);

  return (
    <div className="min-h-screen bg-[#f9f9ff] text-[#0b1c31] flex flex-col pb-28">
      <SubViewHeader
        title="Lab Reports & Records"
        onBack={onBack}
        onOpenDrawer={onOpenDrawer}
        patient={patient}
      />

      <main className="flex-1 w-full max-w-5xl mx-auto px-5 pt-4 space-y-6">
        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-[16px] font-bold text-[#001630]">Diagnostic Lab Reports</h2>
            <span className="text-[12px] font-semibold text-[#127A48]">
              {reports.filter((r) => r.status === 'New').length} Unread
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            {reports.map((rep) => (
              <div
                key={rep.id}
                className="bg-white rounded-2xl p-4 shadow-sm border border-[#D8E3EF]/80 flex flex-col justify-between gap-3"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <div className="w-10 h-10 rounded-xl bg-[#E8F5E9] text-[#127A48] flex items-center justify-center shrink-0">
                        <span className="material-symbols-outlined text-[22px]">biotech</span>
                      </div>
                      <div>
                        <h3 className="text-[14.5px] font-bold text-[#001630] leading-snug">
                          {rep.title}
                        </h3>
                        <p className="text-[11.5px] text-[#546882]">{rep.category}</p>
                      </div>
                    </div>
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        rep.status === 'New'
                          ? 'bg-[#127A48] text-white'
                          : 'bg-[#eff3ff] text-[#546882]'
                      }`}
                    >
                      {rep.status}
                    </span>
                  </div>
                  <p className="text-[12.5px] text-[#43474e] mt-2.5 leading-relaxed">{rep.summary}</p>
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-[#D8E3EF]/60">
                  <span className="text-[11px] text-[#546882]">{rep.date}</span>
                  <button
                    type="button"
                    onClick={() => {
                      onMarkReportRead(rep.id);
                      setSelectedReport(rep);
                    }}
                    className="px-3 py-1.5 rounded-lg bg-[#EBF3FC] hover:bg-[#dcebfa] text-[#125db2] text-[12px] font-semibold cursor-pointer"
                  >
                    View Report
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Active Prescriptions */}
        <section className="space-y-3">
          <h2 className="text-[16px] font-bold text-[#001630]">Active Prescriptions</h2>
          {prescriptions.map((rx) => (
            <div
              key={rx.id}
              className="bg-white rounded-2xl p-4 shadow-sm border border-[#D8E3EF]/80 space-y-3"
            >
              <div className="flex items-center justify-between flex-wrap gap-2">
                <div>
                  <h3 className="text-[15px] font-bold text-[#001630]">
                    {rx.doctorName} • {rx.specialty}
                  </h3>
                  <p className="text-[12px] text-[#546882]">Prescribed on {rx.date}</p>
                </div>
                {rx.refillDue ? (
                  <button
                    type="button"
                    onClick={() => onRequestRefill(rx.id)}
                    className="px-3 py-1.5 rounded-lg bg-[#9C27B0] hover:bg-[#7b1fa2] text-white text-[12px] font-semibold flex items-center gap-1 cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-[15px]">local_pharmacy</span>
                    <span>Order Pharmacy Refill</span>
                  </button>
                ) : (
                  <span className="px-2.5 py-1 rounded-full bg-[#127A48]/10 text-[#127A48] text-[11px] font-bold">
                    Refill Ordered
                  </span>
                )}
              </div>

              <div className="divide-y divide-[#D8E3EF]/60 bg-[#F5F8FC] rounded-xl px-3">
                {rx.medications.map((med) => (
                  <div key={med.name} className="py-2.5 flex items-center justify-between gap-2">
                    <div>
                      <p className="text-[13px] font-bold text-[#001630]">{med.name}</p>
                      <p className="text-[11.5px] text-[#546882]">{med.dosage}</p>
                    </div>
                    <span className="text-[11.5px] font-semibold text-[#125db2]">{med.duration}</span>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </section>
      </main>

      {selectedReport && (
        <div className="fixed inset-0 z-[90] flex items-end sm:items-center justify-center bg-[#001630]/50 backdrop-blur-sm p-0 sm:p-4">
          <div className="w-full max-w-lg bg-white rounded-t-3xl sm:rounded-3xl p-5 shadow-2xl">
            <div className="flex items-start justify-between pb-3 border-b border-[#D8E3EF]">
              <div>
                <h3 className="text-[16px] font-bold text-[#001630]">{selectedReport.title}</h3>
                <p className="text-[12px] text-[#546882]">
                  Ordered by {selectedReport.orderedBy} • {selectedReport.date}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedReport(null)}
                className="w-8 h-8 rounded-full bg-[#eff3ff] flex items-center justify-center text-[#546882] cursor-pointer"
              >
                <span className="material-symbols-outlined text-[18px]">close</span>
              </button>
            </div>
            <div className="py-4 space-y-2.5">
              {selectedReport.metrics.map((m) => (
                <div
                  key={m.label}
                  className="flex items-center justify-between p-3 rounded-xl bg-[#F5F8FC]"
                >
                  <div>
                    <p className="text-[13px] font-semibold text-[#001630]">{m.label}</p>
                    <p className="text-[11px] text-[#546882]">Ref Range: {m.range}</p>
                  </div>
                  <span
                    className={`text-[14px] font-bold tabular-nums ${
                      m.flag === 'high' ? 'text-[#B45309]' : 'text-[#127A48]'
                    }`}
                  >
                    {m.value}
                  </span>
                </div>
              ))}
            </div>
            <button
              type="button"
              onClick={() => setSelectedReport(null)}
              className="w-full h-11 rounded-xl bg-[#001630] text-white text-[13px] font-semibold cursor-pointer"
            >
              Done
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

/* 3. Billing & My WalleTree */
export function BillingWalletView({
  patient,
  walletBalance,
  transactions,
  onBack,
  onOpenDrawer,
  onOpenTopUp,
}: {
  patient: PatientProfile;
  walletBalance: number;
  transactions: WalletTransaction[];
  onBack: () => void;
  onOpenDrawer: () => void;
  onOpenTopUp: () => void;
}) {
  return (
    <div className="min-h-screen bg-[#f9f9ff] text-[#0b1c31] flex flex-col pb-28">
      <SubViewHeader
        title="My WalleTree & Bills"
        onBack={onBack}
        onOpenDrawer={onOpenDrawer}
        patient={patient}
      />

      <main className="flex-1 w-full max-w-4xl mx-auto px-5 pt-4 space-y-5">
        <div className="rounded-2xl bg-gradient-to-br from-[#001630] via-[#0b2b4e] to-[#125db2] text-white p-5 shadow-lg flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <span className="text-[11px] uppercase tracking-wider font-bold text-white/75">
              Woodlands WalleTree Privilege Balance
            </span>
            <p className="text-[30px] font-bold mt-1 tabular-nums">
              ₹{' '}
              {new Intl.NumberFormat('en-IN', {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2,
              }).format(walletBalance)}
            </p>
            <p className="text-[12px] text-white/80 mt-1">
              UHID: {patient.uhid} • Instant 1-Tap OPD &amp; Lab Payments
            </p>
          </div>
          <button
            type="button"
            onClick={onOpenTopUp}
            className="h-11 px-5 rounded-xl bg-white text-[#001630] font-bold text-[13px] flex items-center justify-center gap-1.5 shadow-sm hover:bg-[#eff3ff] active:scale-95 transition-all cursor-pointer shrink-0"
          >
            <span className="material-symbols-outlined text-[18px]">add</span>
            <span>Add Funds</span>
          </button>
        </div>

        <section className="space-y-3">
          <h2 className="text-[16px] font-bold text-[#001630]">Recent Transactions</h2>
          <div className="bg-white rounded-2xl border border-[#D8E3EF]/80 divide-y divide-[#D8E3EF]/60 shadow-sm">
            {transactions.map((tx) => (
              <div key={tx.id} className="p-4 flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <div
                    className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                      tx.type === 'credit'
                        ? 'bg-[#127A48]/10 text-[#127A48]'
                        : 'bg-[#eff3ff] text-[#125db2]'
                    }`}
                  >
                    <span className="material-symbols-outlined text-[20px]">
                      {tx.type === 'credit' ? 'arrow_downward' : 'receipt_long'}
                    </span>
                  </div>
                  <div className="min-w-0">
                    <p className="text-[14px] font-semibold text-[#001630] truncate">{tx.title}</p>
                    <p className="text-[11.5px] text-[#546882] truncate">
                      {tx.subtitle} • {tx.date}
                    </p>
                  </div>
                </div>
                <span
                  className={`text-[14px] font-bold shrink-0 tabular-nums ${
                    tx.type === 'credit' ? 'text-[#127A48]' : 'text-[#001630]'
                  }`}
                >
                  {tx.type === 'credit' ? '+' : '-'}₹{tx.amount.toLocaleString('en-IN')}
                </span>
              </div>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}

/* 4. Vital Tracker */
export function VitalTrackerView({
  patient,
  vitals,
  onAddVital,
  onBack,
  onOpenDrawer,
  onNotify,
}: {
  patient: PatientProfile;
  vitals: VitalEntry[];
  onAddVital: (v: VitalEntry) => void;
  onBack: () => void;
  onOpenDrawer: () => void;
  onNotify: (msg: string) => void;
}) {
  const [sys, setSys] = useState('124');
  const [dia, setDia] = useState('78');
  const [sugar, setSugar] = useState('98');
  const [pulse, setPulse] = useState('72');

  const latest = vitals[0];

  const handleLog = (e: React.FormEvent) => {
    e.preventDefault();
    const entry: VitalEntry = {
      id: `v-${Date.now()}`,
      recordedAt: 'Just now',
      bpSystolic: Number(sys) || 120,
      bpDiastolic: Number(dia) || 80,
      sugarFasting: Number(sugar) || 98,
      pulse: Number(pulse) || 72,
      spo2: 99,
    };
    onAddVital(entry);
    onNotify('New vitals reading saved to your health log');
  };

  return (
    <div className="min-h-screen bg-[#f9f9ff] text-[#0b1c31] flex flex-col pb-28">
      <SubViewHeader
        title="Health Vitals & Trackers"
        onBack={onBack}
        onOpenDrawer={onOpenDrawer}
        patient={patient}
      />

      <main className="flex-1 w-full max-w-4xl mx-auto px-5 pt-4 space-y-5">
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div className="bg-white rounded-2xl p-4 shadow-sm border border-[#D8E3EF]/80">
            <span className="text-[11px] font-bold text-[#546882] uppercase">Blood Pressure</span>
            <p className="text-[22px] font-bold text-[#001630] mt-1 tabular-nums">
              {latest.bpSystolic}/{latest.bpDiastolic}
            </p>
            <span className="text-[11px] text-[#127A48] font-semibold">mmHg • Normal</span>
          </div>
          <div className="bg-white rounded-2xl p-4 shadow-sm border border-[#D8E3EF]/80">
            <span className="text-[11px] font-bold text-[#546882] uppercase">Fasting Sugar</span>
            <p className="text-[22px] font-bold text-[#001630] mt-1 tabular-nums">
              {latest.sugarFasting}
            </p>
            <span className="text-[11px] text-[#127A48] font-semibold">mg/dL • Optimal</span>
          </div>
          <div className="bg-white rounded-2xl p-4 shadow-sm border border-[#D8E3EF]/80">
            <span className="text-[11px] font-bold text-[#546882] uppercase">Heart Rate</span>
            <p className="text-[22px] font-bold text-[#001630] mt-1 tabular-nums">{latest.pulse}</p>
            <span className="text-[11px] text-[#125db2] font-semibold">BPM • Resting</span>
          </div>
          <div className="bg-white rounded-2xl p-4 shadow-sm border border-[#D8E3EF]/80">
            <span className="text-[11px] font-bold text-[#546882] uppercase">SpO2 Oxygen</span>
            <p className="text-[22px] font-bold text-[#001630] mt-1 tabular-nums">{latest.spo2}%</p>
            <span className="text-[11px] text-[#127A48] font-semibold">Healthy</span>
          </div>
        </div>

        <form
          onSubmit={handleLog}
          className="bg-white rounded-2xl p-4 shadow-sm border border-[#D8E3EF]/80 space-y-3"
        >
          <h2 className="text-[15px] font-bold text-[#001630]">Log Today&apos;s Reading</h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <label className="text-[12px] font-semibold text-[#546882]">
              Systolic BP
              <input
                type="number"
                value={sys}
                onChange={(e) => setSys(e.target.value)}
                className="mt-1 w-full h-10 rounded-xl border border-[#D8E3EF] px-3 text-[#001630] font-bold tabular-nums"
              />
            </label>
            <label className="text-[12px] font-semibold text-[#546882]">
              Diastolic BP
              <input
                type="number"
                value={dia}
                onChange={(e) => setDia(e.target.value)}
                className="mt-1 w-full h-10 rounded-xl border border-[#D8E3EF] px-3 text-[#001630] font-bold tabular-nums"
              />
            </label>
            <label className="text-[12px] font-semibold text-[#546882]">
              Sugar (mg/dL)
              <input
                type="number"
                value={sugar}
                onChange={(e) => setSugar(e.target.value)}
                className="mt-1 w-full h-10 rounded-xl border border-[#D8E3EF] px-3 text-[#001630] font-bold tabular-nums"
              />
            </label>
            <label className="text-[12px] font-semibold text-[#546882]">
              Pulse (BPM)
              <input
                type="number"
                value={pulse}
                onChange={(e) => setPulse(e.target.value)}
                className="mt-1 w-full h-10 rounded-xl border border-[#D8E3EF] px-3 text-[#001630] font-bold tabular-nums"
              />
            </label>
          </div>
          <button
            type="submit"
            className="h-10 px-5 rounded-xl bg-[#001630] hover:bg-[#125db2] text-white text-[13px] font-semibold cursor-pointer"
          >
            Save Vital Reading
          </button>
        </form>

        <section className="space-y-2.5">
          <h3 className="text-[15px] font-bold text-[#001630]">History</h3>
          {vitals.map((v) => (
            <div
              key={v.id}
              className="bg-white rounded-xl p-3.5 border border-[#D8E3EF]/80 flex items-center justify-between text-[13px]"
            >
              <span className="font-semibold text-[#546882]">{v.recordedAt}</span>
              <span className="font-bold text-[#001630] tabular-nums">
                BP {v.bpSystolic}/{v.bpDiastolic} · Sugar {v.sugarFasting} · Pulse {v.pulse}
              </span>
            </div>
          ))}
        </section>
      </main>
    </div>
  );
}

/* 5. Health Packages / Diagnostics */
export function HealthPackagesView({
  patient,
  onBookPackage,
  onBack,
  onOpenDrawer,
}: {
  patient: PatientProfile;
  onBookPackage: (title: string, price: number) => void;
  onBack: () => void;
  onOpenDrawer: () => void;
}) {
  return (
    <div className="min-h-screen bg-[#f9f9ff] text-[#0b1c31] flex flex-col pb-28">
      <SubViewHeader
        title="Health Checkups & Tests"
        onBack={onBack}
        onOpenDrawer={onOpenDrawer}
        patient={patient}
      />
      <main className="flex-1 w-full max-w-4xl mx-auto px-5 pt-4 space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {HEALTH_PACKAGES.map((pkg) => (
            <div
              key={pkg.id}
              className="bg-white rounded-2xl p-4 shadow-sm border border-[#D8E3EF]/80 flex flex-col justify-between gap-3"
            >
              <div>
                <span className="inline-block px-2 py-0.5 rounded-full bg-[#127A48]/10 text-[#127A48] text-[10px] font-bold uppercase">
                  {pkg.badge}
                </span>
                <h3 className="text-[16px] font-bold text-[#001630] mt-2">{pkg.title}</h3>
                <p className="text-[12.5px] text-[#546882] mt-1">{pkg.subtitle}</p>
                <p className="text-[11.5px] font-semibold text-[#125db2] mt-2">
                  {pkg.testsCount} Parameters • {pkg.fastingRequired ? '8–10 hrs Fasting' : 'No Fasting'}
                </p>
              </div>
              <div className="flex items-center justify-between pt-3 border-t border-[#D8E3EF]/60">
                <div>
                  <span className="text-[12px] text-[#546882] line-through mr-2 tabular-nums">
                    ₹{pkg.originalPrice.toLocaleString('en-IN')}
                  </span>
                  <span className="text-[18px] font-bold text-[#001630] tabular-nums">
                    ₹{pkg.offerPrice.toLocaleString('en-IN')}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => onBookPackage(pkg.title, pkg.offerPrice)}
                  className="h-9 px-4 rounded-xl bg-[#001630] hover:bg-[#125db2] text-white text-[12.5px] font-semibold cursor-pointer"
                >
                  Book via WalleTree
                </button>
              </div>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}

/* 6. In-Patient (IP Care) */
export function IpCareView({
  patient,
  onBack,
  onOpenDrawer,
  onNotify,
}: {
  patient: PatientProfile;
  onBack: () => void;
  onOpenDrawer: () => void;
  onNotify: (msg: string) => void;
}) {
  const [admissionId, setAdmissionId] = useState('IPD-2024-4410');
  const [checked, setChecked] = useState(true);

  return (
    <div className="min-h-screen bg-[#f9f9ff] text-[#0b1c31] flex flex-col pb-28">
      <SubViewHeader
        title="In-Patient (IP Care)"
        onBack={onBack}
        onOpenDrawer={onOpenDrawer}
        patient={patient}
      />
      <main className="flex-1 w-full max-w-3xl mx-auto px-5 pt-4 space-y-4">
        <div className="bg-white rounded-2xl p-4 shadow-sm border border-[#D8E3EF]/80 space-y-3">
          <h2 className="text-[15px] font-bold text-[#001630]">Track Admitted Patient Status</h2>
          <div className="flex gap-2">
            <input
              type="text"
              value={admissionId}
              onChange={(e) => setAdmissionId(e.target.value)}
              placeholder="Enter IPD Admission ID"
              className="flex-1 h-11 rounded-xl border border-[#D8E3EF] px-3.5 text-[13.5px] font-semibold"
            />
            <button
              type="button"
              onClick={() => {
                setChecked(true);
                onNotify(`Refreshed live status for ${admissionId}`);
              }}
              className="h-11 px-4 rounded-xl bg-[#001630] text-white text-[13px] font-semibold cursor-pointer"
            >
              Check Status
            </button>
          </div>

          {checked && (
            <div className="rounded-xl bg-[#EBF3FC] p-4 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[13px] font-bold text-[#001630]">
                  Ward: Tower B • Suite 408 (Cardiac Recovery)
                </span>
                <span className="px-2 py-0.5 rounded-full bg-[#127A48] text-white text-[10px] font-bold">
                  Stable
                </span>
              </div>
              <p className="text-[12.5px] text-[#43474e]">
                Attending Physician: Dr. Atul Kumar Singh • Next Ward Round: 06:00 PM
              </p>
              <p className="text-[12px] text-[#546882]">
                Visiting Hours: 11:00 AM – 01:00 PM &amp; 05:00 PM – 07:00 PM
              </p>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}

/* 7. Family Members */
export function FamilyMembersView({
  activePatient,
  allPatients,
  onSwitchPatient,
  onAddFamilyMember,
  onRemoveFamilyMember,
  onBack,
  onOpenDrawer,
  onNotify,
}: {
  activePatient: PatientProfile;
  allPatients: PatientProfile[];
  onSwitchPatient: (id: string) => void;
  onAddFamilyMember: (member: PatientProfile) => void;
  onRemoveFamilyMember: (id: string) => void;
  onBack: () => void;
  onOpenDrawer: () => void;
  onNotify: (msg: string) => void;
}) {
  const [name, setName] = useState('');
  const [relation, setRelation] = useState('Mother');
  const [age, setAge] = useState('52');
  const [gender, setGender] = useState<'Male' | 'Female' | 'Other'>('Female');

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    const title = gender === 'Male' ? 'Mr.' : gender === 'Female' ? 'Mrs.' : 'Mx.';
    const member: PatientProfile = {
      id: `p-${Date.now()}`,
      title,
      name: name.trim(),
      relation,
      uhid: `WDL-2025-${Math.floor(100000 + Math.random() * 899999)}`,
      age: Number(age) || 45,
      gender,
      phone: activePatient.phone,
      dob: '1974-01-10',
      pincode: '700027',
      cityState: 'Kolkata, WB',
      abhaId: 'Pending Link',
      address: activePatient.address,
      avatarUrl: activePatient.avatarUrl,
      bloodGroup: 'O+',
    };
    onAddFamilyMember(member);
    setName('');
    onNotify(`${member.name} linked with UHID ${member.uhid}`);
  };

  return (
    <div className="min-h-screen bg-[#f9f9ff] text-[#0b1c31] flex flex-col pb-28">
      <SubViewHeader
        title="Family Members"
        onBack={onBack}
        onOpenDrawer={onOpenDrawer}
        patient={activePatient}
      />
      <main className="flex-1 w-full max-w-4xl mx-auto px-5 pt-4 space-y-5">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {allPatients.map((p) => {
            const active = p.id === activePatient.id;
            const canRemove = p.relation !== 'Self' && allPatients.length > 1;
            return (
              <div
                key={p.id}
                className={`bg-white rounded-2xl p-4 border shadow-sm flex items-center justify-between gap-3 ${
                  active ? 'border-[#125db2] ring-1 ring-[#125db2]' : 'border-[#D8E3EF]'
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <SafeImage
                    src={p.avatarUrl}
                    alt={p.name}
                    className="w-12 h-12 rounded-xl object-cover shrink-0"
                  />
                  <div className="min-w-0">
                    <p className="text-[14px] font-bold text-[#001630] truncate">{p.name}</p>
                    <p className="text-[11.5px] text-[#546882] font-mono">
                      {p.relation} • {p.uhid}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => {
                      onSwitchPatient(p.id);
                      onNotify(`Active profile set to ${p.name}`);
                    }}
                    className={`px-3 py-1.5 rounded-lg text-[12px] font-semibold cursor-pointer ${
                      active ? 'bg-[#125db2] text-white' : 'bg-[#eff3ff] text-[#125db2]'
                    }`}
                  >
                    {active ? 'Active' : 'Select'}
                  </button>
                  {canRemove && (
                    <button
                      type="button"
                      aria-label={`Remove ${p.name}`}
                      title={`Remove ${p.name}`}
                      onClick={() => {
                        onRemoveFamilyMember(p.id);
                        onNotify(`${p.name} removed from family members`);
                      }}
                      className="w-8 h-8 rounded-lg bg-red-50 hover:bg-red-100 text-[#C5221F] flex items-center justify-center transition-colors active:scale-95 cursor-pointer"
                    >
                      <span className="material-symbols-outlined text-[18px]">delete</span>
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        <form
          onSubmit={handleAdd}
          className="bg-white rounded-2xl p-4 shadow-sm border border-[#D8E3EF]/80 space-y-3"
        >
          <h3 className="text-[15px] font-bold text-[#001630]">Link New Family Member</h3>
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Full Name"
              className="h-10 rounded-xl border border-[#D8E3EF] px-3 text-[13px]"
            />
            <select
              value={relation}
              onChange={(e) => setRelation(e.target.value)}
              className="h-10 rounded-xl border border-[#D8E3EF] px-3 text-[13px]"
            >
              <option value="Mother">Mother</option>
              <option value="Father">Father</option>
              <option value="Spouse">Spouse</option>
              <option value="Child">Child</option>
              <option value="Other">Other</option>
            </select>
            <input
              type="number"
              min={1}
              max={120}
              value={age}
              onChange={(e) => setAge(e.target.value)}
              placeholder="Age"
              className="h-10 rounded-xl border border-[#D8E3EF] px-3 text-[13px]"
            />
            <select
              value={gender}
              onChange={(e) => setGender(e.target.value as 'Male' | 'Female' | 'Other')}
              className="h-10 rounded-xl border border-[#D8E3EF] px-3 text-[13px]"
            >
              <option value="Female">Female</option>
              <option value="Male">Male</option>
              <option value="Other">Other</option>
            </select>
          </div>
          <button
            type="submit"
            className="h-10 px-5 rounded-xl bg-[#001630] hover:bg-[#125db2] text-white text-[13px] font-semibold cursor-pointer"
          >
            Generate UHID &amp; Link
          </button>
        </form>
      </main>
    </div>
  );
}

/* 8. Settings & Security + Help & Support */
export function SettingsSecurityView({
  patient,
  biometricsEnabled,
  onToggleBiometrics,
  onNavigate,
  onBack,
  onOpenDrawer,
}: {
  patient: PatientProfile;
  biometricsEnabled: boolean;
  onToggleBiometrics: () => void;
  onNavigate: (s: AppScreen) => void;
  onBack: () => void;
  onOpenDrawer: () => void;
}) {
  return (
    <div className="min-h-screen bg-[#f9f9ff] text-[#0b1c31] flex flex-col pb-28">
      <SubViewHeader
        title="Settings & Security"
        onBack={onBack}
        onOpenDrawer={onOpenDrawer}
        patient={patient}
      />
      <main className="flex-1 w-full max-w-2xl mx-auto px-5 pt-4 space-y-4">
        <div className="bg-white rounded-2xl p-4 shadow-sm border border-[#D8E3EF]/80 flex items-center justify-between">
          <div>
            <p className="text-[14px] font-bold text-[#001630]">Biometric Face ID / Fingerprint</p>
            <p className="text-[12px] text-[#546882]">Unlock Woodlands Portal instantly</p>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={biometricsEnabled}
            onClick={onToggleBiometrics}
            className={`w-12 h-7 rounded-full p-0.5 transition-colors relative flex items-center cursor-pointer ${
              biometricsEnabled ? 'bg-[#127A48]' : 'bg-[#c4c6cf]'
            }`}
          >
            <span
              className={`w-6 h-6 rounded-full bg-white shadow transform transition-transform ${
                biometricsEnabled ? 'translate-x-5' : 'translate-x-0'
              }`}
            />
          </button>
        </div>

        <button
          type="button"
          onClick={() => onNavigate('set-mpin')}
          className="w-full bg-white rounded-2xl p-4 shadow-sm border border-[#D8E3EF]/80 flex items-center justify-between hover:bg-[#eff3ff] transition-colors cursor-pointer"
        >
          <div className="text-left">
            <p className="text-[14px] font-bold text-[#001630]">Update 4-Digit mPIN</p>
            <p className="text-[12px] text-[#546882]">Change your personal security PIN</p>
          </div>
          <span className="material-symbols-outlined text-[#125db2]">chevron_right</span>
        </button>

        <div className="bg-white rounded-2xl p-4 shadow-sm border border-[#D8E3EF]/80">
          <BrandWordmark variant="dashboard" />
          <p className="text-[12px] text-[#546882] mt-2 leading-relaxed">
            Your medical data is encrypted under the DPDP Act and synchronized with ABDM Health Locker.
          </p>
        </div>
      </main>
    </div>
  );
}

export function HelpSupportView({
  patient,
  onBack,
  onOpenDrawer,
  onNotify,
}: {
  patient: PatientProfile;
  onBack: () => void;
  onOpenDrawer: () => void;
  onNotify: (msg: string) => void;
}) {
  return (
    <div className="min-h-screen bg-[#f9f9ff] text-[#0b1c31] flex flex-col pb-28">
      <SubViewHeader
        title="24×7 Help & Support"
        onBack={onBack}
        onOpenDrawer={onOpenDrawer}
        patient={patient}
      />
      <main className="flex-1 w-full max-w-2xl mx-auto px-5 pt-4 space-y-4">
        <div className="bg-white rounded-2xl p-5 shadow-sm border border-[#D8E3EF]/80 space-y-3">
          <h2 className="text-[16px] font-bold text-[#001630]">
            Woodlands Multispeciality Hospital
          </h2>
          <p className="text-[13px] text-[#546882]">
            8/5 Alipore Road, Kolkata – 700027, West Bengal
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
            <button
              type="button"
              onClick={() => onNotify('Calling OPD Helpdesk (+91 33 2456 7000)')}
              className="p-3.5 rounded-xl bg-[#EBF3FC] text-left cursor-pointer"
            >
              <p className="text-[13px] font-bold text-[#001630]">OPD Desk</p>
              <p className="text-[12px] text-[#125db2] font-semibold">+91 33 2456 7000</p>
            </button>
            <button
              type="button"
              onClick={() => onNotify('Calling 24×7 Trauma & Emergency (1066)')}
              className="p-3.5 rounded-xl bg-[#FFF5F3] text-left cursor-pointer"
            >
              <p className="text-[13px] font-bold text-[#C5221F]">Emergency 24×7</p>
              <p className="text-[12px] text-[#C5221F] font-semibold">Dial 1066</p>
            </button>
          </div>
        </div>
      </main>
    </div>
  );
}
