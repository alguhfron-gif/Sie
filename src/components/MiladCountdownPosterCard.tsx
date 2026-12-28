import React, { useEffect, useMemo, useState } from 'react';
import {
  Download,
  Loader2,
  ChevronLeft,
  ChevronRight,
  Plus,
  CalendarClock,
  RotateCcw,
} from 'lucide-react';
import { AgendaDeadline } from '../types';
import {
  computeCountdown,
  formatIndonesianDeadlineDate,
  padTwo,
} from '../utils/agendaCountdown';
import {
  DAILY_POSTER_THEMES,
  PosterMotif,
  formatTodayFullIndonesianDate,
  getTodayThemeIndex,
} from './dailyPosterThemes';
import { exportDailyElegantPosterPng } from './posterCanvasExport';

interface MiladCountdownPosterCardProps {
  items: AgendaDeadline[];
  selectedId?: string | null;
  onSelectId?: (id: string) => void;
  isAdmin?: boolean;
  onAddNew?: () => void;
}

const MotifBackdrop: React.FC<{ motif: PosterMotif; strokeClass: string }> = ({
  motif,
  strokeClass,
}) => {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 360 580"
      className={`absolute inset-0 w-full h-full pointer-events-none ${strokeClass}`}
      fill="none"
      stroke="currentColor"
      strokeWidth="1"
    >
      {motif === 'rosette' && (
        <g transform="translate(180 236)">
          <circle r="118" />
          <circle r="98" />
          <rect x="-76" y="-76" width="152" height="152" />
          <rect x="-76" y="-76" width="152" height="152" transform="rotate(45)" />
          <rect x="-52" y="-52" width="104" height="104" />
          <rect x="-52" y="-52" width="104" height="104" transform="rotate(45)" />
        </g>
      )}

      {motif === 'arch' && (
        <g>
          <path d="M52 420 L52 195 Q52 94 180 68 Q308 94 308 195 L308 420" />
          <path d="M64 420 L64 202 Q64 110 180 86 Q296 110 296 202 L296 420" strokeWidth="0.7" />
        </g>
      )}

      {motif === 'compass' && (
        <g transform="translate(180 236)">
          <circle r="60" />
          <circle r="86" />
          <circle r="112" />
          <circle r="138" />
          {[0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map((deg) => (
            <line key={deg} x1="0" y1="-60" x2="0" y2="-142" transform={`rotate(${deg})`} />
          ))}
        </g>
      )}

      {motif === 'lattice' && (
        <g>
          {[-240, -180, -120, -60, 0, 60, 120, 180, 240, 300, 360].map((offset) => (
            <React.Fragment key={offset}>
              <line x1={offset} y1="0" x2={offset + 380} y2="380" />
              <line x1={offset} y1="380" x2={offset + 380} y2="0" />
            </React.Fragment>
          ))}
        </g>
      )}

      {motif === 'medallion' && (
        <g>
          <circle cx="180" cy="236" r="84" />
          <circle cx="180" cy="236" r="106" />
          <circle cx="180" cy="236" r="128" />
          <circle cx="24" cy="24" r="56" strokeWidth="0.8" />
          <circle cx="336" cy="24" r="56" strokeWidth="0.8" />
          <circle cx="24" cy="556" r="56" strokeWidth="0.8" />
          <circle cx="336" cy="556" r="56" strokeWidth="0.8" />
        </g>
      )}

      {motif === 'diamond' && (
        <g transform="translate(180 236)">
          <polygon points="0,-102 82,0 0,102 -82,0" />
          <polygon points="0,-130 106,0 0,130 -106,0" />
          <polygon points="0,-156 128,0 0,156 -128,0" strokeWidth="0.7" />
        </g>
      )}

      {motif === 'octagram' && (
        <g transform="translate(180 236)">
          <polygon points="0,-118 83,-83 118,0 83,83 0,118 -83,83 -118,0 -83,-83" />
          <polygon
            points="0,-102 72,-72 102,0 72,72 0,102 -72,72 -102,0 -72,-72"
            transform="rotate(22.5)"
          />
          <rect x="-56" y="-56" width="112" height="112" />
          <rect x="-56" y="-56" width="112" height="112" transform="rotate(45)" />
        </g>
      )}
    </svg>
  );
};

