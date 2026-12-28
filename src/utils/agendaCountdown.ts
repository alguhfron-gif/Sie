export type CountdownUrgency = 'completed' | 'overdue' | 'critical' | 'soon' | 'normal';

export interface CountdownBreakdown {
  targetMs: number | null;
  diffMs: number;
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  isPast: boolean;
  urgency: CountdownUrgency;
  shortLabel: string;
  fullLabel: string;
}

/**
 * Parse YYYY-MM-DD and optional HH:mm as local date/time so countdown matches
 * the user's wall clock (defaulting to end-of-day 23:59:59).
 */
export function parseAgendaTargetMs(dateStr?: string, timeStr?: string): number | null {
  if (!dateStr || typeof dateStr !== 'string') return null;
  const trimmedDate = dateStr.trim();
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(trimmedDate);
  if (!match) {
    const parsed = new Date(trimmedDate).getTime();
    return Number.isFinite(parsed) ? parsed : null;
  }

  const year = Number(match[1]);
  const month = Number(match[2]) - 1;
  const day = Number(match[3]);

  let hours = 23;
  let minutes = 59;
  let seconds = 59;

  if (timeStr && /^\d{1,2}:\d{2}$/.test(timeStr.trim())) {
    const [h, m] = timeStr.trim().split(':').map(Number);
    if (h >= 0 && h <= 23 && m >= 0 && m <= 59) {
      hours = h;
      minutes = m;
      seconds = 0;
    }
  }

  const dt = new Date(year, month, day, hours, minutes, seconds, 0);
  const ms = dt.getTime();
  return Number.isFinite(ms) ? ms : null;
}

export function computeCountdown(
  dateStr?: string,
  timeStr?: string,
  nowMs: number = Date.now(),
  isCompleted = false
): CountdownBreakdown {
  const targetMs = parseAgendaTargetMs(dateStr, timeStr);
  if (targetMs === null) {
    return {
      targetMs: null,
      diffMs: 0,
      days: 0,
      hours: 0,
      minutes: 0,
      seconds: 0,
      isPast: false,
      urgency: isCompleted ? 'completed' : 'normal',
      shortLabel: isCompleted ? 'Selesai' : '-',
      fullLabel: isCompleted ? 'Selesai' : 'Tanggal belum diatur',
    };
  }

  if (isCompleted) {
    return {
      targetMs,
      diffMs: targetMs - nowMs,
      days: 0,
      hours: 0,
      minutes: 0,
      seconds: 0,
      isPast: targetMs < nowMs,
      urgency: 'completed',
      shortLabel: 'Selesai',
      fullLabel: 'Agenda selesai',
    };
  }

  const diffMs = targetMs - nowMs;
  const isPast = diffMs < 0;
  const absSec = Math.floor(Math.abs(diffMs) / 1000);
  const days = Math.floor(absSec / 86400);
  const hours = Math.floor((absSec % 86400) / 3600);
  const minutes = Math.floor((absSec % 3600) / 60);
  const seconds = absSec % 60;

  let urgency: CountdownUrgency = 'normal';
  if (isPast) {
    urgency = 'overdue';
  } else if (days === 0) {
    urgency = 'critical';
  } else if (days <= 7) {
    urgency = 'soon';
  }

  let shortLabel: string;
  let fullLabel: string;

  if (isPast) {
    if (days > 0) {
      shortLabel = `Lewat ${days}h`;
      fullLabel = `Lewat ${days} hari ${hours} jam`;
    } else if (hours > 0) {
      shortLabel = `Lewat ${hours}j`;
      fullLabel = `Lewat ${hours} jam ${minutes} menit`;
    } else {
      shortLabel = `Lewat ${Math.max(1, minutes)}m`;
      fullLabel = `Lewat ${Math.max(1, minutes)} menit`;
    }
  } else {
    if (days > 0) {
      shortLabel = `H-${days}`;
      fullLabel = `${days} hari ${hours} jam ${minutes} mnt`;
    } else if (hours > 0) {
      shortLabel = `${hours}j ${minutes}m`;
      fullLabel = `${hours} jam ${minutes} menit ${seconds} dtk`;
    } else {
      shortLabel = `${minutes}m ${seconds}d`;
      fullLabel = `${minutes} menit ${seconds} detik`;
    }
  }

  return {
    targetMs,
    diffMs,
    days,
    hours,
    minutes,
    seconds,
    isPast,
    urgency,
    shortLabel,
    fullLabel,
  };
}

export function formatIndonesianDeadlineDate(dateStr?: string, timeStr?: string): string {
  if (!dateStr) return '-';
  const ms = parseAgendaTargetMs(dateStr, timeStr);
  if (ms === null) return dateStr;
  const formatted = new Date(ms).toLocaleDateString('id-ID', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
  return timeStr && /^\d{1,2}:\d{2}$/.test(timeStr.trim()) ? `${formatted} · ${timeStr.trim()}` : formatted;
}

export function padTwo(num: number): string {
  return String(Math.max(0, Math.floor(num))).padStart(2, '0');
}
