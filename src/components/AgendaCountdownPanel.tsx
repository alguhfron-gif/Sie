import React, { useEffect, useMemo, useState } from 'react';
import {
  Timer,
  CalendarClock,
  Plus,
  Edit2,
  Trash2,
  CheckCircle2,
  AlertTriangle,
  Clock,
  ArrowRight,
  RotateCcw,
  X,
} from 'lucide-react';
import { AgendaDeadline, CommitteeTask } from '../types';
import {
  computeCountdown,
  formatIndonesianDeadlineDate,
  padTwo,
  parseAgendaTargetMs,
} from '../utils/agendaCountdown';

interface AgendaCountdownPanelProps {
  items: AgendaDeadline[];
  tasks?: CommitteeTask[];
  isAdmin?: boolean;
  compact?: boolean;
  selectedId?: string | null;
  onSelectId?: (id: string) => void;
  externalAddTrigger?: number;
  onAdd: (item: Omit<AgendaDeadline, 'id' | 'updatedAt'>) => Promise<void> | void;
  onUpdate: (item: AgendaDeadline) => Promise<void> | void;
  onDelete: (id: string) => Promise<void> | void;
  onOpenFullView?: () => void;
}

const CATEGORY_OPTIONS = ['Nominasi', 'Rapat', 'Verifikasi', 'Acara', 'Lainnya'] as const;

