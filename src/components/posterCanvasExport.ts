import { AgendaDeadline } from '../types';
import {
  computeCountdown,
  formatIndonesianDeadlineDate,
} from '../utils/agendaCountdown';
import { DailyPosterTheme, formatTodayFullIndonesianDate } from './dailyPosterThemes';

function wrapCanvasText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines: number
): string[] {
  const words = text.trim().split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let current = '';

  for (const word of words) {
    const test = current ? `${current} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && current) {
      lines.push(current);
      current = word;
      if (lines.length === maxLines - 1) break;
    } else {
      current = test;
    }
  }
  if (current) lines.push(current);
  if (lines.length > maxLines) lines.length = maxLines;

  const usedWords = lines.join(' ').split(/\s+/).length;
  if (usedWords < words.length && lines.length > 0) {
    let last = lines[lines.length - 1];
    while (last.length > 3 && ctx.measureText(`${last}...`).width > maxWidth) {
      last = last.slice(0, -1);
    }
    lines[lines.length - 1] = `${last.trim()}...`;
  }
  return lines;
}

function drawPolygon(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  r: number,
  sides: number,
  rotationRad: number
) {
  ctx.beginPath();
  for (let i = 0; i < sides; i++) {
    const angle = rotationRad + (i * Math.PI * 2) / sides;
    const x = cx + Math.cos(angle) * r;
    const y = cy + Math.sin(angle) * r;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
  ctx.stroke();
}

function drawCornerFlourish(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  dx: number,
  dy: number,
  size: number
) {
  ctx.beginPath();
  ctx.moveTo(x + dx * size, y);
  ctx.lineTo(x, y);
  ctx.lineTo(x, y + dy * size);
  ctx.stroke();
}

function drawCanvasMotif(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  theme: DailyPosterTheme
) {
  const cx = W / 2;
  const cy = H * 0.41;

  ctx.save();
  ctx.strokeStyle = theme.canvas.ornamentStroke;
  ctx.lineWidth = 2.4;

  switch (theme.motif) {
    case 'rosette': {
      // Islamic 8-point rosette behind hero numeral
      ctx.beginPath();
      ctx.arc(cx, cy, 340, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(cx, cy, 290, 0, Math.PI * 2);
      ctx.stroke();
      drawPolygon(ctx, cx, cy, 315, 4, 0);
      drawPolygon(ctx, cx, cy, 315, 4, Math.PI / 4);
      drawPolygon(ctx, cx, cy, 215, 4, 0);
      drawPolygon(ctx, cx, cy, 215, 4, Math.PI / 4);
      break;
    }
    case 'arch': {
      // Pointed double architectural arch (mihrab silhouette)
      ctx.beginPath();
      ctx.moveTo(150, 1280);
      ctx.lineTo(150, 620);
      ctx.quadraticCurveTo(150, 310, cx, 230);
      ctx.quadraticCurveTo(W - 150, 310, W - 150, 620);
      ctx.lineTo(W - 150, 1280);
      ctx.stroke();

      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(186, 1280);
      ctx.lineTo(186, 634);
      ctx.quadraticCurveTo(186, 354, cx, 280);
      ctx.quadraticCurveTo(W - 186, 354, W - 186, 634);
      ctx.lineTo(W - 186, 1280);
      ctx.stroke();
      break;
    }
    case 'compass': {
      // Astrolabe radial arcs & crosshair ticks
      [180, 260, 340, 420].forEach((r) => {
        ctx.beginPath();
        ctx.arc(cx, cy, r, 0, Math.PI * 2);
        ctx.stroke();
      });
      for (let i = 0; i < 12; i++) {
        const a = (i * Math.PI * 2) / 12;
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(a) * 180, cy + Math.sin(a) * 180);
        ctx.lineTo(cx + Math.cos(a) * 435, cy + Math.sin(a) * 435);
        ctx.stroke();
      }
      break;
    }
    case 'lattice': {
      // Fine diagonal heritage diamond lattice clipped to upper field
      ctx.beginPath();
      ctx.rect(76, 76, W - 152, 1220);
      ctx.clip();
      const step = 128;
      for (let offset = -H; offset < W + H; offset += step) {
        ctx.beginPath();
        ctx.moveTo(offset, 0);
        ctx.lineTo(offset + 1280, 1280);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(offset, 1280);
        ctx.lineTo(offset + 1280, 0);
        ctx.stroke();
      }
      break;
    }
    case 'medallion': {
      // Concentric scalloped circle + corner arcs
      [250, 310, 370].forEach((r) => {
        ctx.beginPath();
        ctx.arc(cx, cy, r, 0, Math.PI * 2);
        ctx.stroke();
      });
      ctx.lineWidth = 1.8;
      [
        [76, 76],
        [W - 76, 76],
        [76, H - 76],
        [W - 76, H - 76],
      ].forEach(([px, py]) => {
        ctx.beginPath();
        ctx.arc(px, py, 160, 0, Math.PI * 2);
        ctx.stroke();
      });
      break;
    }
    case 'diamond': {
      // Delicate concentric vertical diamond mandala
      [
        [240, 300],
        [310, 390],
        [380, 470],
      ].forEach(([rx, ry]) => {
        ctx.beginPath();
        ctx.moveTo(cx, cy - ry);
        ctx.lineTo(cx + rx, cy);
        ctx.lineTo(cx, cy + ry);
        ctx.lineTo(cx - rx, cy);
        ctx.closePath();
        ctx.stroke();
      });
      break;
    }
    case 'octagram': {
      // Crisp double octagram halo
      drawPolygon(ctx, cx, cy, 345, 8, Math.PI / 8);
      drawPolygon(ctx, cx, cy, 305, 8, 0);
      drawPolygon(ctx, cx, cy, 240, 4, Math.PI / 4);
      drawPolygon(ctx, cx, cy, 240, 4, 0);
      break;
    }
  }

  ctx.restore();
}

export async function exportDailyElegantPosterPng(
  item: AgendaDeadline,
  theme: DailyPosterTheme,
  nowMs: number
) {
  const W = 1080;
  const H = 1920;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  try {
    await document.fonts.ready;
  } catch {}

  const cd = computeCountdown(
    item.targetDate,
    item.targetTime,
    nowMs,
    Boolean(item.isCompleted)
  );
  const displayDays = cd.days;
  const isOverdue = cd.isPast && !item.isCompleted;
  const accentColor = isOverdue ? theme.canvas.overdueAccent : theme.canvas.accent;
  const numeralColor = isOverdue ? theme.canvas.overdueNumeral : theme.canvas.numeral;

  // 1. Base luxury gradient background
  const bgGrad = ctx.createLinearGradient(0, 0, W * 0.45, H);
  bgGrad.addColorStop(0, theme.canvas.bgStops[0]);
  bgGrad.addColorStop(0.5, theme.canvas.bgStops[1]);
  bgGrad.addColorStop(1, theme.canvas.bgStops[2]);
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, W, H);

  // Subtle ambient glow
  const spot = ctx.createRadialGradient(W / 2, H * 0.32, 30, W / 2, H * 0.35, 700);
  spot.addColorStop(0, theme.canvas.spotColor);
  spot.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = spot;
  ctx.fillRect(0, 0, W, H);

  // 2. Geometric architectural motif unique to each day
  drawCanvasMotif(ctx, W, H, theme);

  // 3. Footer subtle tinted band
  const footerTop = 1320;
  ctx.fillStyle = theme.canvas.footerOverlay;
  ctx.fillRect(0, footerTop, W, H - footerTop);

  ctx.strokeStyle = theme.canvas.innerBorder;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(76, footerTop);
  ctx.lineTo(W - 76, footerTop);
  ctx.stroke();

  // 4. Double hairline museum frame + corner flourishes
  ctx.strokeStyle = theme.canvas.outerBorder;
  ctx.lineWidth = 3;
  ctx.strokeRect(48, 48, W - 96, H - 96);

  ctx.strokeStyle = theme.canvas.innerBorder;
  ctx.lineWidth = 1.5;
  ctx.strokeRect(72, 72, W - 144, H - 144);

  ctx.strokeStyle = theme.canvas.accent;
  ctx.lineWidth = 3.5;
  drawCornerFlourish(ctx, 48, 48, 1, 1, 44);
  drawCornerFlourish(ctx, W - 48, 48, -1, 1, 44);
  drawCornerFlourish(ctx, 48, H - 48, 1, -1, 44);
  drawCornerFlourish(ctx, W - 48, H - 48, -1, -1, 44);

  // 5. Top Zone: Logo + Quiet Day / Date text
  await new Promise<void>((resolve) => {
    const logo = new Image();
    logo.crossOrigin = 'anonymous';
    logo.onload = () => {
      const targetW = 300;
      const targetH = (logo.height / logo.width) * targetW;
      const off = document.createElement('canvas');
      off.width = targetW;
      off.height = targetH;
      const octx = off.getContext('2d');
      if (octx) {
        octx.drawImage(logo, 0, 0, targetW, targetH);
        octx.globalCompositeOperation = 'source-in';
        octx.fillStyle = theme.canvas.logoTint;
        octx.fillRect(0, 0, targetW, targetH);
      }
      ctx.drawImage(off, (W - targetW) / 2, 138, targetW, targetH);
      resolve();
    };
    logo.onerror = () => resolve();
    logo.src = '/logo-milad.png';
  });

  ctx.textAlign = 'center';
  ctx.fillStyle = theme.canvas.accent;
  ctx.font = '600 26px "Sora", sans-serif';
  ctx.fillText(
    formatTodayFullIndonesianDate(nowMs),
    W / 2,
    330
  );

  // 6. Centerpiece Hero Countdown
  const statusKicker = item.isCompleted
    ? 'Agenda Selesai'
    : isOverdue
    ? 'Lewat Tenggat Waktu'
    : displayDays === 0
    ? 'Hari Ini Batas Waktu'
    : 'Menuju Batas Waktu';

  ctx.fillStyle = accentColor;
  ctx.font = '600 28px "Sora", sans-serif';
  ctx.fillText(statusKicker, W / 2, 505);

  const dayStr = isOverdue ? `+${displayDays}` : String(displayDays);
  const numSize = dayStr.length >= 3 ? 280 : 360;
  ctx.fillStyle = numeralColor;
  ctx.font = `700 ${numSize}px "Playfair Display", Georgia, serif`;
  ctx.textBaseline = 'middle';
  ctx.fillText(dayStr, W / 2, 705);
  ctx.textBaseline = 'alphabetic';

  // Ornamental hairline divider with center diamond
  const divY = 918;
  ctx.strokeStyle = theme.canvas.dividerLine;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(220, divY);
  ctx.lineTo(W / 2 - 34, divY);
  ctx.moveTo(W / 2 + 34, divY);
  ctx.lineTo(W - 220, divY);
  ctx.stroke();

  ctx.save();
  ctx.translate(W / 2, divY);
  ctx.rotate(Math.PI / 4);
  ctx.strokeStyle = accentColor;
  ctx.lineWidth = 2.5;
  ctx.strokeRect(-11, -11, 22, 22);
  ctx.restore();

  const unitLabel = item.isCompleted
    ? 'Telah Dituntaskan'
    : isOverdue
    ? 'Hari Terlewat'
    : displayDays === 0
    ? 'Segera Dituntaskan'
    : 'Hari Lagi Menuju';

  ctx.fillStyle = theme.canvas.textSecondary;
  ctx.font = '700 44px "Playfair Display", Georgia, serif';
  ctx.fillText(unitLabel, W / 2, 1004);

  // Agenda title & quiet unboxed metadata
  ctx.fillStyle = theme.canvas.textPrimary;
  ctx.font = '700 50px "Sora", sans-serif';
  const titleLines = wrapCanvasText(ctx, item.title, 820, 2);
  titleLines.forEach((line, i) => {
    ctx.fillText(line, W / 2, 1106 + i * 68);
  });

  const metaParts = [item.category, item.pic ? `PIC: ${item.pic}` : ''].filter(Boolean);
  if (metaParts.length > 0) {
    ctx.fillStyle = theme.canvas.accent;
    ctx.font = '600 28px "Sora", sans-serif';
    ctx.fillText(metaParts.join('  ·  '), W / 2, 1106 + titleLines.length * 68 + 18);
  }

  // 7. Bottom Footer Zone
  ctx.fillStyle = theme.canvas.accent;
  ctx.font = '600 26px "Sora", sans-serif';
  ctx.fillText('Batas Waktu Agenda', W / 2, 1446);

  ctx.fillStyle = theme.canvas.textPrimary;
  ctx.font = '700 52px "Sora", sans-serif';
  ctx.fillText(
    formatIndonesianDeadlineDate(item.targetDate, item.targetTime),
    W / 2,
    1530
  );

  if (item.description) {
    ctx.fillStyle = theme.canvas.textMuted;
    ctx.font = '400 30px "Sora", sans-serif';
    const descLines = wrapCanvasText(ctx, item.description, 780, 2);
    descLines.forEach((line, i) => {
      ctx.fillText(line, W / 2, 1618 + i * 44);
    });
  }

  ctx.fillStyle = theme.canvas.dividerLine;
  ctx.fillRect(W / 2 - 48, 1728, 96, 1.5);

  ctx.fillStyle = theme.canvas.textSecondary;
  ctx.font = '500 24px "Sora", sans-serif';
  ctx.fillText('Sie Penganugerahan  ·  Milad Pondok Pesantren Sidogiri', W / 2, 1785);

  const safeSlug =
    item.title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '_')
      .replace(/^_+|_+$/g, '')
      .slice(0, 28) || 'agenda';
  const link = document.createElement('a');
  link.download = `Countdown_${theme.dayName}_${safeSlug}.png`;
  link.href = canvas.toDataURL('image/png');
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}