export const MiladCountdownPosterCard: React.FC<MiladCountdownPosterCardProps> = ({
  items,
  selectedId,
  onSelectId,
  isAdmin = true,
  onAddNew,
}) => {
  const [nowMs, setNowMs] = useState<number>(() => Date.now());
  const [isExporting, setIsExporting] = useState(false);
  // null means automatic daily rotation following the local calendar day
  const [previewThemeOffset, setPreviewThemeOffset] = useState<number | null>(null);

  useEffect(() => {
    const timer = setInterval(() => setNowMs(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);

  const todayThemeIndex = useMemo(() => getTodayThemeIndex(nowMs), [nowMs]);
  const activeThemeIndex =
    previewThemeOffset !== null ? previewThemeOffset : todayThemeIndex;
  const theme = DAILY_POSTER_THEMES[activeThemeIndex] || DAILY_POSTER_THEMES[0];
  const isCustomPreview = previewThemeOffset !== null && previewThemeOffset !== todayThemeIndex;

  // Sort active upcoming first, then overdue, then completed
  const orderedItems = useMemo(() => {
    return [...items]
      .map((item) => ({
        item,
        cd: computeCountdown(item.targetDate, item.targetTime, nowMs, Boolean(item.isCompleted)),
      }))
      .sort((a, b) => {
        if (Boolean(a.item.isCompleted) !== Boolean(b.item.isCompleted)) {
          return a.item.isCompleted ? 1 : -1;
        }
        const aOverdue = a.cd.isPast && !a.item.isCompleted;
        const bOverdue = b.cd.isPast && !b.item.isCompleted;
        if (aOverdue !== bOverdue) return aOverdue ? 1 : -1;
        return (a.cd.targetMs ?? Number.MAX_SAFE_INTEGER) - (b.cd.targetMs ?? Number.MAX_SAFE_INTEGER);
      });
  }, [items, nowMs]);

  const activeIndex = useMemo(() => {
    if (orderedItems.length === 0) return -1;
    if (selectedId) {
      const idx = orderedItems.findIndex((e) => e.item.id === selectedId);
      if (idx !== -1) return idx;
    }
    return 0;
  }, [orderedItems, selectedId]);

  const currentEntry = activeIndex >= 0 ? orderedItems[activeIndex] : null;
  const cd = currentEntry?.cd || null;
  const activeItem = currentEntry?.item || null;
  const isOverdue = Boolean(cd && cd.isPast && activeItem && !activeItem.isCompleted);
  const displayDays = cd ? cd.days : 0;

  const handleStepAgenda = (delta: number) => {
    if (orderedItems.length <= 1 || !onSelectId) return;
    const nextIdx = (activeIndex + delta + orderedItems.length) % orderedItems.length;
    onSelectId(orderedItems[nextIdx].item.id);
  };

  const handleStepTheme = (delta: number) => {
    const next = (activeThemeIndex + delta + DAILY_POSTER_THEMES.length) % DAILY_POSTER_THEMES.length;
    setPreviewThemeOffset(next === todayThemeIndex ? null : next);
  };

  const handleDownload = async () => {
    if (!activeItem) return;
    setIsExporting(true);
    try {
      await exportDailyElegantPosterPng(activeItem, theme, nowMs);
    } finally {
      setIsExporting(false);
    }
  };

  const statusKicker = !activeItem
    ? 'Jadwal Agenda'
    : activeItem.isCompleted
    ? 'Agenda Selesai'
    : isOverdue
    ? 'Lewat Tenggat Waktu'
    : displayDays === 0
    ? 'Hari Ini Batas Waktu'
    : 'Menuju Batas Waktu';

  const subHeadline = !activeItem
    ? 'Belum Ada Deadline'
    : activeItem.isCompleted
    ? 'Telah Dituntaskan'
    : isOverdue
    ? 'Hari Terlewat'
    : displayDays === 0
    ? 'Segera Dituntaskan'
    : 'Hari Lagi Menuju';

  const todayDateLabel = useMemo(() => formatTodayFullIndonesianDate(nowMs), [nowMs]);
  const dayText = isOverdue ? `+${displayDays}` : String(displayDays);

  return (
    <div className="bg-white border border-[rgba(36,33,28,0.08)] rounded-[28px] p-3.5 sm:p-4 shadow-[0_10px_28px_-12px_rgba(36,33,28,0.09)] flex flex-col gap-3">
      {/* Elegant Auto-Rotating Daily Heritage Poster */}
      <div
        className={`relative w-full aspect-[9/14.8] max-w-[340px] mx-auto rounded-2xl overflow-hidden shadow-lg select-none flex flex-col transition-colors duration-300 ${theme.bgClass}`}
      >
        {/* Soft Ambient Spotlight */}
        <div aria-hidden="true" className={`absolute inset-0 pointer-events-none ${theme.glowClass}`} />

        {/* Day-Specific Geometric Architectural Motif */}
        <MotifBackdrop motif={theme.motif} strokeClass={theme.ornamentStrokeClass} />

        {/* Double Hairline Fine-Art Frame */}
        <div
          aria-hidden="true"
          className={`absolute inset-2.5 rounded-xl border pointer-events-none ${theme.outerBorderClass}`}
        />
        <div
          aria-hidden="true"
          className={`absolute inset-3.5 rounded-lg border pointer-events-none ${theme.innerBorderClass}`}
        />
        {/* Crisp Corner Brackets */}
        <span
          aria-hidden="true"
          className={`absolute top-2.5 left-2.5 w-3.5 h-3.5 border-t-2 border-l-2 rounded-tl-xs pointer-events-none ${theme.cornerAccentClass}`}
        />
        <span
          aria-hidden="true"
          className={`absolute top-2.5 right-2.5 w-3.5 h-3.5 border-t-2 border-r-2 rounded-tr-xs pointer-events-none ${theme.cornerAccentClass}`}
        />
        <span
          aria-hidden="true"
          className={`absolute bottom-2.5 left-2.5 w-3.5 h-3.5 border-b-2 border-l-2 rounded-bl-xs pointer-events-none ${theme.cornerAccentClass}`}
        />
        <span
          aria-hidden="true"
          className={`absolute bottom-2.5 right-2.5 w-3.5 h-3.5 border-b-2 border-r-2 rounded-br-xs pointer-events-none ${theme.cornerAccentClass}`}
        />

        {/* Top Header: Official Logo & Quiet Daily Date */}
        <div className="relative z-10 flex flex-col items-center pt-7 pb-2 px-6 text-center gap-2">
          <img
            src="/logo-milad.png"
            alt="Sidogiri 290th"
            className={`w-28 h-auto object-contain transition-all duration-300 ${theme.logoFilterClass}`}
          />
          <p className={`text-[10.5px] font-medium tracking-[0.06em] ${theme.topMetaClass}`}>
            {todayDateLabel}
          </p>
        </div>

        {/* Center Hero Countdown */}
        <div className="relative z-10 flex-1 flex flex-col items-center justify-center px-6 py-2 text-center">
          <p
            className={`text-[11px] font-medium tracking-[0.08em] mb-1.5 ${
              isOverdue ? theme.overdueAccentClass : theme.kickerClass
            }`}
          >
            {statusKicker}
          </p>

          {activeItem ? (
            <div
              className={`font-['Playfair_Display',Georgia,serif] font-bold leading-none tabular-nums tracking-tight ${
                isOverdue ? theme.overdueNumeralClass : theme.numeralClass
              } ${dayText.length >= 3 ? 'text-[76px] sm:text-[84px]' : 'text-[96px] sm:text-[106px]'}`}
            >
              {dayText}
            </div>
          ) : (
            <div className="py-3">
              <CalendarClock className={`w-14 h-14 ${theme.kickerClass} opacity-80`} />
            </div>
          )}

          {/* Ornamental Hairline + Center Diamond Divider */}
          <div aria-hidden="true" className="w-40 flex items-center justify-center gap-2.5 my-3.5">
            <span className={`flex-1 h-px ${theme.dividerLineClass}`} />
            <span
              className={`w-2 h-2 rotate-45 border ${
                isOverdue ? 'border-[#e88c8c]' : theme.dividerDiamondClass
              }`}
            />
            <span className={`flex-1 h-px ${theme.dividerLineClass}`} />
          </div>

          <h4
            className={`font-['Playfair_Display',Georgia,serif] font-bold text-[20px] sm:text-[22px] leading-snug text-balance ${theme.sublabelClass}`}
          >
            {subHeadline}
          </h4>

          {activeItem ? (
            <div className="mt-2.5 space-y-1 max-w-[248px]">
              <p
                className={`text-[14px] sm:text-[15px] font-semibold leading-snug line-clamp-2 text-balance ${theme.titleClass}`}
              >
                {activeItem.title}
              </p>
              {(activeItem.category || activeItem.pic) && (
                <p className={`text-[11px] font-medium truncate ${theme.metaClass}`}>
                  {[activeItem.category, activeItem.pic ? `PIC: ${activeItem.pic}` : '']
                    .filter(Boolean)
                    .join(' · ')}
                </p>
              )}
            </div>
          ) : (
            <p className={`mt-2 text-[11.5px] leading-relaxed max-w-[230px] ${theme.descClass}`}>
              Tambahkan deadline agenda agar hitungan mundur tampil otomatis setiap hari.
            </p>
          )}
        </div>

        {/* Bottom Anchor Section */}
        <div
          className={`relative z-10 px-6 pt-4 pb-6 text-center flex flex-col items-center gap-2 ${theme.footerSectionClass}`}
        >
          {activeItem && cd ? (
            <>
              <p
                className={`text-[10.5px] font-medium tracking-[0.08em] ${theme.footerLabelClass}`}
              >
                Batas Waktu Agenda
              </p>
              <p className={`text-[13px] font-semibold leading-snug ${theme.footerDateClass}`}>
                {formatIndonesianDeadlineDate(activeItem.targetDate, activeItem.targetTime)}
              </p>
              {!activeItem.isCompleted && (
                <div
                  className={`inline-flex items-center gap-1.5 px-4 py-1 font-mono text-[12px] font-semibold tabular-nums tracking-[0.08em] ${theme.clockClass}`}
                >
                  <span>{padTwo(cd.hours)}</span>
                  <span className="opacity-50">:</span>
                  <span>{padTwo(cd.minutes)}</span>
                  <span className="opacity-50">:</span>
                  <span>{padTwo(cd.seconds)}</span>
                </div>
              )}
              {activeItem.description && (
                <p className={`text-[10.5px] line-clamp-2 max-w-[240px] leading-snug ${theme.descClass}`}>
                  {activeItem.description}
                </p>
              )}
            </>
          ) : (
            isAdmin &&
            onAddNew && (
              <button
                type="button"
                onClick={onAddNew}
                className="px-4 py-2 bg-[#8a7c4c] hover:bg-[#6f633a] text-white rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 transition-colors duration-150 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Tambah Deadline Agenda</span>
              </button>
            )
          )}

          <p className={`mt-1 text-[9.5px] tracking-[0.04em] ${theme.signatureClass}`}>
            Sie Penganugerahan <span aria-hidden="true">·</span> Milad Sidogiri
          </p>
        </div>
      </div>

      {/* Controls Outside Poster Surface */}
      <div className="flex flex-col gap-2">
        {/* Daily Theme Preview Control */}
        <div className="flex items-center justify-between px-2 py-1.5 rounded-xl bg-[#f7f5ee] border border-[#e5dfd0] text-[11px]">
          <button
            type="button"
            onClick={() => handleStepTheme(-1)}
            className="p-1 rounded-lg hover:bg-[#e8e2d3] text-[#675c37] transition-colors cursor-pointer"
            title="Tema hari sebelumnya"
            aria-label="Tema hari sebelumnya"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>

          <div className="flex items-center gap-1.5 min-w-0 px-1">
            <span className="font-semibold text-[#4e4529] truncate">
              {theme.dayName} · {theme.themeName}
            </span>
            {isCustomPreview && (
              <button
                type="button"
                onClick={() => setPreviewThemeOffset(null)}
                className="inline-flex items-center gap-0.5 text-[10px] font-semibold text-[#8a7c4c] hover:text-[#4e4529] shrink-0 cursor-pointer whitespace-nowrap"
                title="Kembali ke tema hari ini"
                aria-label="Kembali ke tema hari ini"
              >
                <RotateCcw className="w-3 h-3" />
                <span>Hari ini</span>
              </button>
            )}
          </div>

          <button
            type="button"
            onClick={() => handleStepTheme(1)}
            className="p-1 rounded-lg hover:bg-[#e8e2d3] text-[#675c37] transition-colors cursor-pointer"
            title="Tema hari berikutnya"
            aria-label="Tema hari berikutnya"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        {/* Agenda Switcher */}
        {orderedItems.length > 1 && (
          <div className="flex items-center justify-between px-2 py-1.5 rounded-xl bg-[#faf8f3] border border-[#e8e2d4] text-[11px]">
            <button
              type="button"
              onClick={() => handleStepAgenda(-1)}
              className="p-1 rounded-lg hover:bg-[#ece6d7] text-[#675c37] transition-colors cursor-pointer"
              title="Agenda sebelumnya"
              aria-label="Agenda sebelumnya"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <span className="font-medium text-[#675c37] tabular-nums truncate px-2">
              Agenda {activeIndex + 1} / {orderedItems.length}
            </span>
            <button
              type="button"
              onClick={() => handleStepAgenda(1)}
              className="p-1 rounded-lg hover:bg-[#ece6d7] text-[#675c37] transition-colors cursor-pointer"
              title="Agenda berikutnya"
              aria-label="Agenda berikutnya"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Primary Export Button */}
        {activeItem && (
          <button
            type="button"
            onClick={handleDownload}
            disabled={isExporting}
            className="w-full py-2.5 px-4 bg-[#8a7c4c] hover:bg-[#675c37] text-white rounded-xl text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors duration-150 cursor-pointer disabled:opacity-60"
          >
            {isExporting ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Download className="w-3.5 h-3.5" />
            )}
            <span>{isExporting ? 'Membuat PNG...' : 'Unduh Poster Story'}</span>
          </button>
        )}
      </div>
    </div>
  );
};