export const AgendaCountdownPanel: React.FC<AgendaCountdownPanelProps> = ({
  items,
  tasks = [],
  isAdmin = true,
  compact = false,
  selectedId = null,
  onSelectId,
  externalAddTrigger = 0,
  onAdd,
  onUpdate,
  onDelete,
  onOpenFullView,
}) => {
  const [nowMs, setNowMs] = useState<number>(() => Date.now());
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<AgendaDeadline | null>(null);
  const [pendingDeleteId, setPendingDeleteId] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  // Form state
  const [title, setTitle] = useState('');
  const [targetDate, setTargetDate] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() + 3);
    return d.toISOString().split('T')[0];
  });
  const [targetTime, setTargetTime] = useState('23:59');
  const [category, setCategory] = useState<string>('Nominasi');
  const [pic, setPic] = useState('');
  const [description, setDescription] = useState('');

  useEffect(() => {
    const timer = setInterval(() => {
      setNowMs(Date.now());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    if (!isModalOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeModal();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isModalOpen]);

  useEffect(() => {
    if (externalAddTrigger > 0 && isAdmin) {
      openAddModal();
    }
  }, [externalAddTrigger, isAdmin]);

  const sortedEntries = useMemo(() => {
    return items
      .map((item) => ({
        item,
        targetMs: parseAgendaTargetMs(item.targetDate, item.targetTime) ?? Number.MAX_SAFE_INTEGER,
        countdown: computeCountdown(item.targetDate, item.targetTime, nowMs, Boolean(item.isCompleted)),
      }))
      .sort((a, b) => {
        // Completed last
        if (Boolean(a.item.isCompleted) !== Boolean(b.item.isCompleted)) {
          return a.item.isCompleted ? 1 : -1;
        }
        // Upcoming before overdue when both incomplete? Keep overdue first if urgently past, else soonest
        const aOverdue = a.countdown.isPast && !a.item.isCompleted;
        const bOverdue = b.countdown.isPast && !b.item.isCompleted;
        if (aOverdue !== bOverdue) {
          return aOverdue ? 1 : -1;
        }
        return a.targetMs - b.targetMs;
      });
  }, [items, nowMs]);

  const activeCount = useMemo(
    () => items.filter((i) => !i.isCompleted).length,
    [items]
  );

  const overdueCount = useMemo(
    () => sortedEntries.filter((e) => !e.item.isCompleted && e.countdown.isPast).length,
    [sortedEntries]
  );

  const spotlightEntry = useMemo(() => {
    const upcoming = sortedEntries.find((e) => !e.item.isCompleted && !e.countdown.isPast);
    if (upcoming) return upcoming;
    return sortedEntries.find((e) => !e.item.isCompleted) || null;
  }, [sortedEntries]);

  const visibleEntries = compact ? sortedEntries.slice(0, 5) : sortedEntries;

  // Upcoming incomplete task deadlines (optional quick reminder summary)
  const upcomingTaskReminders = useMemo(() => {
    if (compact) return [];
    return tasks
      .filter((t) => t.status !== 'Selesai' && t.dueDate)
      .map((t) => ({
        task: t,
        countdown: computeCountdown(t.dueDate, '23:59', nowMs, false),
      }))
      .sort((a, b) => (a.countdown.targetMs ?? 0) - (b.countdown.targetMs ?? 0))
      .slice(0, 6);
  }, [tasks, nowMs, compact]);

  const openAddModal = () => {
    const defaultDate = new Date();
    defaultDate.setDate(defaultDate.getDate() + 3);
    setEditingItem(null);
    setTitle('');
    setTargetDate(defaultDate.toISOString().split('T')[0]);
    setTargetTime('23:59');
    setCategory('Nominasi');
    setPic('');
    setDescription('');
    setFormError(null);
    setIsModalOpen(true);
  };

  const openEditModal = (item: AgendaDeadline) => {
    setEditingItem(item);
    setTitle(item.title);
    setTargetDate(item.targetDate);
    setTargetTime(item.targetTime || '23:59');
    setCategory(item.category || 'Nominasi');
    setPic(item.pic || '');
    setDescription(item.description || '');
    setFormError(null);
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setEditingItem(null);
    setFormError(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedTitle = title.trim();
    if (!trimmedTitle) {
      setFormError('Judul agenda wajib diisi.');
      return;
    }
    if (!targetDate) {
      setFormError('Tanggal target deadline wajib dipilih.');
      return;
    }

    setIsSaving(true);
    setFormError(null);
    try {
      const payload = {
        title: trimmedTitle,
        targetDate,
        targetTime: targetTime.trim() || '23:59',
        category: category || 'Lainnya',
        pic: pic.trim() || undefined,
        description: description.trim() || undefined,
      };
      if (editingItem) {
        await onUpdate({
          ...editingItem,
          ...payload,
          updatedAt: new Date().toISOString(),
        });
      } else {
        await onAdd({
          ...payload,
          isCompleted: false,
        });
      }
      closeModal();
    } catch {
      setFormError('Gagal menyimpan agenda. Periksa koneksi Anda dan coba lagi.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleToggleComplete = async (item: AgendaDeadline) => {
    await onUpdate({
      ...item,
      isCompleted: !item.isCompleted,
      updatedAt: new Date().toISOString(),
    });
  };

  const handleConfirmDelete = async (id: string) => {
    setPendingDeleteId(null);
    await onDelete(id);
  };

  const urgencyBadgeClasses = (urgency: string) => {
    switch (urgency) {
      case 'completed':
        return 'bg-emerald-50 text-emerald-800 border-emerald-200';
      case 'overdue':
        return 'bg-rose-50 text-rose-800 border-rose-200';
      case 'critical':
        return 'bg-rose-100 text-rose-900 border-rose-300';
      case 'soon':
        return 'bg-amber-50 text-amber-900 border-amber-300';
      default:
        return 'bg-[#f2eee3] text-[#675c37] border-[#c3b68b]/60';
    }
  };

  const urgencyLabel = (urgency: string, isPast: boolean) => {
    switch (urgency) {
      case 'completed':
        return 'Selesai';
      case 'overdue':
        return 'Lewat Tenggat';
      case 'critical':
        return 'Mendesak (<24j)';
      case 'soon':
        return 'Segera';
      default:
        return isPast ? 'Lewat Tenggat' : 'Terjadwal';
    }
  };

  return (
    <div className="bg-white border border-[rgba(36,33,28,0.08)] rounded-[28px] p-4 sm:p-5 shadow-[0_10px_28px_-12px_rgba(36,33,28,0.09)] space-y-4">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-[rgba(36,33,28,0.08)]">
        <div className="flex items-start sm:items-center space-x-3">
          <div className="w-10 h-10 rounded-xl bg-[#f2eee3] border border-[#c3b68b]/50 text-[#8a7c4c] flex items-center justify-center shrink-0">
            <Timer className="w-5 h-5" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="font-extrabold text-sm sm:text-base text-[#24211c] tracking-tight">
                Countdown Deadline Agenda
              </h3>
              <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-[#f2eee3] text-[#675c37] border border-[#c3b68b]/50">
                {activeCount} Aktif
              </span>
              {overdueCount > 0 && (
                <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-rose-50 text-rose-800 border border-rose-200">
                  {overdueCount} Lewat Tenggat
                </span>
              )}
            </div>
            <p className="text-[11px] text-[#7c7b77] mt-0.5">
              Hitung mundur otomatis untuk mengingatkan batas waktu tiap agenda panitia
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {compact && onOpenFullView && (
            <button
              type="button"
              onClick={onOpenFullView}
              className="px-3 py-2 bg-[#faf8f4] hover:bg-[#efede7] border border-[rgba(36,33,28,0.12)] text-[#675c37] rounded-xl text-xs font-bold inline-flex items-center space-x-1 transition cursor-pointer"
            >
              <span>Kelola</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          )}
          {isAdmin && (
            <button
              type="button"
              onClick={openAddModal}
              className="px-3.5 py-2 bg-[#8a7c4c] hover:bg-[#675c37] text-white rounded-xl text-xs font-extrabold inline-flex items-center space-x-1.5 transition shadow-2xs cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Tambah Agenda</span>
            </button>
          )}
        </div>
      </div>

      {/* Spotlight Nearest Active Deadline */}
      {spotlightEntry && (
        <div
          className={`rounded-2xl p-4 sm:p-5 border flex flex-col lg:flex-row lg:items-center justify-between gap-4 ${
            spotlightEntry.countdown.isPast
              ? 'bg-rose-50/80 border-rose-200'
              : spotlightEntry.countdown.urgency === 'critical'
              ? 'bg-amber-50/80 border-amber-300'
              : 'bg-[#f7f5ee] border-[#c3b68b]'
          }`}
        >
          <div className="space-y-1 min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span
                className={`inline-flex items-center space-x-1 text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-md border ${urgencyBadgeClasses(
                  spotlightEntry.countdown.urgency
                )}`}
              >
                {spotlightEntry.countdown.isPast || spotlightEntry.countdown.urgency === 'critical' ? (
                  <AlertTriangle className="w-3 h-3" />
                ) : (
                  <CalendarClock className="w-3 h-3" />
                )}
                <span>
                  {spotlightEntry.countdown.isPast
                    ? 'Tenggat Terlewat'
                    : 'Deadline Terdekat'}
                </span>
              </span>
              {spotlightEntry.item.category && (
                <span className="text-[10px] font-bold text-[#675c37] bg-white/80 border border-[#dcd7cb] px-2 py-0.5 rounded-md">
                  {spotlightEntry.item.category}
                </span>
              )}
            </div>
            <h4 className="text-base sm:text-lg font-black text-[#24211c] leading-snug">
              {spotlightEntry.item.title}
            </h4>
            <p className="text-xs text-[#675c37] font-medium flex flex-wrap items-center gap-x-3 gap-y-0.5">
              <span>Target: <strong className="text-[#24211c]">{formatIndonesianDeadlineDate(spotlightEntry.item.targetDate, spotlightEntry.item.targetTime)}</strong></span>
              {spotlightEntry.item.pic && (
                <span>PIC: <strong className="text-[#24211c]">{spotlightEntry.item.pic}</strong></span>
              )}
            </p>
          </div>

          {/* Numeric Live Countdown Tiles */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            {[
              { label: 'Hari', value: spotlightEntry.countdown.days },
              { label: 'Jam', value: padTwo(spotlightEntry.countdown.hours) },
              { label: 'Menit', value: padTwo(spotlightEntry.countdown.minutes) },
              { label: 'Detik', value: padTwo(spotlightEntry.countdown.seconds) },
            ].map((unit) => (
              <div
                key={unit.label}
                className={`min-w-[54px] sm:min-w-[64px] px-2.5 py-2 rounded-xl border text-center shadow-2xs ${
                  spotlightEntry.countdown.isPast
                    ? 'bg-white border-rose-200 text-rose-800'
                    : 'bg-[#24211c] border-[#38342c] text-[#fcfbf9]'
                }`}
              >
                <div className="text-lg sm:text-2xl font-black leading-none tabular-nums">
                  {unit.value}
                </div>
                <div
                  className={`text-[9px] font-bold uppercase tracking-wider mt-1 ${
                    spotlightEntry.countdown.isPast ? 'text-rose-600' : 'text-[#c3b68b]'
                  }`}
                >
                  {unit.label}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Agenda Deadline Table / Column List */}
      {visibleEntries.length === 0 ? (
        <div className="bg-[#faf8f4] border border-dashed border-[#c3b68b] rounded-2xl p-6 text-center space-y-2">
          <CalendarClock className="w-8 h-8 text-[#8a7c4c] mx-auto opacity-80" />
          <p className="text-xs sm:text-sm font-bold text-[#24211c]">
            Belum ada jadwal deadline agenda yang ditambahkan.
          </p>
          <p className="text-[11px] text-[#7c7b77] max-w-md mx-auto">
            Tambahkan batas waktu seperti penutupan nominasi, rapat pleno, verifikasi berkas, atau hari pelaksanaan acara agar hitung mundur muncul otomatis.
          </p>
          {isAdmin && (
            <div className="pt-1">
              <button
                type="button"
                onClick={openAddModal}
                className="px-4 py-2 bg-[#8a7c4c] hover:bg-[#675c37] text-white rounded-xl text-xs font-extrabold inline-flex items-center space-x-1.5 transition cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Tambah Agenda Pertama</span>
              </button>
            </div>
          )}
        </div>
      ) : (
        <>
          {/* Desktop Table with Dedicated Count Column */}
          <div className="hidden md:block overflow-x-auto rounded-xl border border-[rgba(36,33,28,0.1)]">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-[#f7f6f2] text-[#675c37] uppercase tracking-wider text-[10px] font-extrabold border-b border-[rgba(36,33,28,0.1)]">
                  <th className="py-2.5 px-3.5">Agenda & Keterangan</th>
                  <th className="py-2.5 px-3.5 whitespace-nowrap">Batas Waktu</th>
                  <th className="py-2.5 px-3.5 whitespace-nowrap">Count / Sisa Waktu</th>
                  <th className="py-2.5 px-3.5 whitespace-nowrap text-center">Status</th>
                  {isAdmin && <th className="py-2.5 px-3.5 whitespace-nowrap text-right">Aksi</th>}
                </tr>
              </thead>
              <tbody className="divide-y divide-[rgba(36,33,28,0.06)]">
                {visibleEntries.map(({ item, countdown }) => {
                  const isSelected = Boolean(selectedId && selectedId === item.id);
                  return (
                  <tr
                    key={item.id}
                    onClick={() => onSelectId?.(item.id)}
                    className={`transition ${onSelectId ? 'cursor-pointer' : ''} ${
                      isSelected
                        ? 'bg-[#f2eee3] ring-1 ring-inset ring-[#c3b68b]'
                        : item.isCompleted
                        ? 'bg-[#faf8f4]/70 opacity-70'
                        : countdown.isPast
                        ? 'bg-rose-50/40 hover:bg-rose-50/70'
                        : 'hover:bg-[#faf8f4]'
                    }`}
                  >
                    <td className="py-3 px-3.5 max-w-[300px]">
                      <div className="flex items-start gap-2">
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span
                              className={`font-extrabold text-[#24211c] ${
                                item.isCompleted ? 'line-through text-[#7c7b77]' : ''
                              }`}
                            >
                              {item.title}
                            </span>
                            {item.category && (
                              <span className="text-[9.5px] font-bold px-1.5 py-0.5 rounded bg-[#f2eee3] text-[#675c37] border border-[#c3b68b]/40">
                                {item.category}
                              </span>
                            )}
                          </div>
                          {(item.description || item.pic) && (
                            <p className="text-[11px] text-[#7c7b77] mt-0.5 leading-snug">
                              {item.pic ? `PIC: ${item.pic}` : ''}
                              {item.pic && item.description ? ' · ' : ''}
                              {item.description || ''}
                            </p>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="py-3 px-3.5 whitespace-nowrap font-semibold text-[#24211c]">
                      {formatIndonesianDeadlineDate(item.targetDate, item.targetTime)}
                    </td>
                    <td className="py-3 px-3.5 whitespace-nowrap">
                      <span
                        className={`inline-flex items-center space-x-1.5 font-mono font-extrabold text-[11px] px-2.5 py-1 rounded-lg border tabular-nums ${urgencyBadgeClasses(
                          countdown.urgency
                        )}`}
                      >
                        <Clock className="w-3 h-3 shrink-0" />
                        <span>{countdown.fullLabel}</span>
                      </span>
                    </td>
                    <td className="py-3 px-3.5 text-center whitespace-nowrap">
                      <span
                        className={`inline-flex items-center text-[10px] font-extrabold px-2 py-0.5 rounded-full border ${urgencyBadgeClasses(
                          countdown.urgency
                        )}`}
                      >
                        {urgencyLabel(countdown.urgency, countdown.isPast)}
                      </span>
                    </td>
                    {isAdmin && (
                      <td
                        className="py-3 px-3.5 text-right whitespace-nowrap"
                        onClick={(e) => e.stopPropagation()}
                      >
                        {pendingDeleteId === item.id ? (
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => handleConfirmDelete(item.id)}
                              className="px-2 py-1 bg-rose-600 hover:bg-rose-700 text-white rounded-lg text-[10px] font-extrabold cursor-pointer"
                            >
                              Ya, Hapus
                            </button>
                            <button
                              type="button"
                              onClick={() => setPendingDeleteId(null)}
                              className="px-2 py-1 bg-[#efede7] hover:bg-[#e5e2da] text-[#24211c] rounded-lg text-[10px] font-bold cursor-pointer"
                            >
                              Batal
                            </button>
                          </div>
                        ) : (
                          <div className="inline-flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => handleToggleComplete(item)}
                              title={item.isCompleted ? 'Aktifkan kembali agenda' : 'Tandai selesai'}
                              className={`p-1.5 rounded-lg border transition cursor-pointer ${
                                item.isCompleted
                                  ? 'bg-[#faf8f4] border-[#dcd7cb] text-[#675c37] hover:bg-[#f2eee3]'
                                  : 'bg-emerald-50 border-emerald-200 text-emerald-700 hover:bg-emerald-100'
                              }`}
                            >
                              {item.isCompleted ? (
                                <RotateCcw className="w-3.5 h-3.5" />
                              ) : (
                                <CheckCircle2 className="w-3.5 h-3.5" />
                              )}
                            </button>
                            <button
                              type="button"
                              onClick={() => openEditModal(item)}
                              title="Edit agenda deadline"
                              className="p-1.5 rounded-lg border border-[#dcd7cb] bg-[#faf8f4] text-[#675c37] hover:bg-[#f2eee3] transition cursor-pointer"
                            >
                              <Edit2 className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => setPendingDeleteId(item.id)}
                              title="Hapus agenda"
                              className="p-1.5 rounded-lg border border-rose-200 bg-rose-50 text-rose-600 hover:bg-rose-100 transition cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        )}
                      </td>
                    )}
                  </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Mobile Stacked Cards */}
          <div className="md:hidden space-y-2.5">
            {visibleEntries.map(({ item, countdown }) => {
              const isSelected = Boolean(selectedId && selectedId === item.id);
              return (
              <div
                key={item.id}
                onClick={() => onSelectId?.(item.id)}
                className={`p-3.5 rounded-xl border space-y-2 ${onSelectId ? 'cursor-pointer' : ''} ${
                  isSelected
                    ? 'bg-[#f2eee3] border-[#c3b68b] ring-1 ring-[#c3b68b]/60'
                    : item.isCompleted
                    ? 'bg-[#faf8f4]/70 border-[rgba(36,33,28,0.08)] opacity-75'
                    : countdown.isPast
                    ? 'bg-rose-50/50 border-rose-200'
                    : 'bg-[#faf8f4] border-[rgba(36,33,28,0.1)]'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <h4
                      className={`text-xs font-extrabold text-[#24211c] leading-snug ${
                        item.isCompleted ? 'line-through text-[#7c7b77]' : ''
                      }`}
                    >
                      {item.title}
                    </h4>
                    <p className="text-[11px] text-[#7c7b77] mt-0.5">
                      {formatIndonesianDeadlineDate(item.targetDate, item.targetTime)}
                      {item.pic ? ` · PIC: ${item.pic}` : ''}
                    </p>
                  </div>
                  <span
                    className={`shrink-0 text-[9.5px] font-extrabold px-2 py-0.5 rounded-full border ${urgencyBadgeClasses(
                      countdown.urgency
                    )}`}
                  >
                    {countdown.shortLabel}
                  </span>
                </div>

                <div className="flex items-center justify-between gap-2 pt-1.5 border-t border-[rgba(36,33,28,0.06)]">
                  <span className="text-[11px] font-mono font-bold text-[#675c37] tabular-nums">
                    {countdown.fullLabel}
                  </span>
                  {isAdmin && (
                    <div
                      className="flex items-center gap-1 shrink-0"
                      onClick={(e) => e.stopPropagation()}
                    >
                      {pendingDeleteId === item.id ? (
                        <>
                          <button
                            type="button"
                            onClick={() => handleConfirmDelete(item.id)}
                            className="px-2 py-1 bg-rose-600 text-white rounded-lg text-[10px] font-extrabold cursor-pointer"
                          >
                            Hapus
                          </button>
                          <button
                            type="button"
                            onClick={() => setPendingDeleteId(null)}
                            className="px-2 py-1 bg-[#efede7] text-[#24211c] rounded-lg text-[10px] font-bold cursor-pointer"
                          >
                            Batal
                          </button>
                        </>
                      ) : (
                        <>
                          <button
                            type="button"
                            onClick={() => handleToggleComplete(item)}
                            className="p-1.5 rounded-lg bg-white border border-[#dcd7cb] text-emerald-700 cursor-pointer"
                            title={item.isCompleted ? 'Aktifkan' : 'Selesai'}
                          >
                            {item.isCompleted ? (
                              <RotateCcw className="w-3.5 h-3.5" />
                            ) : (
                              <CheckCircle2 className="w-3.5 h-3.5" />
                            )}
                          </button>
                          <button
                            type="button"
                            onClick={() => openEditModal(item)}
                            className="p-1.5 rounded-lg bg-white border border-[#dcd7cb] text-[#675c37] cursor-pointer"
                            title="Edit"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setPendingDeleteId(item.id)}
                            className="p-1.5 rounded-lg bg-white border border-rose-200 text-rose-600 cursor-pointer"
                            title="Hapus"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </>
                      )}
                    </div>
                  )}
                </div>
              </div>
              );
            })}
          </div>

          {compact && sortedEntries.length > 5 && onOpenFullView && (
            <div className="pt-1 flex justify-center">
              <button
                type="button"
                onClick={onOpenFullView}
                className="text-xs font-bold text-[#8a7c4c] hover:text-[#675c37] hover:underline inline-flex items-center space-x-1 cursor-pointer"
              >
                <span>Lihat semua {sortedEntries.length} agenda deadline</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          )}
        </>
      )}

      {/* Optional Reference Strip for Active Task Deadlines (Full View in Koordinasi) */}
      {!compact && upcomingTaskReminders.length > 0 && (
        <div className="pt-3 border-t border-[rgba(36,33,28,0.08)] space-y-2.5">
          <h4 className="text-xs font-extrabold text-[#675c37] uppercase tracking-wider flex items-center space-x-1.5">
            <Clock className="w-3.5 h-3.5 text-[#8a7c4c]" />
            <span>Pengingat Tenggat Tugas Panitia Aktif</span>
          </h4>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
            {upcomingTaskReminders.map(({ task, countdown }) => (
              <div
                key={task.id}
                className="p-3 rounded-xl bg-[#faf8f4] border border-[rgba(36,33,28,0.08)] flex items-start justify-between gap-2"
              >
                <div className="min-w-0">
                  <p className="text-xs font-bold text-[#24211c] truncate">{task.title}</p>
                  <p className="text-[10.5px] text-[#7c7b77] mt-0.5 truncate">
                    {task.assignee} · {task.dueDate}
                  </p>
                </div>
                <span
                  className={`shrink-0 text-[10px] font-mono font-extrabold px-2 py-0.5 rounded-md border tabular-nums ${urgencyBadgeClasses(
                    countdown.urgency
                  )}`}
                >
                  {countdown.shortLabel}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Add / Edit Modal */}
      {isModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-[#24211c]/50 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 overflow-y-auto"
          onClick={closeModal}
        >
          <div
            className="bg-white w-full max-w-md rounded-3xl shadow-xl border border-[#e8e4da] overflow-hidden my-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="bg-[#f7f5ee] px-5 py-3.5 border-b border-[#e8e4da] flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <CalendarClock className="w-4 h-4 text-[#8a7c4c]" />
                <h3 className="font-extrabold text-sm text-[#24211c]">
                  {editingItem ? 'Edit Deadline Agenda' : 'Tambah Deadline Agenda'}
                </h3>
              </div>
              <button
                type="button"
                onClick={closeModal}
                className="p-1 text-[#7c7b77] hover:text-[#24211c] rounded-lg cursor-pointer"
                aria-label="Tutup"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-5 space-y-3.5">
              {formError && (
                <div className="p-2.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-medium">
                  {formError}
                </div>
              )}

              <div>
                <label className="block text-xs font-bold text-[#24211c] mb-1">
                  Judul Agenda *
                </label>
                <input
                  type="text"
                  required
                  autoFocus
                  placeholder="Contoh: Batas Akhir Pengiriman Nominasi Alumni"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full px-3.5 py-2 bg-[#faf8f4] border border-[#dcd7cb] rounded-xl text-xs text-[#24211c] focus:outline-none focus:ring-2 focus:ring-[#8a7c4c]/30 focus:border-[#8a7c4c]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-[#24211c] mb-1">
                    Tanggal Target *
                  </label>
                  <input
                    type="date"
                    required
                    value={targetDate}
                    onChange={(e) => setTargetDate(e.target.value)}
                    className="w-full px-3 py-2 bg-[#faf8f4] border border-[#dcd7cb] rounded-xl text-xs text-[#24211c] focus:outline-none focus:ring-2 focus:ring-[#8a7c4c]/30 focus:border-[#8a7c4c]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#24211c] mb-1">
                    Jam Target
                  </label>
                  <input
                    type="time"
                    value={targetTime}
                    onChange={(e) => setTargetTime(e.target.value)}
                    className="w-full px-3 py-2 bg-[#faf8f4] border border-[#dcd7cb] rounded-xl text-xs text-[#24211c] focus:outline-none focus:ring-2 focus:ring-[#8a7c4c]/30 focus:border-[#8a7c4c]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-[#24211c] mb-1">
                    Kategori
                  </label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full px-3 py-2 bg-[#faf8f4] border border-[#dcd7cb] rounded-xl text-xs text-[#24211c] focus:outline-none focus:ring-2 focus:ring-[#8a7c4c]/30 focus:border-[#8a7c4c]"
                  >
                    {CATEGORY_OPTIONS.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#24211c] mb-1">
                    PIC / Penanggung Jawab
                  </label>
                  <input
                    type="text"
                    placeholder="Opsional (mis. Birril)"
                    value={pic}
                    onChange={(e) => setPic(e.target.value)}
                    className="w-full px-3 py-2 bg-[#faf8f4] border border-[#dcd7cb] rounded-xl text-xs text-[#24211c] focus:outline-none focus:ring-2 focus:ring-[#8a7c4c]/30 focus:border-[#8a7c4c]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#24211c] mb-1">
                  Catatan / Keterangan
                </label>
                <textarea
                  rows={2}
                  placeholder="Catatan pengingat singkat (opsional)"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full px-3.5 py-2 bg-[#faf8f4] border border-[#dcd7cb] rounded-xl text-xs text-[#24211c] focus:outline-none focus:ring-2 focus:ring-[#8a7c4c]/30 focus:border-[#8a7c4c] resize-none"
                />
              </div>

              <div className="pt-3 border-t border-[#e8e4da] flex justify-end gap-2">
                <button
                  type="button"
                  onClick={closeModal}
                  className="px-4 py-2 border border-[#dcd7cb] rounded-xl text-xs font-bold text-[#675c37] hover:bg-[#faf8f4] cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={isSaving}
                  className="px-5 py-2 bg-[#8a7c4c] hover:bg-[#675c37] text-white rounded-xl text-xs font-extrabold shadow-xs cursor-pointer disabled:opacity-60"
                >
                  {isSaving ? 'Menyimpan...' : editingItem ? 'Simpan Perubahan' : 'Simpan Agenda'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
