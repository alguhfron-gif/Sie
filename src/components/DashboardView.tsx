import React, { useEffect, useMemo, useState } from 'react';
import {
  Award,
  DollarSign,
  ArrowRight,
  FileCheck,
  CheckSquare,
  Trophy,
  BarChart3,
  Users,
  UserPlus,
  Calendar,
  Menu,
  Clock,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Cell,
} from 'recharts';
import {
  ActiveTab,
  AwardCategory,
  Nomination,
  Transaction,
  CommitteeTask,
  UserSession,
  AgendaDeadline,
} from '../types';
import { MiladLogo } from './MiladLogo';
import { AgendaCountdownPanel } from './AgendaCountdownPanel';
import { MiladCountdownPosterCard } from './MiladCountdownPosterCard';

interface DashboardViewProps {
  setActiveTab: (tab: ActiveTab) => void;
  onSelectNominationBranch?: (branchId: string) => void;
  onOpenMenu?: () => void;
  transactions: Transaction[];
  nominations: Nomination[];
  categories: AwardCategory[];
  tasks: CommitteeTask[];
  agendaDeadlines?: AgendaDeadline[];
  onAddAgendaDeadline?: (item: Omit<AgendaDeadline, 'id' | 'updatedAt'>) => Promise<void> | void;
  onUpdateAgendaDeadline?: (item: AgendaDeadline) => Promise<void> | void;
  onDeleteAgendaDeadline?: (id: string) => Promise<void> | void;
  onOpenAgendaDeadlineView?: () => void;
  onOpenAddNomination: () => void;
  onOpenAddTransaction: () => void;
  currentUser?: UserSession | null;
}

type CategoryFilterMode = 'semua' | 'terisi' | 'kosong';

function getLiveWibAndWis(nowMs: number): { wib: string; wis: string } {
  const pad = (n: number) => String(n).padStart(2, '0');
  const formatClock = (date: Date) =>
    `${pad(date.getUTCHours())}:${pad(date.getUTCMinutes())}:${pad(date.getUTCSeconds())}`;

  // WIB = UTC + 7 hours
  const wibDate = new Date(nowMs + 7 * 60 * 60 * 1000);
  // WIS (Waktu Istiwa Sidogiri / Pasuruan ~112.88°E vs 105°E ≈ +30m)
  const wisDate = new Date(nowMs + (7 * 60 + 30) * 60 * 1000);

  return {
    wib: formatClock(wibDate),
    wis: formatClock(wisDate),
  };
}

function getShortCode(title: string, index: number): string {
  const cleaned = (title || '').trim();
  if (!cleaned) return String(index + 1);
  // Use uppercase initials up to 2 chars, fallback to letter index
  const words = cleaned.replace(/[^A-Za-z0-9\s]/g, '').split(/\s+/).filter(Boolean);
  if (words.length >= 2) {
    return `${words[0][0]}${words[1][0]}`.toUpperCase();
  }
  if (words.length === 1) {
    return words[0].slice(0, 2).toUpperCase();
  }
  return String.fromCharCode(65 + (index % 26));
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  setActiveTab,
  onSelectNominationBranch,
  onOpenMenu,
  transactions,
  nominations,
  categories,
  tasks,
  agendaDeadlines = [],
  onAddAgendaDeadline,
  onUpdateAgendaDeadline,
  onDeleteAgendaDeadline,
  onOpenAgendaDeadlineView,
  onOpenAddNomination,
  onOpenAddTransaction,
  currentUser,
}) => {
  const [selectedAgendaId, setSelectedAgendaId] = useState<string | null>(null);
  const [agendaAddTrigger, setAgendaAddTrigger] = useState(0);
  const [categoryFilter, setCategoryFilter] = useState<CategoryFilterMode>('semua');
  const [nowMs, setNowMs] = useState<number>(() => Date.now());

  useEffect(() => {
    const timer = setInterval(() => setNowMs(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);

  const clocks = useMemo(() => getLiveWibAndWis(nowMs), [nowMs]);

  const isAdmin =
    currentUser?.category === 'admin' ||
    (currentUser?.role && currentUser.role.toUpperCase().includes('ADMIN'));
  const isPetugas =
    !isAdmin &&
    (currentUser?.category === 'petugas' ||
      (currentUser?.role && currentUser.role.toUpperCase().includes('PETUGAS')));

  // Financial Calculations
  const totalPemasukan = transactions
    .filter((t) => t.type === 'pemasukan')
    .reduce((sum, t) => sum + t.amount, 0);

  const totalPengeluaran = transactions
    .filter((t) => t.type === 'pengeluaran')
    .reduce((sum, t) => sum + t.amount, 0);

  const saldoSisa = totalPemasukan - totalPengeluaran;
  const saldoPercent =
    totalPemasukan > 0
      ? Math.max(0, Math.min(100, Math.round((saldoSisa / totalPemasukan) * 100)))
      : 0;

  // Nominations Status Counts
  const totalNominasi = nominations.length;
  const winnersCount = nominations.filter((n) => n.status === 'Pemenang').length;
  const winnerPercent =
    totalNominasi > 0 ? Math.round((winnersCount / totalNominasi) * 100) : 0;

  // Task Completion Count
  const completedTasks = tasks.filter((t) => t.status === 'Selesai').length;
  const taskProgress = tasks.length > 0 ? Math.round((completedTasks / tasks.length) * 100) : 0;

  // Format IDR Currency
  const formatIDR = (val: number) =>
    new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      maximumFractionDigits: 0,
    }).format(val);

  const formatCompactIDR = (val: number) => {
    const abs = Math.abs(val);
    const sign = val < 0 ? '-' : '';
    if (abs >= 1_000_000) return `${sign}${(abs / 1_000_000).toFixed(1).replace(/\.0$/, '')} Jt`;
    if (abs >= 1_000) return `${sign}${Math.round(abs / 1_000)} Rb`;
    return `${sign}${abs}`;
  };

  // Chart Data Preparation (By Category Expenses)
  const expenseByCategoryMap: Record<string, number> = {};
  transactions
    .filter((t) => t.type === 'pengeluaran')
    .forEach((t) => {
      expenseByCategoryMap[t.category] = (expenseByCategoryMap[t.category] || 0) + t.amount;
    });

  const chartData = Object.keys(expenseByCategoryMap).map((cat) => ({
    name: cat,
    total: expenseByCategoryMap[cat],
  }));

  const COLORS = ['#8a7c4c', '#675c37', '#a17830', '#c3b68b', '#24211c', '#7c7b77'];

  // Category Distribution Tiles (matching screenshot's square letter grid)
  const categoryStats = useMemo(() => {
    return categories.map((cat, idx) => {
      const catNoms = nominations.filter((n) => n.categoryId === cat.id);
      const winnerInCat = catNoms.filter((n) => n.status === 'Pemenang').length;
      return {
        id: cat.id,
        title: cat.title,
        code: getShortCode(cat.title, idx),
        count: catNoms.length,
        winners: winnerInCat,
      };
    });
  }, [categories, nominations]);

  const filledCategoriesCount = categoryStats.filter((c) => c.count > 0).length;
  const winnerCategoriesCount = categoryStats.filter((c) => c.winners > 0).length;

  const filteredCategoryStats = useMemo(() => {
    if (categoryFilter === 'terisi') return categoryStats.filter((c) => c.count > 0);
    if (categoryFilter === 'kosong') return categoryStats.filter((c) => c.count === 0);
    return categoryStats;
  }, [categoryStats, categoryFilter]);

  // 3x2 Circular Icon Launcher Items — colors strictly from existing index.css palette
  const launcherItems = [
    {
      id: 'nominasi' as const,
      label: 'Nominasi',
      icon: <Award className="w-6 h-6 sm:w-7 sm:h-7" strokeWidth={2.1} />,
      orbClass: 'bg-[linear-gradient(155deg,#a39460_0%,#8a7c4c_48%,#675c37_100%)]',
      shadowClass: 'shadow-[0_8px_18px_-4px_rgba(138,124,76,0.48)]',
      onClick: () => setActiveTab('nominasi'),
    },
    {
      id: 'sertifikat' as const,
      label: 'Sertifikat',
      icon: <FileCheck className="w-6 h-6 sm:w-7 sm:h-7" strokeWidth={2.1} />,
      orbClass: 'bg-[linear-gradient(155deg,#bb9246_0%,#a17830_48%,#805c20_100%)]',
      shadowClass: 'shadow-[0_8px_18px_-4px_rgba(161,120,48,0.45)]',
      onClick: () => setActiveTab('sertifikat'),
    },
    {
      id: 'laporan' as const,
      label: 'Laporan',
      icon: <BarChart3 className="w-6 h-6 sm:w-7 sm:h-7" strokeWidth={2.1} />,
      orbClass: 'bg-[linear-gradient(155deg,#85774a_0%,#675c37_50%,#4d4428_100%)]',
      shadowClass: 'shadow-[0_8px_18px_-4px_rgba(103,92,55,0.45)]',
      onClick: () => setActiveTab('laporan'),
    },
    {
      id: 'keuangan' as const,
      label: 'Keuangan',
      icon: <DollarSign className="w-6 h-6 sm:w-7 sm:h-7" strokeWidth={2.1} />,
      orbClass: 'bg-[linear-gradient(155deg,#769182_0%,#5d7568_48%,#485c52_100%)]',
      shadowClass: 'shadow-[0_8px_18px_-4px_rgba(93,117,104,0.45)]',
      onClick: () => setActiveTab('keuangan'),
    },
    {
      id: 'koordinasi' as const,
      label: 'Panitia',
      icon: <Users className="w-6 h-6 sm:w-7 sm:h-7" strokeWidth={2.1} />,
      orbClass: 'bg-[linear-gradient(155deg,#474138_0%,#2d2923_50%,#1d1b17_100%)]',
      shadowClass: 'shadow-[0_8px_18px_-4px_rgba(36,33,28,0.42)]',
      onClick: () => setActiveTab('koordinasi'),
    },
    {
      id: 'akun' as const,
      label: 'Akun',
      icon: <UserPlus className="w-6 h-6 sm:w-7 sm:h-7" strokeWidth={2.1} />,
      orbClass: 'bg-[linear-gradient(155deg,#999791_0%,#7c7b77_50%,#5f5e5a_100%)]',
      shadowClass: 'shadow-[0_8px_18px_-4px_rgba(124,123,119,0.45)]',
      onClick: () => setActiveTab('akun'),
    },
  ];

  const userDisplayName = currentUser?.name || 'Admin Panitia';
  const userSubtitleParts = [
    currentUser?.role || 'ADMIN',
    currentUser?.category ? currentUser.category.toUpperCase() : 'SIE PENGANUGERAHAN',
    'MILAD 290',
  ];

  return (
    <div className="max-w-7xl mx-auto space-y-6 pb-10">
      {/* 1. Curved Rounded-Bottom Greeting Hero Banner (existing olive-gold palette) */}
      <section className="relative -mx-3 -mt-3 sm:mx-0 sm:mt-0 rounded-b-[32px] sm:rounded-[30px] overflow-hidden bg-[linear-gradient(135deg,#9b8d5b_0%,#8a7c4c_46%,#675c37_100%)] text-white px-4 pt-4 pb-11 sm:px-7 sm:pt-5 sm:pb-12 shadow-[0_14px_32px_-12px_rgba(103,92,55,0.45)]">
        {/* Decorative Translucent Concentric Rings (shape matched to reference) */}
        <div
          aria-hidden="true"
          className="absolute -top-20 -right-12 w-64 h-64 rounded-full border-[22px] border-white/10 pointer-events-none"
        />
        <div
          aria-hidden="true"
          className="absolute -bottom-24 right-8 w-52 h-52 rounded-full border-[18px] border-white/8 pointer-events-none"
        />
        <div
          aria-hidden="true"
          className="absolute top-6 right-1/3 w-28 h-28 rounded-full border-[10px] border-white/6 pointer-events-none"
        />

        {/* Top Metadata Row: Menu/Hijri left, Live WIS | WIB clock right */}
        <div className="relative z-10 flex items-center justify-between gap-2 mb-5">
          <div className="flex items-center gap-2 min-w-0">
            {onOpenMenu && (
              <button
                type="button"
                onClick={onOpenMenu}
                title="Buka Menu Navigasi"
                aria-label="Buka Menu Navigasi"
                className="md:hidden p-1.5 rounded-full bg-white/18 hover:bg-white/28 border border-white/25 text-white transition cursor-pointer shrink-0"
              >
                <Menu className="w-4 h-4" />
              </button>
            )}
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/16 border border-white/22 text-[11px] font-semibold text-white whitespace-nowrap shrink-0 backdrop-blur-xs">
              <Calendar className="w-3.5 h-3.5 text-[#f2eee3]" />
              <span>1448 H</span>
            </div>
          </div>

          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/16 border border-white/22 text-[10.5px] sm:text-[11px] font-semibold text-white tabular-nums whitespace-nowrap shrink-0 backdrop-blur-xs">
            <Clock className="w-3.5 h-3.5 text-[#f2eee3]" />
            <span>
              {clocks.wis} <span className="opacity-80">Wis</span>
              <span className="mx-1.5 opacity-55">|</span>
              {clocks.wib} <span className="opacity-80">Wib</span>
            </span>
          </div>
        </div>

        {/* User Greeting Row */}
        <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3.5 sm:gap-4 min-w-0">
            <div className="w-15 h-15 sm:w-18 sm:h-18 rounded-full bg-[#f7f6f2] ring-3 ring-white/85 shadow-md flex items-center justify-center shrink-0 overflow-hidden p-1.5">
              <MiladLogo size="md" className="w-full h-full object-contain" />
            </div>
            <div className="min-w-0">
              <h2 className="text-lg sm:text-2xl font-extrabold tracking-tight text-white truncate">
                Halo, {userDisplayName.toUpperCase()}
              </h2>
              <p className="text-[11px] sm:text-xs font-medium text-[#f2eee3]/92 tracking-wide truncate mt-0.5">
                {userSubtitleParts.join(' · ')}
              </p>
            </div>
          </div>

          {/* Desktop subtle quick buttons keeping original functions reachable */}
          {!isPetugas && (
            <div className="hidden lg:flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={onOpenAddNomination}
                className="px-4 py-2 rounded-full bg-white text-[#675c37] hover:bg-[#f2eee3] text-xs font-bold shadow-xs transition cursor-pointer whitespace-nowrap"
              >
                + Tambah Nominasi
              </button>
              <button
                type="button"
                onClick={onOpenAddTransaction}
                className="px-4 py-2 rounded-full bg-[#24211c]/35 hover:bg-[#24211c]/55 border border-white/28 text-white text-xs font-semibold transition cursor-pointer whitespace-nowrap"
              >
                Catat Kas
              </button>
            </div>
          )}
        </div>
      </section>

      {/* 2. Floating 3×2 Circular Icon Quick-Action Launcher Card */}
      {!isPetugas && (
        <section className="relative z-10 -mt-7 sm:-mt-8 bg-white border border-[rgba(36,33,28,0.08)] rounded-[28px] px-4 py-5 sm:px-8 sm:py-6 shadow-[0_12px_30px_-10px_rgba(36,33,28,0.1)]">
          <div className="grid grid-cols-3 md:grid-cols-6 gap-y-5 gap-x-3 sm:gap-x-5">
            {launcherItems.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={item.onClick}
                className="flex flex-col items-center justify-start gap-2.5 group cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8a7c4c] rounded-2xl py-1"
              >
                <span
                  className={`relative w-14 h-14 sm:w-16 sm:h-16 rounded-full flex items-center justify-center text-white overflow-hidden transition-transform duration-200 group-hover:scale-105 group-active:scale-95 ${item.orbClass} ${item.shadowClass}`}
                >
                  {/* Glossy curved top highlight matching reference orb style */}
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-2 top-1 h-4 sm:h-5 rounded-full bg-white/28 blur-[1px] pointer-events-none"
                  />
                  <span className="relative z-10">{item.icon}</span>
                </span>
                <span className="text-[12px] sm:text-[13px] font-semibold text-[#24211c] group-hover:text-[#675c37] transition-colors whitespace-nowrap">
                  {item.label}
                </span>
              </button>
            ))}
          </div>
        </section>
      )}

      {/* 3. Ringkasan Operasional Card (exact row/bar/number anatomy from screenshot) */}
      {!isPetugas && (
        <section className="space-y-2.5">
          <div className="flex items-center justify-between px-1">
            <h3 className="text-[15px] sm:text-base font-extrabold text-[#24211c]">
              Ringkasan Operasional
            </h3>
            <button
              type="button"
              onClick={() => setActiveTab('laporan')}
              className="text-xs sm:text-[13px] font-bold text-[#8a7c4c] hover:text-[#675c37] cursor-pointer whitespace-nowrap"
            >
              Lihat laporan
            </button>
          </div>

          <div className="bg-white border border-[rgba(36,33,28,0.07)] rounded-[28px] p-2 sm:p-3 shadow-[0_8px_24px_-14px_rgba(36,33,28,0.1)] divide-y divide-[rgba(36,33,28,0.06)]">
            {/* Row 1: Nominasi & Pemenang */}
            <button
              type="button"
              onClick={() => setActiveTab('nominasi')}
              className="w-full flex items-center gap-3.5 sm:gap-4 p-3 sm:p-3.5 rounded-2xl hover:bg-[#faf8f3] transition-colors text-left group cursor-pointer"
            >
              <div className="relative w-12 h-12 sm:w-14 sm:h-14 rounded-2xl bg-[linear-gradient(155deg,#a39460_0%,#8a7c4c_50%,#675c37_100%)] text-white flex items-center justify-center shrink-0 shadow-[0_6px_14px_-4px_rgba(138,124,76,0.45)] overflow-hidden">
                <span
                  aria-hidden="true"
                  className="absolute inset-x-1.5 top-1 h-3 rounded-full bg-white/25 pointer-events-none"
                />
                <Award className="w-6 h-6 relative z-10" />
              </div>

              <div className="flex-1 min-w-0">
                <p className="text-[13.5px] sm:text-sm font-bold text-[#24211c] group-hover:text-[#675c37] transition-colors truncate">
                  Nominasi Terpilih
                </p>
                <div className="w-full h-2 rounded-full bg-[#efede7] overflow-hidden mt-2 mb-1.5">
                  <div
                    className="h-full rounded-full bg-[#8a7c4c] transition-all duration-500"
                    style={{ width: `${winnerPercent}%` }}
                  />
                </div>
                <p className="text-[11px] sm:text-xs text-[#7c7b77] truncate">
                  {winnersCount} dari {totalNominasi} nominasi ditetapkan ({winnerPercent}%)
                </p>
              </div>

              <div className="text-right shrink-0 pl-1">
                <p className="text-2xl sm:text-[26px] font-extrabold text-[#8a7c4c] leading-none tabular-nums">
                  {winnersCount}
                </p>
                <p className="text-[10.5px] text-[#7c7b77] mt-1 font-medium">terpilih</p>
              </div>
            </button>

            {/* Row 2: Progres Tugas Panitia */}
            <button
              type="button"
              onClick={() => setActiveTab('koordinasi')}
              className="w-full flex items-center gap-3.5 sm:gap-4 p-3 sm:p-3.5 rounded-2xl hover:bg-[#faf8f3] transition-colors text-left group cursor-pointer"
            >
              <div className="relative w-12 h-12 sm:w-14 sm:h-14 rounded-2xl bg-[linear-gradient(155deg,#474138_0%,#2d2923_50%,#1d1b17_100%)] text-white flex items-center justify-center shrink-0 shadow-[0_6px_14px_-4px_rgba(36,33,28,0.4)] overflow-hidden">
                <span
                  aria-hidden="true"
                  className="absolute inset-x-1.5 top-1 h-3 rounded-full bg-white/20 pointer-events-none"
                />
                <CheckSquare className="w-6 h-6 relative z-10" />
              </div>

              <div className="flex-1 min-w-0">
                <p className="text-[13.5px] sm:text-sm font-bold text-[#24211c] group-hover:text-[#675c37] transition-colors truncate">
                  Progres Tugas Panitia
                </p>
                <div className="w-full h-2 rounded-full bg-[#efede7] overflow-hidden mt-2 mb-1.5">
                  <div
                    className="h-full rounded-full bg-[#24211c] transition-all duration-500"
                    style={{ width: `${taskProgress}%` }}
                  />
                </div>
                <p className="text-[11px] sm:text-xs text-[#7c7b77] truncate">
                  {completedTasks} dari {tasks.length} tugas panitia selesai ({taskProgress}%)
                </p>
              </div>

              <div className="text-right shrink-0 pl-1">
                <p className="text-2xl sm:text-[26px] font-extrabold text-[#24211c] leading-none tabular-nums">
                  {completedTasks}
                </p>
                <p className="text-[10.5px] text-[#7c7b77] mt-1 font-medium">selesai</p>
              </div>
            </button>

            {/* Row 3: Saldo Kas Operasional */}
            <button
              type="button"
              onClick={() => setActiveTab('keuangan')}
              className="w-full flex items-center gap-3.5 sm:gap-4 p-3 sm:p-3.5 rounded-2xl hover:bg-[#faf8f3] transition-colors text-left group cursor-pointer"
            >
              <div className="relative w-12 h-12 sm:w-14 sm:h-14 rounded-2xl bg-[linear-gradient(155deg,#769182_0%,#5d7568_50%,#485c52_100%)] text-white flex items-center justify-center shrink-0 shadow-[0_6px_14px_-4px_rgba(93,117,104,0.42)] overflow-hidden">
                <span
                  aria-hidden="true"
                  className="absolute inset-x-1.5 top-1 h-3 rounded-full bg-white/25 pointer-events-none"
                />
                <DollarSign className="w-6 h-6 relative z-10" />
              </div>

              <div className="flex-1 min-w-0">
                <p className="text-[13.5px] sm:text-sm font-bold text-[#24211c] group-hover:text-[#675c37] transition-colors truncate">
                  Saldo Kas Operasional
                </p>
                <div className="w-full h-2 rounded-full bg-[#efede7] overflow-hidden mt-2 mb-1.5">
                  <div
                    className="h-full rounded-full bg-[#5d7568] transition-all duration-500"
                    style={{ width: `${saldoPercent}%` }}
                  />
                </div>
                <p className="text-[11px] sm:text-xs text-[#7c7b77] truncate">
                  Masuk {formatIDR(totalPemasukan)} · Keluar {formatIDR(totalPengeluaran)}
                </p>
              </div>

              <div className="text-right shrink-0 pl-1">
                <p className="text-lg sm:text-xl font-extrabold text-[#5d7568] leading-none tabular-nums">
                  {formatCompactIDR(saldoSisa)}
                </p>
                <p className="text-[10.5px] text-[#7c7b77] mt-1 font-medium">sisa saldo</p>
              </div>
            </button>
          </div>

          <p className="text-[11px] text-[#7c7b77] px-1">
            Rekapitulasi otomatis disinkronkan dari data nominasi, keuangan &amp; koordinasi panitia.
          </p>
        </section>
      )}

      {/* 4. Sebaran per Kategori (exact filter pill + compact square tile matrix from screenshot) */}
      {!isPetugas && categoryStats.length > 0 && (
        <section className="space-y-3">
          <div className="flex items-center justify-between gap-2 px-1">
            <h3 className="text-[15px] sm:text-base font-extrabold text-[#24211c]">
              Sebaran per Kategori
            </h3>
            <span className="text-[11px] sm:text-xs text-[#7c7b77] font-medium tabular-nums whitespace-nowrap">
              {filledCategoriesCount}/{categoryStats.length} terisi · {winnerCategoriesCount} ada pemenang
            </span>
          </div>

          {/* Interactive Filter Pills */}
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-0.5 px-0.5">
            {(
              [
                { id: 'semua', label: 'Semua' },
                { id: 'terisi', label: 'Ada Nominasi' },
                { id: 'kosong', label: 'Belum Terisi' },
              ] as const
            ).map((btn) => {
              const active = categoryFilter === btn.id;
              return (
                <button
                  key={btn.id}
                  type="button"
                  onClick={() => setCategoryFilter(btn.id)}
                  className={`px-4 py-1.5 rounded-full text-xs font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer border ${
                    active
                      ? 'bg-[#8a7c4c] border-[#8a7c4c] text-white shadow-xs'
                      : 'bg-white border-[rgba(36,33,28,0.14)] text-[#24211c] hover:border-[#8a7c4c]/50'
                  }`}
                >
                  {btn.label}
                </button>
              );
            })}
          </div>

          {/* Compact Square Letter Tiles Card */}
          <div className="bg-white border border-[rgba(36,33,28,0.08)] rounded-[28px] p-4 sm:p-5 shadow-[0_10px_28px_-12px_rgba(36,33,28,0.09)]">
            {filteredCategoryStats.length > 0 ? (
              <div className="flex items-center gap-2.5 overflow-x-auto no-scrollbar pb-1 sm:flex-wrap">
                {filteredCategoryStats.map((cat) => {
                  const hasWinner = cat.winners > 0;
                  const hasNom = cat.count > 0;
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => {
                        if (onSelectNominationBranch) {
                          onSelectNominationBranch(cat.id);
                        } else {
                          setActiveTab('nominasi');
                        }
                      }}
                      title={`${cat.title}: ${cat.count} nominasi`}
                      className={`w-[54px] h-[54px] sm:w-[60px] sm:h-[60px] rounded-2xl border-2 flex flex-col items-center justify-center shrink-0 transition-transform hover:-translate-y-0.5 cursor-pointer ${
                        hasWinner
                          ? 'bg-[#f2eee3] border-[#8a7c4c] text-[#24211c]'
                          : hasNom
                          ? 'bg-[#f7f6f2] border-[#c3b68b] text-[#675c37]'
                          : 'bg-white border-[rgba(36,33,28,0.18)] text-[#7c7b77]'
                      }`}
                    >
                      <span className="text-sm font-extrabold leading-none">{cat.code}</span>
                      <span className="text-[11px] font-semibold mt-1 leading-none tabular-nums opacity-85">
                        {cat.count}
                      </span>
                    </button>
                  );
                })}
              </div>
            ) : (
              <p className="text-center text-xs text-[#7c7b77] py-4">
                Tidak ada kategori pada filter ini.
              </p>
            )}

            {/* Legend Row */}
            <div className="flex flex-wrap items-center justify-center sm:justify-start gap-x-5 gap-y-1.5 mt-4 pt-3 border-t border-[rgba(36,33,28,0.06)] text-[11px] text-[#7c7b77] font-medium">
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-[#8a7c4c]" />
                <span>Ada pemenang</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-[#c3b68b]" />
                <span>Ada nominasi</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full border border-[rgba(36,33,28,0.28)] bg-white" />
                <span>Belum terisi</span>
              </span>
            </div>
          </div>
        </section>
      )}

      {/* 5. Countdown Deadline Agenda & Elegant Daily Rotating Poster */}
      {!isPetugas && onAddAgendaDeadline && onUpdateAgendaDeadline && onDeleteAgendaDeadline && (
        <div className="grid grid-cols-1 xl:grid-cols-[330px_1fr] gap-4 items-start">
          <MiladCountdownPosterCard
            items={agendaDeadlines}
            selectedId={selectedAgendaId}
            onSelectId={setSelectedAgendaId}
            isAdmin={Boolean(isAdmin)}
            onAddNew={() => setAgendaAddTrigger((c) => c + 1)}
          />
          <AgendaCountdownPanel
            items={agendaDeadlines}
            tasks={tasks}
            isAdmin={Boolean(isAdmin)}
            compact
            selectedId={selectedAgendaId}
            onSelectId={setSelectedAgendaId}
            externalAddTrigger={agendaAddTrigger}
            onAdd={onAddAgendaDeadline}
            onUpdate={onUpdateAgendaDeadline}
            onDelete={onDeleteAgendaDeadline}
            onOpenFullView={onOpenAgendaDeadlineView}
          />
        </div>
      )}

      {/* 6. Supporting Sections Styled with Matching Rounded-3xl Shape */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Column 1: Pemenang Ditetapkan & Dokumen Resmi */}
        <div className="space-y-4">
          {!isPetugas && (
            <div className="bg-white border border-[rgba(36,33,28,0.08)] rounded-[28px] p-5 shadow-[0_10px_28px_-12px_rgba(36,33,28,0.08)]">
              <div className="flex items-center justify-between pb-3 mb-3 border-b border-[rgba(36,33,28,0.07)]">
                <div>
                  <h3 className="font-extrabold text-sm text-[#24211c]">Pemenang Ditetapkan</h3>
                  <p className="text-[11px] text-[#7c7b77]">Penerima anugerah utama</p>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveTab('sertifikat')}
                  className="text-xs font-bold text-[#8a7c4c] hover:underline cursor-pointer"
                >
                  Cetak Semua
                </button>
              </div>

              <div className="space-y-2.5">
                {nominations
                  .filter((n) => n.status === 'Pemenang')
                  .slice(0, 5)
                  .map((nom) => {
                    const cat = categories.find((c) => c.id === nom.categoryId);
                    return (
                      <div
                        key={nom.id}
                        className="flex items-center justify-between p-3 rounded-2xl bg-[#f7f6f2] border border-[rgba(36,33,28,0.06)] text-xs"
                      >
                        <div className="flex items-center gap-2.5 truncate">
                          <span className="w-8 h-8 rounded-xl bg-[#f2eee3] text-[#8a7c4c] flex items-center justify-center shrink-0">
                            <Trophy className="w-4 h-4" />
                          </span>
                          <div className="truncate">
                            <p className="font-bold text-[#24211c] truncate">
                              {nom.candidateName}
                            </p>
                            <p className="text-[10.5px] text-[#7c7b77] truncate">
                              {cat?.title || 'Kategori'}
                            </p>
                          </div>
                        </div>
                        <span className="font-bold text-[#675c37] tabular-nums text-[11px] shrink-0 pl-2">
                          {nom.score} Pts
                        </span>
                      </div>
                    );
                  })}

                {nominations.filter((n) => n.status === 'Pemenang').length === 0 && (
                  <p className="text-center text-[#7c7b77] text-xs italic py-4">
                    Belum ada calon yang ditetapkan sebagai pemenang.
                  </p>
                )}
              </div>
            </div>
          )}

          {/* Quick Access Card: Surat & SK */}
          <div className="bg-white border border-[rgba(36,33,28,0.08)] rounded-[28px] p-5 shadow-[0_10px_28px_-12px_rgba(36,33,28,0.08)]">
            <div className="flex items-center gap-3.5">
              <div className="w-12 h-12 rounded-2xl bg-[#f2eee3] text-[#8a7c4c] flex items-center justify-center shrink-0">
                <FileCheck className="w-6 h-6" />
              </div>
              <div className="flex-1 min-w-0">
                <h4 className="font-extrabold text-sm text-[#24211c]">
                  Surat &amp; Ketentuan Resmi
                </h4>
                <p className="text-[11px] text-[#7c7b77]">
                  SK penetapan pemenang &amp; juknis penganugerahan
                </p>
              </div>
            </div>
            <div className="mt-3.5 pt-3 border-t border-[rgba(36,33,28,0.07)] flex justify-end">
              <button
                type="button"
                onClick={() => setActiveTab('surat')}
                className="text-xs font-bold text-[#8a7c4c] hover:underline flex items-center gap-1 cursor-pointer"
              >
                <span>Buka Dokumen</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>

        {/* Column 2: Grafik Keuangan */}
        <div className="space-y-4">
          {!isPetugas && (
            <div className="bg-white border border-[rgba(36,33,28,0.07)] rounded-[28px] p-5 shadow-[0_8px_24px_-14px_rgba(36,33,28,0.09)] h-full flex flex-col">
              <div className="flex items-center justify-between pb-3 mb-2 border-b border-[rgba(36,33,28,0.07)]">
                <div>
                  <h3 className="font-bold text-sm text-[#24211c]">
                    Grafik Pengeluaran per Kategori
                  </h3>
                  <p className="text-[11px] text-[#7c7b77]">
                    Distribusi biaya perlengkapan, konsumsi &amp; piagam
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveTab('keuangan')}
                  className="text-xs font-semibold text-[#8a7c4c] hover:underline flex items-center gap-1 cursor-pointer shrink-0"
                >
                  <span>Buku Kas</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>

              {chartData.length > 0 ? (
                <div className="h-56 w-full pt-2 flex-1">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      data={chartData}
                      margin={{ top: 5, right: 10, left: -25, bottom: 20 }}
                    >
                      <XAxis
                        dataKey="name"
                        tick={{ fontSize: 10, fill: '#7c7b77' }}
                        interval={0}
                        angle={-10}
                        textAnchor="end"
                      />
                      <YAxis
                        tick={{ fontSize: 10, fill: '#7c7b77' }}
                        tickFormatter={(v) => `${v / 1000}k`}
                      />
                      <Tooltip
                        formatter={(val: number) => [formatIDR(val), 'Biaya']}
                        contentStyle={{
                          backgroundColor: '#ffffff',
                          borderRadius: '14px',
                          border: '1px solid rgba(36,33,28,0.12)',
                          color: '#24211c',
                          fontSize: '11px',
                          padding: '8px 12px',
                        }}
                      />
                      <Bar dataKey="total" radius={[8, 8, 0, 0]}>
                        {chartData.map((_, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              ) : (
                <div className="flex-1 flex flex-col items-center justify-center text-center py-8 px-4 gap-2">
                  <div className="w-12 h-12 rounded-2xl bg-[#f7f6f2] text-[#8a7c4c] flex items-center justify-center">
                    <BarChart3 className="w-6 h-6" />
                  </div>
                  <p className="text-xs font-semibold text-[#24211c]">
                    Belum ada transaksi pengeluaran
                  </p>
                  <p className="text-[11px] text-[#7c7b77] max-w-[260px]">
                    Catat pengeluaran di menu Keuangan untuk melihat grafik distribusi biaya.
                  </p>
                  <button
                    type="button"
                    onClick={onOpenAddTransaction}
                    className="mt-1 px-4 py-2 rounded-full bg-[#f2eee3] hover:bg-[#e5dfd0] text-[#675c37] text-xs font-semibold transition-colors cursor-pointer"
                  >
                    Catat Transaksi
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
