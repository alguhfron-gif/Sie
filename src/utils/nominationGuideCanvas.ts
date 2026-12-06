import guideBannerUrl from '../assets/images/petugas_guide_banner_1796483480014.jpg';
import guideNarrationAudioUrl from '../assets/audio/guide_narration_master.mp3';
import guideTutorialVideoUrl from '../assets/video/guide_tutorial_alumni.mp4';

export interface GuideStepInfo {
  number: number;
  shortTitle: string;
  title: string;
  caption: string;
  highlightTip: string;
  duration: number;
}

export const GUIDE_STEPS: GuideStepInfo[] = [
  {
    number: 1,
    shortTitle: 'Batas Login',
    title: 'Batas Login & Masuk Alumni',
    caption:
      'Perhatikan batas login: 1x kesempatan kirim data & otomatis terkunci. Belum kirim boleh masuk lagi; ubah data hubungi 082260978266. Login di award.miladsidogiri.id otomatis ke Khidmah (Alumni).',
    highlightTip: '1x Kirim Data · Hubungi 082260978266',
    duration: 69.430,
  },
  {
    number: 2,
    shortTitle: '1. Pengusul',
    title: '1. Identitas Pengusul',
    caption:
      'Mohon kiranya senantiasa membaca terlebih dahulu seluruh petunjuk & keterangan kolom agar tidak keliru. Periksa Nama, Jabatan, domisili (PPS / LPPS), dan Alamat Pengusul dengan cermat.',
    highlightTip: 'Baca terlebih dahulu sebelum mengisi',
    duration: 22.204,
  },
  {
    number: 3,
    shortTitle: '2. Calon Alumni',
    title: '2. Identitas Calon (Alumni)',
    caption:
      'Silakan baca keterangan kolom wajib & opsionalnya terlebih dahulu. Isikan Nama Calon, Jabatan / Profesi, Alamat Rumah Calon secara lengkap, serta No. WhatsApp dan ID Personalia bila tersedia.',
    highlightTip: 'Wajib isi Nama Calon & Alamat Rumah Calon',
    duration: 21.110,
  },
  {
    number: 4,
    shortTitle: '3. Kriteria',
    title: '3. Kriteria & Alasan Penilaian',
    caption:
      'Pastikan seluruh uraian kriteria telah dibaca dan diperhatikan dengan saksama sebelum mencentang. Centang poin terpenuhi, wajib uraikan Alasan & Pembuktian, serta kolom 2. Lain-lain bila perlu.',
    highlightTip: 'Baca & perhatikan uraian tiap kriteria',
    duration: 22.127,
  },
  {
    number: 5,
    shortTitle: '4. Rekomendasi',
    title: '4. Rekomendasi, Penilaian & Kirim',
    caption:
      'Mohon baca dan perhatikan keterangan Sidang Pleno Panitia terlebih dahulu, lalu isi Catatan Ringkas / Rekomendasi Umum. Klik "Kirim Usulan Peserta" dan pilih Iya pada Verifikasi Tahap 1 & 2.',
    highlightTip: 'Perhatikan keterangan lalu konfirmasi 2x',
    duration: 22.675,
  },
  {
    number: 6,
    shortTitle: 'Terkirim',
    title: 'Usulan Berhasil Dikirim',
    caption:
      'Tampil pemberitahuan bahwa usulan Panjenengan telah berhasil dikirim. Data diterima resmi oleh Panitia dan terkunci permanen. Semoga beriringan dengan ridha Masyayikh Pondok Pesantren Sidogiri.',
    highlightTip: 'Selesai — Beriringan dengan Ridha Masyayikh',
    duration: 20.750,
  },
];

export const TOTAL_VIDEO_DURATION = GUIDE_STEPS.reduce((sum, s) => sum + s.duration, 0);

export const GUIDE_BANNER_SRC = guideBannerUrl;
export const GUIDE_NARRATION_AUDIO_SRC = guideNarrationAudioUrl;
export const GUIDE_VIDEO_MP4_SRC = guideTutorialVideoUrl;
export const GUIDE_VIDEO_FILENAME = 'Video_Petunjuk_Pengisian_Nominasi_Alumni_Sidogiri.mp4';

export const WHATSAPP_GUIDE_TEXT = `*PETUNJUK PENGISIAN NOMINASI KHIDMAH (ALUMNI)*
*Sie Penganugerahan · Milad Ke-290 Pondok Pesantren Sidogiri*

⚠ *KETENTUAN BATAS LOGIN PETUGAS (MOHON BERHATI-HATI):*
• Akun hanya memiliki *kesempatan login 1 kali pengiriman data*. Setelah data nominasi dikirim, akun *otomatis terkunci* dan tidak dapat login kembali.
• Apabila Panjenengan hanya login membaca lalu keluar *tanpa mengirim data*, akun masih dapat digunakan untuk masuk kembali.
• Jika sudah mengirim data dan perlu mengubah isian, hubungi Panitia di *082260978266* untuk membuka izin login kembali.

1. *Login & Isi Usulan:* Buka https://award.miladsidogiri.id/ lalu masuk menggunakan *Username* dan *Password* dari Panitia. Akun otomatis masuk halaman *PENGHARGAAN KHIDMAH (ALUMNI)*; baca ketentuannya terlebih dahulu, lalu klik *"Isi Usulan"*.
2. *1. Identitas Pengusul (Baca Terlebih Dahulu):* Mohon kiranya senantiasa membaca terlebih dahulu seluruh petunjuk dan keterangan di setiap kolom agar tidak terjadi kekeliruan. Periksa serta lengkapi Nama Pengusul, Jabatan, pilihan Domisili *(PPS / LPPS)*, dan Alamat Pengusul dengan cermat.
3. *2. Identitas Calon yang Diusulkan (Alumni):* Silakan baca keterangan kolom wajib dan opsionalnya terlebih dahulu, lalu isikan Nama Calon, Jabatan / Profesi, serta Alamat Rumah Calon secara lengkap (lengkapi No. WhatsApp / ID Personalia bila tersedia).
4. *3. Kriteria & Alasan Penilaian (Baca & Perhatikan):* Pastikan seluruh uraian poin kriteria penilaian telah *dibaca dan diperhatikan dengan saksama* sebelum mencentang. Centang poin yang terpenuhi, *wajib uraikan Alasan & Pembuktian* pada setiap poin yang dipilih, serta tambahkan catatan pada kolom *Lain-lain* bila perlu.
5. *4. Rekomendasi & Penilaian (Baca & Perhatikan):* Mohon baca dan perhatikan keterangan resmi Sidang Pleno Panitia terlebih dahulu, isikan *Catatan Ringkas / Rekomendasi Umum*, klik *"Kirim Usulan Peserta"*, lalu pilih *Iya* pada Verifikasi Tahap 1 & Tahap 2.
6. *Selesai:* Muncul pemberitahuan usulan Panjenengan berhasil dikirim serta diterima resmi oleh Panitia dan terkunci permanen.`;

const FONT_FAMILY = "'Sora', 'Noto Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif";
const MONO_FAMILY = "'JetBrains Mono', ui-monospace, SFMono-Regular, Menlo, monospace";

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

function wrapTextLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string[] {
  const words = text.split(/\s+/);
  const lines: string[] = [];
  let current = '';

  for (const word of words) {
    const test = current ? `${current} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && current) {
      lines.push(current);
      current = word;
    } else {
      current = test;
    }
  }
  if (current) lines.push(current);
  return lines;
}

function drawCursorPointer(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  clickPulse: number
) {
  ctx.save();
  if (clickPulse > 0) {
    const ringRadius = 10 + clickPulse * 24;
    ctx.beginPath();
    ctx.arc(x, y, ringRadius, 0, Math.PI * 2);
    ctx.strokeStyle = `rgba(138, 124, 76, ${Math.max(0, 1 - clickPulse)})`;
    ctx.lineWidth = 3;
    ctx.stroke();
  }

  ctx.translate(x, y);
  ctx.shadowColor = 'rgba(36, 33, 28, 0.35)';
  ctx.shadowBlur = 8;
  ctx.shadowOffsetY = 3;

  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(0, 24);
  ctx.lineTo(6.5, 18.5);
  ctx.lineTo(12, 29);
  ctx.lineTo(16, 27);
  ctx.lineTo(10.5, 16.5);
  ctx.lineTo(18.5, 16.5);
  ctx.closePath();

  ctx.fillStyle = '#24211c';
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = '#ffffff';
  ctx.stroke();
  ctx.restore();
}

function clamp01(val: number): number {
  return Math.max(0, Math.min(1, val));
}

function easeOutCubic(t: number): number {
  const x = clamp01(t);
  return 1 - Math.pow(1 - x, 3);
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * clamp01(t);
}

/**
 * Draws a single 1280x720 animated video frame at `currentTime` seconds.
 */
export function drawGuideVideoFrame(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  currentTime: number,
  bannerImg?: HTMLImageElement | null
) {
  const safeTime = Math.max(0, Math.min(currentTime, TOTAL_VIDEO_DURATION));

  let stepIdx = 0;
  let elapsed = safeTime;
  for (let i = 0; i < GUIDE_STEPS.length; i++) {
    if (elapsed <= GUIDE_STEPS[i].duration || i === GUIDE_STEPS.length - 1) {
      stepIdx = i;
      break;
    }
    elapsed -= GUIDE_STEPS[i].duration;
  }

  const activeStep = GUIDE_STEPS[stepIdx];
  const progress = clamp01(elapsed / activeStep.duration);

  // Canvas background (#efede7)
  ctx.fillStyle = '#efede7';
  ctx.fillRect(0, 0, width, height);

  // Top Sidogiri tricolor bar
  ctx.fillStyle = '#8a7c4c';
  ctx.fillRect(0, 0, width * 0.26, 8);
  ctx.fillStyle = '#e5e2da';
  ctx.fillRect(width * 0.26, 0, width * 0.66, 8);
  ctx.fillStyle = '#7c7b77';
  ctx.fillRect(width * 0.92, 0, width * 0.08, 8);

  // Header strip
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 8, width, 74);
  ctx.fillStyle = 'rgba(36, 33, 28, 0.1)';
  ctx.fillRect(0, 82, width, 1);

  // Header logo emblem
  drawRoundedRect(ctx, 32, 20, 48, 48, 12);
  ctx.fillStyle = '#8a7c4c';
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.font = `800 20px ${FONT_FAMILY}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('SP', 56, 45);

  // Header title
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = '#24211c';
  ctx.font = `800 21px ${FONT_FAMILY}`;
  ctx.fillText('Petunjuk Pengisian Nominasi Khidmah (Alumni)', 94, 42);

  ctx.fillStyle = '#675c37';
  ctx.font = `600 13px ${FONT_FAMILY}`;
  ctx.fillText('Panduan Petugas Alumni · Milad Ke-290 Pondok Pesantren Sidogiri · award.miladsidogiri.id', 94, 64);

  // Top right progress counter
  drawRoundedRect(ctx, width - 230, 24, 198, 40, 12);
  ctx.fillStyle = '#f2eee3';
  ctx.fill();
  ctx.strokeStyle = 'rgba(138, 124, 76, 0.35)';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  ctx.fillStyle = '#675c37';
  ctx.font = `800 14px ${FONT_FAMILY}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(`Langkah ${activeStep.number} dari ${GUIDE_STEPS.length}`, width - 131, 45);

  // Main layout geometry: Left Mockup Stage (820px wide) + Right Step Index (360px wide)
  const stageX = 32;
  const stageY = 104;
  const stageW = 824;
  const stageH = 474;

  const sideX = 880;
  const sideY = 104;
  const sideW = 368;
  const sideH = 474;

  // Stage container (Browser Frame)
  ctx.save();
  ctx.shadowColor = 'rgba(36, 33, 28, 0.08)';
  ctx.shadowBlur = 24;
  ctx.shadowOffsetY = 8;
  drawRoundedRect(ctx, stageX, stageY, stageW, stageH, 20);
  ctx.fillStyle = '#ffffff';
  ctx.fill();
  ctx.restore();

  drawRoundedRect(ctx, stageX, stageY, stageW, stageH, 20);
  ctx.strokeStyle = 'rgba(36, 33, 28, 0.14)';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  // Browser URL bar inside stage
  ctx.save();
  drawRoundedRect(ctx, stageX, stageY, stageW, stageH, 20);
  ctx.clip();

  ctx.fillStyle = '#f7f6f2';
  ctx.fillRect(stageX, stageY, stageW, 44);
  ctx.fillStyle = 'rgba(36, 33, 28, 0.08)';
  ctx.fillRect(stageX, stageY + 44, stageW, 1);

  // Window dots
  const dotColors = ['#d97706', '#8a7c4c', '#1e3a29'];
  dotColors.forEach((col, i) => {
    ctx.beginPath();
    ctx.arc(stageX + 24 + i * 16, stageY + 22, 5, 0, Math.PI * 2);
    ctx.fillStyle = col;
    ctx.fill();
  });

  // URL pill bar
  drawRoundedRect(ctx, stageX + 90, stageY + 10, stageW - 120, 24, 8);
  ctx.fillStyle = '#ffffff';
  ctx.fill();
  ctx.strokeStyle = '#dcd7cb';
  ctx.lineWidth = 1;
  ctx.stroke();

  ctx.fillStyle = '#675c37';
  ctx.font = `700 12px ${MONO_FAMILY}`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('https://award.miladsidogiri.id/', stageX + 106, stageY + 22);

  // Content area inside browser
  const bodyX = stageX;
  const bodyY = stageY + 45;
  const bodyW = stageW;
  const bodyH = stageH - 45;

  // Render subtle background illustration tint in stage if banner loaded
  if (bannerImg && bannerImg.complete && bannerImg.naturalWidth > 0) {
    ctx.save();
    ctx.globalAlpha = 0.08;
    ctx.drawImage(bannerImg, bodyX, bodyY, bodyW, bodyH);
    ctx.restore();
  }

  // Draw Scene-specific UI animations
  if (stepIdx === 0) {
    // SCENE 1: Opening Batas Login & Ketentuannya (0..0.7302) -> Login Form (0.7302..0.8441) -> Auto Alumni Landing (0.8441..1.0)
    if (progress < 0.7302) {
      ctx.fillStyle = '#f5f2ea';
      ctx.fillRect(bodyX, bodyY, bodyW, bodyH);

      const panelX = bodyX + 34;
      const panelY = bodyY + 18;
      const panelW = bodyW - 68;
      const panelH = bodyH - 36;

      drawRoundedRect(ctx, panelX, panelY, panelW, panelH, 20);
      ctx.fillStyle = '#ffffff';
      ctx.fill();
      ctx.strokeStyle = '#c3b68b';
      ctx.lineWidth = 1.6;
      ctx.stroke();

      // Top warning header banner
      drawRoundedRect(ctx, panelX + 24, panelY + 20, panelW - 48, 66, 14);
      ctx.fillStyle = progress < 0.1615 ? '#fef3c7' : '#24211c';
      ctx.fill();
      ctx.strokeStyle = progress < 0.1615 ? '#d97706' : '#8a7c4c';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      ctx.textAlign = 'left';
      ctx.textBaseline = 'alphabetic';
      ctx.fillStyle = progress < 0.1615 ? '#92400e' : '#c3b68b';
      ctx.font = `800 11.5px ${FONT_FAMILY}`;
      ctx.fillText('PERHATIAN AWAL · BATAS LOGIN & KETENTUAN PETUGAS ALUMNI', panelX + 42, panelY + 44);

      ctx.fillStyle = progress < 0.1615 ? '#78350f' : '#f7f6f2';
      ctx.font = `700 14.5px ${FONT_FAMILY}`;
      ctx.fillText(
        'Mohon pahami ketentuan berikut agar senantiasa berhati-hati sebelum mengirim data:',
        panelX + 42,
        panelY + 69
      );

      const rules = [
        {
          badge: 'ATURAN 01 · BATAS 1X KIRIM DATA',
          title: 'Kesempatan Login Hanya 1 Kali Pengiriman Data Nominasi',
          desc: 'Setelah Panjenengan menekan kirim dan konfirmasi final, akun otomatis terkunci dan tidak dapat login lagi.',
          active: progress >= 0.1615 && progress < 0.3550,
          done: progress >= 0.3550,
          accent: '#b45309',
          bg: '#fffbeb',
        },
        {
          badge: 'ATURAN 02 · MASUK TANPA KIRIM DATA',
          title: 'Belum Mengirim Data? Akun Masih Boleh Masuk & Keluar Lagi',
          desc: 'Jika hanya login untuk membaca petunjuk lalu keluar tanpa mengirim usulan, akun tetap dapat login kembali.',
          active: progress >= 0.3550 && progress < 0.5676,
          done: progress >= 0.5676,
          accent: '#15803d',
          bg: '#ecfdf5',
        },
        {
          badge: 'ATURAN 03 · PERLU UBAH DATA SETELAH KIRIM?',
          title: 'Hubungi Panitia: 082260978266 (Buka Izin Login Kembali)',
          desc: 'Bila data sudah terlanjur dikirim dan perlu perbaikan, silakan hubungi nomor 082260978266 untuk membuka izin login.',
          active: progress >= 0.5676,
          done: false,
          accent: '#8a7c4c',
          bg: '#f2eee3',
        },
      ];

      rules.forEach((rule, idx) => {
        const ry = panelY + 102 + idx * 94;
        const rh = 82;
        drawRoundedRect(ctx, panelX + 24, ry, panelW - 48, rh, 14);
        ctx.fillStyle = rule.active ? rule.bg : rule.done ? '#faf8f4' : '#ffffff';
        ctx.fill();
        ctx.strokeStyle = rule.active ? rule.accent : rule.done ? '#c3b68b' : '#e2ddd1';
        ctx.lineWidth = rule.active ? 2.2 : 1.2;
        ctx.stroke();

        // Left vertical accent stripe
        drawRoundedRect(ctx, panelX + 24, ry, 8, rh, 4);
        ctx.fillStyle = rule.active ? rule.accent : rule.done ? '#8a7c4c' : '#d8d2c5';
        ctx.fill();

        ctx.textAlign = 'left';
        ctx.fillStyle = rule.active ? rule.accent : '#675c37';
        ctx.font = `800 10.5px ${FONT_FAMILY}`;
        ctx.fillText(rule.badge, panelX + 46, ry + 23);

        ctx.fillStyle = '#24211c';
        ctx.font = `800 14px ${FONT_FAMILY}`;
        ctx.fillText(rule.title, panelX + 46, ry + 45);

        ctx.fillStyle = '#4a463e';
        ctx.font = `500 11.5px ${FONT_FAMILY}`;
        ctx.fillText(rule.desc, panelX + 46, ry + 66);

        if (idx === 2) {
          drawRoundedRect(ctx, panelX + panelW - 196, ry + 14, 152, 26, 8);
          ctx.fillStyle = rule.active ? '#8a7c4c' : '#f2eee3';
          ctx.fill();
          ctx.textAlign = 'center';
          ctx.fillStyle = rule.active ? '#ffffff' : '#675c37';
          ctx.font = `800 12px ${MONO_FAMILY}`;
          ctx.fillText('082260978266', panelX + panelW - 120, ry + 31);
        }
      });

      const activeIdx = progress < 0.3550 ? 0 : progress < 0.5676 ? 1 : 2;
      const targetCurY = panelY + 143 + activeIdx * 94;
      drawCursorPointer(ctx, panelX + panelW - 74, targetCurY + 14, 0);
    } else if (progress < 0.8441) {
      const loginP = (progress - 0.7302) / (0.8441 - 0.7302);
      ctx.fillStyle = '#efede7';
      ctx.fillRect(bodyX, bodyY, bodyW, bodyH);

      const cardW = 450;
      const cardH = 368;
      const cardX = bodyX + (bodyW - cardW) / 2;
      const cardY = bodyY + 30;

      drawRoundedRect(ctx, cardX, cardY, cardW, cardH, 20);
      ctx.fillStyle = '#ffffff';
      ctx.fill();
      ctx.strokeStyle = '#dcd7cb';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      ctx.textAlign = 'center';
      ctx.fillStyle = '#24211c';
      ctx.font = `800 18px ${FONT_FAMILY}`;
      ctx.fillText('SIE PENGANUGERAHAN', bodyX + bodyW / 2, cardY + 34);
      ctx.fillStyle = '#7c7b77';
      ctx.font = `600 11px ${FONT_FAMILY}`;
      ctx.fillText('Portal Autentikasi Petugas Alumni Resmi', bodyX + bodyW / 2, cardY + 53);

      // Compact login-limit reminder strip inside login card
      drawRoundedRect(ctx, cardX + 24, cardY + 66, cardW - 48, 28, 8);
      ctx.fillStyle = '#fef3c7';
      ctx.fill();
      ctx.strokeStyle = '#d97706';
      ctx.lineWidth = 1;
      ctx.stroke();
      ctx.fillStyle = '#92400e';
      ctx.font = `700 10px ${FONT_FAMILY}`;
      ctx.fillText('Batas 1x Kirim Data · Terkunci Usai Kirim · Bantuan: 082260978266', bodyX + bodyW / 2, cardY + 84);

      // Input 1: Username
      ctx.textAlign = 'left';
      ctx.fillStyle = '#24211c';
      ctx.font = `700 12px ${FONT_FAMILY}`;
      ctx.fillText('Username Akun Petugas Alumni', cardX + 28, cardY + 118);

      drawRoundedRect(ctx, cardX + 28, cardY + 128, cardW - 56, 38, 10);
      ctx.fillStyle = '#faf8f4';
      ctx.fill();
      ctx.strokeStyle = loginP > 0.08 && loginP < 0.45 ? '#8a7c4c' : '#dcd7cb';
      ctx.lineWidth = loginP > 0.08 && loginP < 0.45 ? 2 : 1;
      ctx.stroke();

      const fullUser = 'iass.pamekasan';
      const userChars = Math.floor(easeOutCubic((loginP - 0.08) / 0.35) * fullUser.length);
      ctx.fillStyle = '#24211c';
      ctx.font = `700 13px ${MONO_FAMILY}`;
      ctx.fillText(fullUser.slice(0, userChars), cardX + 42, cardY + 151);

      // Input 2: Password
      ctx.fillStyle = '#24211c';
      ctx.font = `700 12px ${FONT_FAMILY}`;
      ctx.fillText('Kata Sandi / Password', cardX + 28, cardY + 194);

      drawRoundedRect(ctx, cardX + 28, cardY + 204, cardW - 56, 38, 10);
      ctx.fillStyle = '#faf8f4';
      ctx.fill();
      ctx.strokeStyle = loginP >= 0.45 && loginP < 0.78 ? '#8a7c4c' : '#dcd7cb';
      ctx.lineWidth = loginP >= 0.45 && loginP < 0.78 ? 2 : 1;
      ctx.stroke();

      const passChars = Math.floor(easeOutCubic((loginP - 0.45) / 0.3) * 8);
      ctx.fillStyle = '#24211c';
      ctx.font = `700 15px ${MONO_FAMILY}`;
      ctx.fillText('•'.repeat(passChars), cardX + 42, cardY + 228);

      // Button: Masuk ke Portal
      const btnClicked = loginP > 0.85;
      const btnY = cardY + 276;
      drawRoundedRect(ctx, cardX + 28, btnY, cardW - 56, 44, 12);
      ctx.fillStyle = btnClicked ? '#675c37' : '#8a7c4c';
      ctx.fill();

      ctx.textAlign = 'center';
      ctx.fillStyle = '#ffffff';
      ctx.font = `800 14px ${FONT_FAMILY}`;
      ctx.fillText('Masuk ke Portal  →', cardX + cardW / 2, btnY + 26);

      const curX = lerp(cardX + 345, cardX + cardW / 2 + 32, (loginP - 0.6) / 0.25);
      const curY = lerp(cardY + 235, btnY + 22, (loginP - 0.6) / 0.25);
      const pulse = loginP > 0.84 ? clamp01((loginP - 0.84) * 6) : 0;
      drawCursorPointer(ctx, curX, curY, pulse);
    } else {
      // Directly lands on Penghargaan Khidmah (Alumni) — no branch choice needed
      const alumniP = (progress - 0.8441) / (1 - 0.8441);
      ctx.fillStyle = '#f5f2ea';
      ctx.fillRect(bodyX, bodyY, bodyW, bodyH);

      const mainX = bodyX + 36;
      const mainY = bodyY + 24;
      const mainW = bodyW - 72;
      const mainH = bodyH - 48;

      drawRoundedRect(ctx, mainX, mainY, mainW, mainH, 20);
      ctx.fillStyle = '#ffffff';
      ctx.fill();
      ctx.strokeStyle = '#c3b68b';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      // Auto-redirect notice badge
      drawRoundedRect(ctx, mainX + 26, mainY + 22, 340, 26, 8);
      ctx.fillStyle = '#f2eee3';
      ctx.fill();
      ctx.textAlign = 'left';
      ctx.fillStyle = '#675c37';
      ctx.font = `800 11px ${FONT_FAMILY}`;
      ctx.fillText('✓ OTOMATIS MASUK HALAMAN NOMINASI ALUMNI', mainX + 38, mainY + 39);

      ctx.fillStyle = '#24211c';
      ctx.font = `800 22px ${FONT_FAMILY}`;
      ctx.fillText('PENGHARGAAN KHIDMAH (ALUMNI)', mainX + 26, mainY + 78);

      // Tombol Isi Usulan
      const btnX = mainX + mainW - 184;
      const btnY = mainY + 36;
      const isBtnActive = alumniP > 0.72;
      drawRoundedRect(ctx, btnX, btnY, 156, 44, 12);
      ctx.fillStyle = isBtnActive ? '#675c37' : '#8a7c4c';
      ctx.fill();
      ctx.textAlign = 'center';
      ctx.fillStyle = '#ffffff';
      ctx.font = `800 13.5px ${FONT_FAMILY}`;
      ctx.fillText('+  Isi Usulan', btnX + 78, btnY + 23);

      // 3 Pillars preview
      const pillars = ['1. Peserta & Kelayakan', '2. Sudut Pandang Tema', '3. Mekanisme & Penilaian'];
      pillars.forEach((p, idx) => {
        const px = mainX + 26 + idx * 238;
        const py = mainY + 106;
        drawRoundedRect(ctx, px, py, 224, 248, 14);
        ctx.fillStyle = '#ede9df';
        ctx.fill();
        ctx.strokeStyle = '#c3b68b';
        ctx.lineWidth = 1;
        ctx.stroke();

        ctx.textAlign = 'left';
        ctx.fillStyle = '#24211c';
        ctx.font = `800 12px ${FONT_FAMILY}`;
        ctx.fillText(p, px + 16, py + 28);

        for (let line = 0; line < 3; line++) {
          drawRoundedRect(ctx, px + 16, py + 48 + line * 62, 192, 50, 10);
          ctx.fillStyle = '#f7f5ee';
          ctx.fill();
          ctx.fillStyle = '#8a7c4c';
          ctx.fillRect(px + 28, py + 64 + line * 62, 128, 6);
          ctx.fillStyle = '#c3b68b';
          ctx.fillRect(px + 28, py + 78 + line * 62, 92, 5);
        }
      });

      const curX = lerp(mainX + 240, btnX + 78, (alumniP - 0.25) / 0.45);
      const curY = lerp(mainY + 180, btnY + 22, (alumniP - 0.25) / 0.45);
      const pulse = alumniP > 0.72 ? clamp01((alumniP - 0.72) * 5) : 0;
      drawCursorPointer(ctx, curX, curY, pulse);
    }
  } else if (stepIdx === 1) {
    // SCENE 2: Bagian 1. Identitas Pengusul — emphasize reading all instructions & labels carefully first
    ctx.fillStyle = '#fdfcfa';
    ctx.fillRect(bodyX, bodyY, bodyW, bodyH);

    ctx.fillStyle = '#f3efe5';
    ctx.fillRect(bodyX, bodyY, bodyW, 46);
    ctx.textAlign = 'left';
    ctx.fillStyle = '#24211c';
    ctx.font = `800 15px ${FONT_FAMILY}`;
    ctx.fillText('Formulir Pengusulan — Penghargaan Khidmah (Alumni)', bodyX + 28, bodyY + 25);

    // Card 1 container
    drawRoundedRect(ctx, bodyX + 28, bodyY + 58, bodyW - 56, 352, 16);
    ctx.fillStyle = '#faf8f4';
    ctx.fill();
    ctx.strokeStyle = '#8a7c4c';
    ctx.lineWidth = 1.6;
    ctx.stroke();

    ctx.fillStyle = '#24211c';
    ctx.font = `800 13px ${FONT_FAMILY}`;
    ctx.fillText('1. IDENTITAS PENGUSUL', bodyX + 48, bodyY + 84);

    // Prominent "Senantiasa Membaca Terlebih Dahulu" Callout Banner
    const readNoticeActive = progress < 0.28;
    drawRoundedRect(ctx, bodyX + 48, bodyY + 95, bodyW - 96, 34, 9);
    ctx.fillStyle = readNoticeActive ? '#fef3c7' : '#f2eee3';
    ctx.fill();
    ctx.strokeStyle = readNoticeActive ? '#d97706' : '#c3b68b';
    ctx.lineWidth = readNoticeActive ? 1.8 : 1;
    ctx.stroke();

    ctx.fillStyle = readNoticeActive ? '#92400e' : '#675c37';
    ctx.font = `800 10.5px ${FONT_FAMILY}`;
    ctx.fillText(
      'PERHATIAN: Senantiasa baca terlebih dahulu seluruh petunjuk & keterangan tiap kolom sebelum mengisi.',
      bodyX + 60,
      bodyY + 115
    );

    const tA = easeOutCubic((progress - 0.18) / 0.28);
    const namaPengusul = 'Ust. M. Khoirul Wafa Wafir';
    const jabPengusul = 'Ketua IASS Konsulat Pamekasan';

    // A & B Row
    const topFields = [
      { label: 'A. Nama Pengusul *', val: namaPengusul.slice(0, Math.floor(tA * namaPengusul.length)), x: bodyX + 48, y: bodyY + 139, w: 344 },
      { label: 'B. Jabatan Pengusul', val: jabPengusul.slice(0, Math.floor(tA * jabPengusul.length)), x: bodyX + 412, y: bodyY + 139, w: 344 },
    ];
    topFields.forEach((f) => {
      ctx.fillStyle = '#24211c';
      ctx.font = `700 11px ${FONT_FAMILY}`;
      ctx.fillText(f.label, f.x, f.y + 8);
      drawRoundedRect(ctx, f.x, f.y + 17, f.w, 34, 9);
      ctx.fillStyle = '#ffffff';
      ctx.fill();
      ctx.strokeStyle = progress > 0.18 && progress < 0.48 ? '#8a7c4c' : '#d8d2c5';
      ctx.lineWidth = progress > 0.18 && progress < 0.48 ? 1.6 : 1;
      ctx.stroke();
      ctx.fillStyle = '#24211c';
      ctx.font = `700 12px ${FONT_FAMILY}`;
      ctx.fillText(f.val, f.x + 12, f.y + 36);
    });

    // C. Domisili Pengusul (PPS / LPPS)
    ctx.fillStyle = '#24211c';
    ctx.font = `700 11px ${FONT_FAMILY}`;
    ctx.fillText('C. Domisili Pengusul (Baca pilihan PPS atau LPPS dengan teliti)', bodyX + 48, bodyY + 216);

    const lppsSelected = progress > 0.50;
    const radioY = bodyY + 225;
    drawRoundedRect(ctx, bodyX + 48, radioY, 344, 35, 10);
    ctx.fillStyle = !lppsSelected ? '#8a7c4c' : '#ffffff';
    ctx.fill();
    ctx.strokeStyle = '#d8d2c5';
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.fillStyle = !lppsSelected ? '#ffffff' : '#24211c';
    ctx.font = `700 11.5px ${FONT_FAMILY}`;
    ctx.fillText('PPS (Pondok Pesantren Sidogiri)', bodyX + 64, radioY + 20);

    drawRoundedRect(ctx, bodyX + 412, radioY, 344, 35, 10);
    ctx.fillStyle = lppsSelected ? '#8a7c4c' : '#ffffff';
    ctx.fill();
    ctx.strokeStyle = lppsSelected ? '#8a7c4c' : '#d8d2c5';
    ctx.stroke();
    ctx.fillStyle = lppsSelected ? '#ffffff' : '#24211c';
    ctx.font = `700 11.5px ${FONT_FAMILY}`;
    ctx.fillText('LPPS (Luar Pondok Pesantren Sidogiri)', bodyX + 428, radioY + 20);

    // D. Alamat Pengusul
    const addrText = 'Jl. Raya Pamekasan, Kab. Pamekasan';
    const tD = easeOutCubic((progress - 0.65) / 0.28);
    ctx.fillStyle = '#24211c';
    ctx.font = `700 11px ${FONT_FAMILY}`;
    ctx.fillText('D. Alamat Pengusul', bodyX + 48, bodyY + 286);
    drawRoundedRect(ctx, bodyX + 48, bodyY + 295, 708, 35, 9);
    ctx.fillStyle = '#ffffff';
    ctx.fill();
    ctx.strokeStyle = progress > 0.64 ? '#8a7c4c' : '#d8d2c5';
    ctx.lineWidth = progress > 0.64 ? 1.6 : 1;
    ctx.stroke();
    ctx.fillStyle = '#24211c';
    ctx.font = `600 12px ${FONT_FAMILY}`;
    ctx.fillText(addrText.slice(0, Math.floor(tD * addrText.length)), bodyX + 60, bodyY + 315);

    ctx.fillStyle = '#675c37';
    ctx.font = `700 11px ${FONT_FAMILY}`;
    ctx.fillText('✓ Pastikan seluruh kolom telah dibaca & terisi benar sebelum lanjut ke Bagian 2', bodyX + 48, bodyY + 368);

    const curX = lerp(bodyX + 180, bodyX + 560, progress);
    const curY = lerp(bodyY + 112, bodyY + 242, clamp01(progress * 1.4));
    const pulse = progress > 0.49 && progress < 0.60 ? clamp01((progress - 0.49) * 8) : 0;
    drawCursorPointer(ctx, curX, curY, pulse);
  } else if (stepIdx === 2) {
    // SCENE 3: Bagian 2. Identitas Calon yang Diusulkan (Alumni)
    ctx.fillStyle = '#fdfcfa';
    ctx.fillRect(bodyX, bodyY, bodyW, bodyH);

    ctx.fillStyle = '#f3efe5';
    ctx.fillRect(bodyX, bodyY, bodyW, 50);
    ctx.textAlign = 'left';
    ctx.fillStyle = '#24211c';
    ctx.font = `800 15px ${FONT_FAMILY}`;
    ctx.fillText('Formulir Pengusulan — Penghargaan Khidmah (Alumni)', bodyX + 28, bodyY + 27);

    drawRoundedRect(ctx, bodyX + 28, bodyY + 66, bodyW - 56, 338, 16);
    ctx.fillStyle = '#faf8f4';
    ctx.fill();
    ctx.strokeStyle = '#8a7c4c';
    ctx.lineWidth = 1.6;
    ctx.stroke();

    ctx.fillStyle = '#24211c';
    ctx.font = `800 13px ${FONT_FAMILY}`;
    ctx.fillText('2. IDENTITAS CALON YANG DIUSULKAN (ALUMNI)', bodyX + 48, bodyY + 96);

    const t1 = easeOutCubic((progress - 0.08) / 0.32);
    const t2 = easeOutCubic((progress - 0.38) / 0.30);
    const t3 = easeOutCubic((progress - 0.65) / 0.28);

    const candName = 'H. Ahmad Fauzi Al-Munawwar';
    const candRole = 'Pengurus IASS Cabang / Pengasuh';
    const candAddr = 'Ds. Buddagan, Kec. Pademawu, Kab. Pamekasan';
    const candWa = '081234567890';
    const candId = 'ALUMNI-2026-001';

    // Row 1: Nama Calon & Jabatan / Profesi
    const row1 = [
      { label: 'Nama Calon yang Diusulkan *', val: candName.slice(0, Math.floor(t1 * candName.length)), x: bodyX + 48, w: 344 },
      { label: 'Jabatan / Profesi', val: candRole.slice(0, Math.floor(t1 * candRole.length)), x: bodyX + 412, w: 344 },
    ];
    row1.forEach((f) => {
      ctx.fillStyle = '#24211c';
      ctx.font = `700 11px ${FONT_FAMILY}`;
      ctx.fillText(f.label, f.x, bodyY + 126);
      drawRoundedRect(ctx, f.x, bodyY + 136, f.w, 36, 9);
      ctx.fillStyle = '#ffffff';
      ctx.fill();
      ctx.strokeStyle = progress > 0.08 && progress < 0.42 ? '#8a7c4c' : '#d8d2c5';
      ctx.lineWidth = progress > 0.08 && progress < 0.42 ? 1.6 : 1;
      ctx.stroke();
      ctx.fillStyle = '#24211c';
      ctx.font = `700 12px ${FONT_FAMILY}`;
      ctx.fillText(f.val, f.x + 12, bodyY + 156);
    });

    // Row 2: Alamat Rumah Calon *
    ctx.fillStyle = '#24211c';
    ctx.font = `700 11px ${FONT_FAMILY}`;
    ctx.fillText('Alamat Rumah Calon *', bodyX + 48, bodyY + 202);
    drawRoundedRect(ctx, bodyX + 48, bodyY + 212, 708, 44, 9);
    ctx.fillStyle = '#ffffff';
    ctx.fill();
    ctx.strokeStyle = progress >= 0.38 && progress < 0.68 ? '#8a7c4c' : '#d8d2c5';
    ctx.lineWidth = progress >= 0.38 && progress < 0.68 ? 1.6 : 1;
    ctx.stroke();
    ctx.fillStyle = '#24211c';
    ctx.font = `600 12px ${FONT_FAMILY}`;
    ctx.fillText(candAddr.slice(0, Math.floor(t2 * candAddr.length)), bodyX + 60, bodyY + 236);

    // Row 3: Optional WA & ID Personalia
    const row3 = [
      { label: 'No. WhatsApp / HP Calon (Opsional)', val: candWa.slice(0, Math.floor(t3 * candWa.length)), x: bodyX + 48, w: 344 },
      { label: 'ID Personalia / PPS (Opsional)', val: candId.slice(0, Math.floor(t3 * candId.length)), x: bodyX + 412, w: 344 },
    ];
    row3.forEach((f) => {
      ctx.fillStyle = '#4a463e';
      ctx.font = `600 11px ${FONT_FAMILY}`;
      ctx.fillText(f.label, f.x, bodyY + 286);
      drawRoundedRect(ctx, f.x, bodyY + 296, f.w, 36, 9);
      ctx.fillStyle = '#ffffff';
      ctx.fill();
      ctx.strokeStyle = progress >= 0.65 ? '#8a7c4c' : '#d8d2c5';
      ctx.lineWidth = progress >= 0.65 ? 1.6 : 1;
      ctx.stroke();
      ctx.fillStyle = '#8a7c4c';
      ctx.font = `700 12px ${MONO_FAMILY}`;
      ctx.fillText(f.val, f.x + 12, bodyY + 316);
    });

    ctx.fillStyle = '#675c37';
    ctx.font = `600 11px ${FONT_FAMILY}`;
    ctx.fillText('✓ Bagian 2 lengkap · Wajib mengisi Nama Calon dan Alamat Rumah Calon Alumni', bodyX + 48, bodyY + 368);

    drawCursorPointer(ctx, lerp(bodyX + 180, bodyX + 540, progress), lerp(bodyY + 150, bodyY + 314, progress), 0);
  } else if (stepIdx === 3) {
    // SCENE 4: Bagian 3. Kriteria & Alasan Penilaian — emphasize reading & paying attention to each criterion description
    ctx.fillStyle = '#fdfcfa';
    ctx.fillRect(bodyX, bodyY, bodyW, bodyH);

    drawRoundedRect(ctx, bodyX + 24, bodyY + 14, bodyW - 48, 402, 16);
    ctx.fillStyle = '#faf8f4';
    ctx.fill();
    ctx.strokeStyle = '#8a7c4c';
    ctx.lineWidth = 1.6;
    ctx.stroke();

    ctx.textAlign = 'left';
    ctx.fillStyle = '#24211c';
    ctx.font = `800 13px ${FONT_FAMILY}`;
    ctx.fillText('3. KRITERIA & ALASAN PENILAIAN', bodyX + 44, bodyY + 40);

    // Prominent "Baca & Perhatikan" Reminder Banner
    const readCritActive = progress < 0.24;
    drawRoundedRect(ctx, bodyX + 44, bodyY + 49, bodyW - 88, 30, 8);
    ctx.fillStyle = readCritActive ? '#fef3c7' : '#f2eee3';
    ctx.fill();
    ctx.strokeStyle = readCritActive ? '#d97706' : '#c3b68b';
    ctx.lineWidth = readCritActive ? 1.8 : 1;
    ctx.stroke();
    ctx.fillStyle = readCritActive ? '#92400e' : '#675c37';
    ctx.font = `800 10px ${FONT_FAMILY}`;
    ctx.fillText(
      'BACA & PERHATIKAN: Cermati deskripsi tiap kriteria (a. Dedikasi s/d h. Komitmen) dengan saksama sebelum mencentang!',
      bodyX + 54,
      bodyY + 67
    );

    ctx.fillStyle = '#675c37';
    ctx.font = `800 11px ${FONT_FAMILY}`;
    ctx.fillText('1. KRITERIA YANG DINILAI (a s/d h — Baca deskripsi masing-masing poin)', bodyX + 44, bodyY + 95);

    const criteria = [
      { text: 'a. Dedikasi: Berdedikasi tinggi pada Agama, Dakwah, & Pondok Pesantren Sidogiri', threshold: 0.18 },
      { text: 'b. Ketaatan: Tunduk dan patuh penuh pada titah Masyayikh dan Pengurus', threshold: 0.28 },
      { text: 'c. Kapabilitas: Keahlian & kemampuan nyata di bidang pengabdiannya (s/d h. Komitmen)', threshold: 0.38 },
    ];

    criteria.forEach((c, idx) => {
      const cy = bodyY + 105 + idx * 38;
      const checked = progress > c.threshold;

      drawRoundedRect(ctx, bodyX + 44, cy, bodyW - 88, 33, 9);
      ctx.fillStyle = checked ? '#f2eee3' : '#ffffff';
      ctx.fill();
      ctx.strokeStyle = checked ? '#8a7c4c' : '#e2ddd1';
      ctx.lineWidth = checked ? 1.5 : 1;
      ctx.stroke();

      drawRoundedRect(ctx, bodyX + 56, cy + 7, 19, 19, 5);
      ctx.fillStyle = checked ? '#8a7c4c' : '#ffffff';
      ctx.fill();
      ctx.strokeStyle = '#8a7c4c';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      if (checked) {
        ctx.fillStyle = '#ffffff';
        ctx.font = `800 12.5px ${FONT_FAMILY}`;
        ctx.textAlign = 'center';
        ctx.fillText('✓', bodyX + 65.5, cy + 17.5);
      }

      ctx.textAlign = 'left';
      ctx.fillStyle = '#24211c';
      ctx.font = `600 11px ${FONT_FAMILY}`;
      ctx.fillText(c.text, bodyX + 84, cy + 17.5);
    });

    // Required Alasan & Pembuktian box
    const reasonFocused = progress > 0.42 && progress < 0.74;
    drawRoundedRect(ctx, bodyX + 44, bodyY + 225, bodyW - 88, 86, 10);
    ctx.fillStyle = '#ffffff';
    ctx.fill();
    ctx.strokeStyle = reasonFocused ? '#8a7c4c' : '#c3b68b';
    ctx.lineWidth = reasonFocused ? 2 : 1.2;
    ctx.stroke();

    ctx.textAlign = 'left';
    ctx.fillStyle = '#675c37';
    ctx.font = `800 11px ${FONT_FAMILY}`;
    ctx.fillText('Alasan & Pembuktian (Wajib Diisi pada Setiap Kriteria Dicentang) *', bodyX + 58, bodyY + 245);

    const proofSample = 'Aktif membina majelis taklim alumni IASS, mengelola madrasah diniyah, serta santunan sosial sejak 2012.';
    const proofProgress = easeOutCubic((progress - 0.42) / 0.32);
    const visibleProof = proofSample.slice(0, Math.floor(proofProgress * proofSample.length));
    ctx.fillStyle = '#24211c';
    ctx.font = `600 11.5px ${FONT_FAMILY}`;
    const proofLines = wrapTextLines(ctx, visibleProof, bodyW - 116);
    proofLines.slice(0, 2).forEach((line, lIdx) => {
      ctx.fillText(line, bodyX + 58, bodyY + 271 + lIdx * 19);
    });

    // 2. Lain-lain
    const otherFocused = progress >= 0.74;
    drawRoundedRect(ctx, bodyX + 44, bodyY + 321, bodyW - 88, 76, 10);
    ctx.fillStyle = '#ffffff';
    ctx.fill();
    ctx.strokeStyle = otherFocused ? '#8a7c4c' : '#d8d2c5';
    ctx.lineWidth = otherFocused ? 1.8 : 1;
    ctx.stroke();

    ctx.fillStyle = '#675c37';
    ctx.font = `800 11px ${FONT_FAMILY}`;
    ctx.fillText('2. LAIN-LAIN (OPSIONAL)', bodyX + 58, bodyY + 342);

    const otherSample = 'Diakui masyarakat sebagai tokoh penggerak dakwah alumni.';
    const otherP = easeOutCubic((progress - 0.74) / 0.20);
    ctx.fillStyle = '#24211c';
    ctx.font = `600 11.5px ${FONT_FAMILY}`;
    ctx.fillText(otherSample.slice(0, Math.floor(otherP * otherSample.length)), bodyX + 58, bodyY + 368);

    drawCursorPointer(ctx, lerp(bodyX + 66, bodyX + 260, progress), lerp(bodyY + 64, bodyY + 356, progress), 0);
  } else if (stepIdx === 4) {
    // SCENE 5: Bagian 4. Rekomendasi & Penilaian -> Baca & perhatikan Sidang Pleno -> Klik Kirim Usulan -> Verifikasi 2 Tahap
    if (progress < 0.54) {
      const p4 = progress / 0.54;
      ctx.fillStyle = '#fdfcfa';
      ctx.fillRect(bodyX, bodyY, bodyW, bodyH);

      drawRoundedRect(ctx, bodyX + 28, bodyY + 24, bodyW - 56, 298, 16);
      ctx.fillStyle = '#faf8f4';
      ctx.fill();
      ctx.strokeStyle = '#8a7c4c';
      ctx.lineWidth = 1.6;
      ctx.stroke();

      ctx.textAlign = 'left';
      ctx.fillStyle = '#24211c';
      ctx.font = `800 13px ${FONT_FAMILY}`;
      ctx.fillText('4. REKOMENDASI & PENILAIAN', bodyX + 48, bodyY + 54);

      // Sidang Pleno Info Banner (Highlight during initial read phase)
      const infoHighlight = p4 < 0.30;
      drawRoundedRect(ctx, bodyX + 48, bodyY + 72, bodyW - 96, 62, 10);
      ctx.fillStyle = infoHighlight ? '#fef3c7' : '#ffffff';
      ctx.fill();
      ctx.strokeStyle = infoHighlight ? '#d97706' : '#e2ddd1';
      ctx.lineWidth = infoHighlight ? 1.8 : 1;
      ctx.stroke();
      ctx.fillStyle = infoHighlight ? '#92400e' : '#646159';
      ctx.font = `700 11px ${FONT_FAMILY}`;
      ctx.fillText('BACA & PERHATIKAN KETERANGAN RESMI:', bodyX + 64, bodyY + 91);
      ctx.font = `600 11px ${FONT_FAMILY}`;
      ctx.fillText('ℹ  Verifikasi skor dan penetapan pemenang dilakukan secara terpusat oleh', bodyX + 64, bodyY + 109);
      ctx.fillText('    Sidang Pleno Panitia & SK Pengasuh Pondok Pesantren Sidogiri.', bodyX + 64, bodyY + 125);

      // Catatan Ringkas / Rekomendasi Umum
      ctx.fillStyle = '#24211c';
      ctx.font = `700 11.5px ${FONT_FAMILY}`;
      ctx.fillText('Catatan Ringkas / Rekomendasi Umum', bodyX + 48, bodyY + 162);

      drawRoundedRect(ctx, bodyX + 48, bodyY + 174, bodyW - 96, 114, 10);
      ctx.fillStyle = '#ffffff';
      ctx.fill();
      ctx.strokeStyle = p4 >= 0.25 && p4 < 0.72 ? '#8a7c4c' : '#d8d2c5';
      ctx.lineWidth = p4 >= 0.25 && p4 < 0.72 ? 1.8 : 1;
      ctx.stroke();

      const recSample = 'Sangat layak diusulkan menerima Anugerah Khidmah Alumni atas keteladanan dan pengabdiannya bersama IASS.';
      const recChars = Math.floor(easeOutCubic((p4 - 0.22) / 0.48) * recSample.length);
      ctx.fillStyle = '#24211c';
      ctx.font = `600 12px ${FONT_FAMILY}`;
      const recLines = wrapTextLines(ctx, recSample.slice(0, recChars), bodyW - 128);
      recLines.slice(0, 2).forEach((line, lIdx) => {
        ctx.fillText(line, bodyX + 64, bodyY + 204 + lIdx * 21);
      });

      // Bottom Submit Button
      const submitX = bodyX + bodyW - 252;
      const submitY = bodyY + 344;
      const submitActive = p4 > 0.80;
      drawRoundedRect(ctx, submitX, submitY, 224, 44, 12);
      ctx.fillStyle = submitActive ? '#675c37' : '#8a7c4c';
      ctx.fill();

      ctx.textAlign = 'center';
      ctx.fillStyle = '#ffffff';
      ctx.font = `800 13px ${FONT_FAMILY}`;
      ctx.fillText('✓  Kirim Usulan Peserta', submitX + 112, submitY + 23);

      const curX = lerp(bodyX + 180, submitX + 112, (p4 - 0.55) / 0.25);
      const curY = lerp(bodyY + 220, submitY + 22, (p4 - 0.55) / 0.25);
      const pulse = p4 > 0.80 ? clamp01((p4 - 0.80) * 5) : 0;
      drawCursorPointer(ctx, curX, curY, pulse);
    } else {
      // Verifikasi 2 Tahap Modal
      const vp = (progress - 0.54) / 0.46;
      ctx.fillStyle = 'rgba(36, 33, 28, 0.55)';
      ctx.fillRect(bodyX, bodyY, bodyW, bodyH);

      const stage2 = vp >= 0.5;
      const modalW = 470;
      const modalH = 316;
      const modalX = bodyX + (bodyW - modalW) / 2;
      const modalY = bodyY + 56;

      drawRoundedRect(ctx, modalX, modalY, modalW, modalH, 22);
      ctx.fillStyle = '#ffffff';
      ctx.fill();

      ctx.textAlign = 'left';
      drawRoundedRect(ctx, modalX + 28, modalY + 24, 175, 24, 6);
      ctx.fillStyle = stage2 ? '#ecfdf5' : '#fffbeb';
      ctx.fill();
      ctx.fillStyle = stage2 ? '#065f46' : '#92400e';
      ctx.font = `800 11px ${FONT_FAMILY}`;
      ctx.fillText(stage2 ? 'KONFIRMASI FINAL TAHAP 2 / 2' : 'VERIFIKASI TAHAP 1 / 2', modalX + 38, modalY + 37);

      ctx.fillStyle = '#24211c';
      ctx.font = `800 15.5px ${FONT_FAMILY}`;
      ctx.textAlign = 'center';
      ctx.fillText(
        stage2 ? '"Apakah anda yakin ingin mengirim data nominasi ini?"' : '"Apakah data yang anda masukkan sudah valid?"',
        modalX + modalW / 2,
        modalY + 84
      );

      drawRoundedRect(ctx, modalX + 28, modalY + 108, modalW - 56, 98, 12);
      ctx.fillStyle = '#faf8f4';
      ctx.fill();
      ctx.strokeStyle = '#dcd7cb';
      ctx.stroke();

      ctx.textAlign = 'left';
      ctx.fillStyle = '#675c37';
      ctx.font = `700 11px ${FONT_FAMILY}`;
      ctx.fillText('Nama Calon Alumni yang Diusulkan:', modalX + 44, modalY + 130);
      ctx.fillStyle = '#24211c';
      ctx.font = `800 14px ${FONT_FAMILY}`;
      ctx.fillText('1. H. Ahmad Fauzi Al-Munawwar  (ALUMNI-2026-001)', modalX + 44, modalY + 158);
      ctx.fillStyle = stage2 ? '#b94236' : '#7c7b77';
      ctx.font = `600 11px ${FONT_FAMILY}`;
      ctx.fillText(
        stage2
          ? 'Perhatian: Setelah klik Iya, data terkunci permanen & tidak bisa diedit.'
          : 'Pilih "Tidak" jika masih ingin kembali memperbaiki isian formulir.',
        modalX + 44,
        modalY + 186
      );

      const noBtnX = modalX + 28;
      const yesBtnX = modalX + modalW / 2 + 8;
      const btnW = modalW / 2 - 36;
      const btnY = modalY + 234;

      drawRoundedRect(ctx, noBtnX, btnY, btnW, 44, 12);
      ctx.fillStyle = '#ffffff';
      ctx.fill();
      ctx.strokeStyle = '#d8d2c5';
      ctx.stroke();
      ctx.textAlign = 'center';
      ctx.fillStyle = '#24211c';
      ctx.font = `700 13px ${FONT_FAMILY}`;
      ctx.fillText('Tidak', noBtnX + btnW / 2, btnY + 23);

      drawRoundedRect(ctx, yesBtnX, btnY, btnW, 44, 12);
      ctx.fillStyle = stage2 ? '#047857' : '#8a7c4c';
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.font = `800 13px ${FONT_FAMILY}`;
      ctx.fillText('✓  Iya', yesBtnX + btnW / 2, btnY + 23);

      const localP = stage2 ? (vp - 0.5) * 2 : vp * 2;
      const curX = lerp(modalX + modalW / 2, yesBtnX + btnW / 2, localP);
      const curY = lerp(modalY + 150, btnY + 22, localP);
      const pulse = localP > 0.72 ? clamp01((localP - 0.72) * 4) : 0;
      drawCursorPointer(ctx, curX, curY, pulse);
    }
  } else {
    // SCENE 6: Usulan Berhasil Dikirim (Tanpa menyebut Firebase / sistem internal agar privasi terjaga)
    ctx.fillStyle = '#f5f2ea';
    ctx.fillRect(bodyX, bodyY, bodyW, bodyH);

    const modalW = 490;
    const modalH = 310;
    const modalX = bodyX + (bodyW - modalW) / 2;
    const modalY = bodyY + 60;

    drawRoundedRect(ctx, modalX, modalY, modalW, modalH, 24);
    ctx.fillStyle = '#ffffff';
    ctx.fill();
    ctx.strokeStyle = '#a7f3d0';
    ctx.lineWidth = 2;
    ctx.stroke();

    const scale = easeOutCubic(progress * 2.2);
    ctx.beginPath();
    ctx.arc(modalX + modalW / 2, modalY + 62, 30 * scale, 0, Math.PI * 2);
    ctx.fillStyle = '#ecfdf5';
    ctx.fill();
    ctx.strokeStyle = '#10b981';
    ctx.lineWidth = 2.5;
    ctx.stroke();

    ctx.textAlign = 'center';
    ctx.fillStyle = '#059669';
    ctx.font = `800 28px ${FONT_FAMILY}`;
    ctx.fillText('✓', modalX + modalW / 2, modalY + 64);

    ctx.fillStyle = '#065f46';
    ctx.font = `800 11px ${FONT_FAMILY}`;
    ctx.fillText('USULAN BERHASIL DIKIRIM', modalX + modalW / 2, modalY + 114);

    ctx.fillStyle = '#24211c';
    ctx.font = `800 15px ${FONT_FAMILY}`;
    ctx.fillText('"Selamat, usulan Panjenengan telah berhasil dikirim.', modalX + modalW / 2, modalY + 146);
    ctx.fillText('Semoga senantiasa beriringan dengan ridha Masyayikh Sidogiri"', modalX + modalW / 2, modalY + 168);

    drawRoundedRect(ctx, modalX + 36, modalY + 194, modalW - 72, 46, 12);
    ctx.fillStyle = '#faf8f4';
    ctx.fill();
    ctx.strokeStyle = '#e8e4da';
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.fillStyle = '#675c37';
    ctx.font = `600 11.5px ${FONT_FAMILY}`;
    ctx.fillText('Data usulan telah diterima oleh Panitia dan terkunci permanen.', modalX + modalW / 2, modalY + 218);

    drawRoundedRect(ctx, modalX + 135, modalY + 254, modalW - 270, 38, 10);
    ctx.fillStyle = '#8a7c4c';
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.font = `800 12.5px ${FONT_FAMILY}`;
    ctx.fillText('Alhamdulillah, Selesai', modalX + modalW / 2, modalY + 274);
  }
  ctx.restore();

  // Right Side Step Checklist Panel
  drawRoundedRect(ctx, sideX, sideY, sideW, sideH, 20);
  ctx.fillStyle = '#ffffff';
  ctx.fill();
  ctx.strokeStyle = 'rgba(36, 33, 28, 0.12)';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = '#8a7c4c';
  ctx.font = `800 11px ${FONT_FAMILY}`;
  ctx.fillText('ALUR PENGISIAN PETUGAS', sideX + 22, sideY + 30);

  ctx.fillStyle = '#24211c';
  ctx.font = `800 16px ${FONT_FAMILY}`;
  ctx.fillText('6 Langkah Resmi', sideX + 22, sideY + 54);

  GUIDE_STEPS.forEach((step, idx) => {
    const itemY = sideY + 74 + idx * 62;
    const isActive = idx === stepIdx;
    const isDone = idx < stepIdx;

    drawRoundedRect(ctx, sideX + 16, itemY, sideW - 32, 54, 12);
    ctx.fillStyle = isActive ? '#8a7c4c' : isDone ? '#f2eee3' : '#faf8f4';
    ctx.fill();
    if (!isActive) {
      ctx.strokeStyle = isDone ? '#c3b68b' : '#e8e4da';
      ctx.lineWidth = 1;
      ctx.stroke();
    }

    // Number circle
    ctx.beginPath();
    ctx.arc(sideX + 40, itemY + 27, 13, 0, Math.PI * 2);
    ctx.fillStyle = isActive ? '#ffffff' : isDone ? '#8a7c4c' : '#e5e2da';
    ctx.fill();

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = isActive ? '#675c37' : isDone ? '#ffffff' : '#5c5952';
    ctx.font = `800 12px ${FONT_FAMILY}`;
    ctx.fillText(isDone ? '✓' : String(step.number), sideX + 40, itemY + 28);

    ctx.textAlign = 'left';
    ctx.fillStyle = isActive ? '#ffffff' : '#24211c';
    ctx.font = `800 12.5px ${FONT_FAMILY}`;
    ctx.fillText(step.title, sideX + 62, itemY + 20);

    ctx.fillStyle = isActive ? 'rgba(255,255,255,0.88)' : '#7c7b77';
    ctx.font = `600 10.5px ${FONT_FAMILY}`;
    ctx.fillText(step.highlightTip, sideX + 62, itemY + 38);
  });

  // Bottom Subtitle Bar
  const subX = 32;
  const subY = 594;
  const subW = width - 64;
  const subH = 104;

  drawRoundedRect(ctx, subX, subY, subW, subH, 18);
  ctx.fillStyle = '#24211c';
  ctx.fill();

  // Progress bar line along top edge of subtitle box
  const totalProgress = clamp01(safeTime / TOTAL_VIDEO_DURATION);
  ctx.fillStyle = 'rgba(255,255,255,0.12)';
  ctx.fillRect(subX + 20, subY + 12, subW - 40, 4);
  ctx.fillStyle = '#c3b68b';
  ctx.fillRect(subX + 20, subY + 12, (subW - 40) * totalProgress, 4);

  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = '#c3b68b';
  ctx.font = `800 13px ${FONT_FAMILY}`;
  ctx.fillText(`LANGKAH ${activeStep.number}: ${activeStep.title.toUpperCase()}`, subX + 24, subY + 40);

  ctx.fillStyle = '#f7f6f2';
  ctx.font = `500 15px ${FONT_FAMILY}`;
  const subLines = wrapTextLines(ctx, activeStep.caption, subW - 48);
  subLines.slice(0, 2).forEach((line, i) => {
    ctx.fillText(line, subX + 24, subY + 66 + i * 22);
  });
}

/**
 * Renders the 1080x1540 high-resolution downloadable Poster Infographic for Petugas.
 */
export function renderGuidePosterToCanvas(
  canvas: HTMLCanvasElement,
  bannerImg?: HTMLImageElement | null
) {
  const width = 1080;
  const height = 1540;
  canvas.width = width;
  canvas.height = height;

  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  // Base Warm Ivory Paper Background
  ctx.fillStyle = '#efede7';
  ctx.fillRect(0, 0, width, height);

  // Top Sidogiri Tricolor Bar
  ctx.fillStyle = '#8a7c4c';
  ctx.fillRect(0, 0, width * 0.26, 12);
  ctx.fillStyle = '#e5e2da';
  ctx.fillRect(width * 0.26, 0, width * 0.66, 12);
  ctx.fillStyle = '#7c7b77';
  ctx.fillRect(width * 0.92, 0, width * 0.08, 12);

  // Hero Header with generated illustration + contrast scrim
  const heroX = 48;
  const heroY = 44;
  const heroW = width - 96;
  const heroH = 292;

  ctx.save();
  drawRoundedRect(ctx, heroX, heroY, heroW, heroH, 28);
  ctx.clip();

  if (bannerImg && bannerImg.complete && bannerImg.naturalWidth > 0) {
    const imgAspect = bannerImg.naturalWidth / bannerImg.naturalHeight;
    const boxAspect = heroW / heroH;
    let drawW = heroW;
    let drawH = heroH;
    let dx = heroX;
    let dy = heroY;
    if (imgAspect > boxAspect) {
      drawW = heroH * imgAspect;
      dx = heroX - (drawW - heroW) / 2;
    } else {
      drawH = heroW / imgAspect;
      dy = heroY - (drawH - heroH) / 2;
    }
    ctx.drawImage(bannerImg, dx, dy, drawW, drawH);
  } else {
    ctx.fillStyle = '#24211c';
    ctx.fillRect(heroX, heroY, heroW, heroH);
  }

  // Dark scrim for guaranteed >= 4.5:1 text legibility
  const grad = ctx.createLinearGradient(0, heroY, 0, heroY + heroH);
  grad.addColorStop(0, 'rgba(29, 27, 23, 0.72)');
  grad.addColorStop(0.5, 'rgba(29, 27, 23, 0.80)');
  grad.addColorStop(1, 'rgba(29, 27, 23, 0.94)');
  ctx.fillStyle = grad;
  ctx.fillRect(heroX, heroY, heroW, heroH);

  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = '#c3b68b';
  ctx.font = `800 16px ${FONT_FAMILY}`;
  ctx.fillText('PANDUAN RESMI PETUGAS ALUMNI · MILAD KE-290 PONDOK PESANTREN SIDOGIRI', heroX + 40, heroY + 62);

  ctx.fillStyle = '#ffffff';
  ctx.font = `800 38px ${FONT_FAMILY}`;
  ctx.fillText('Petunjuk Pengisian Nominasi', heroX + 40, heroY + 116);
  ctx.fillText('Khidmah (Alumni) untuk Petugas', heroX + 40, heroY + 164);

  ctx.fillStyle = '#e5e2da';
  ctx.font = `500 17px ${FONT_FAMILY}`;
  ctx.fillText('Ikuti 6 langkah berikut agar usulan calon alumni tercatat sah & tersimpan permanen.', heroX + 40, heroY + 206);

  // Portal Link Box inside Hero
  drawRoundedRect(ctx, heroX + 40, heroY + 226, 490, 42, 12);
  ctx.fillStyle = '#8a7c4c';
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.font = `700 17px ${MONO_FAMILY}`;
  ctx.fillText('Link Portal: https://award.miladsidogiri.id/', heroX + 58, heroY + 253);

  ctx.restore();

  // Subtle Hero Border
  drawRoundedRect(ctx, heroX, heroY, heroW, heroH, 28);
  ctx.strokeStyle = 'rgba(138, 124, 76, 0.5)';
  ctx.lineWidth = 2;
  ctx.stroke();

  // 2-Column 6 Step Cards
  const colGap = 28;
  const rowGap = 18;
  const cardW = (heroW - colGap) / 2;
  const cardH = 260;
  const gridStartY = 356;

  GUIDE_STEPS.forEach((step, idx) => {
    const col = idx % 2;
    const row = Math.floor(idx / 2);
    const cx = heroX + col * (cardW + colGap);
    const cy = gridStartY + row * (cardH + rowGap);

    drawRoundedRect(ctx, cx, cy, cardW, cardH, 22);
    ctx.fillStyle = '#ffffff';
    ctx.fill();
    ctx.strokeStyle = 'rgba(36, 33, 28, 0.14)';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // Top olive stripe on card
    drawRoundedRect(ctx, cx + 26, cy + 22, 52, 52, 14);
    ctx.fillStyle = '#8a7c4c';
    ctx.fill();

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#ffffff';
    ctx.font = `800 22px ${FONT_FAMILY}`;
    ctx.fillText(`0${step.number}`, cx + 52, cy + 49);

    // Step Title
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
    ctx.fillStyle = '#675c37';
    ctx.font = `700 13px ${FONT_FAMILY}`;
    ctx.fillText(`LANGKAH 0${step.number}`, cx + 94, cy + 38);

    ctx.fillStyle = '#24211c';
    ctx.font = `800 21px ${FONT_FAMILY}`;
    ctx.fillText(step.title, cx + 94, cy + 66);

    // Divider line
    ctx.fillStyle = 'rgba(36, 33, 28, 0.08)';
    ctx.fillRect(cx + 26, cy + 88, cardW - 52, 1.5);

    // Body description
    ctx.fillStyle = '#3f3c35';
    ctx.font = `500 14px ${FONT_FAMILY}`;
    const lines = wrapTextLines(ctx, step.caption, cardW - 52);
    lines.slice(0, 5).forEach((line, lIdx) => {
      ctx.fillText(line, cx + 26, cy + 114 + lIdx * 19.5);
    });

    // Bottom highlight tip strip
    drawRoundedRect(ctx, cx + 26, cy + cardH - 46, cardW - 52, 32, 10);
    ctx.fillStyle = '#f2eee3';
    ctx.fill();
    ctx.fillStyle = '#675c37';
    ctx.font = `700 13px ${FONT_FAMILY}`;
    ctx.fillText(`✓  ${step.highlightTip}`, cx + 38, cy + cardH - 25);
  });

  // Important Rules Summary Box
  const noteY = gridStartY + 3 * (cardH + rowGap) + 6;
  const noteH = 264;
  drawRoundedRect(ctx, heroX, noteY, heroW, noteH, 22);
  ctx.fillStyle = '#faf8f4';
  ctx.fill();
  ctx.strokeStyle = '#8a7c4c';
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.fillStyle = '#675c37';
  ctx.font = `800 15.5px ${FONT_FAMILY}`;
  ctx.fillText('KETENTUAN BATAS LOGIN & CATATAN PENTING PETUGAS ALUMNI', heroX + 28, noteY + 32);

  const notes = [
    '• Batas Login 1x Kirim Data (Mohon Berhati-hati): Jika hanya masuk & keluar tanpa kirim data tetap bisa login kembali. Setelah data dikirim, akun otomatis terkunci. Untuk ubah data / buka izin login lagi, hubungi 082260978266.',
    '• Login Otomatis Alumni: Akun langsung diarahkan ke halaman Penghargaan Khidmah (Alumni); baca ketentuannya terlebih dahulu.',
    '• Langkah 2 (Identitas Pengusul): Senantiasa membaca terlebih dahulu petunjuk & keterangan tiap kolom (termasuk PPS / LPPS) agar tidak keliru.',
    '• Langkah 4 (Kriteria & Alasan): Pastikan seluruh uraian kriteria dibaca & diperhatikan saksama sebelum mencentang dan mengisi Alasan & Pembuktian.',
    '• Bagian 4 & Penguncian Final: Baca keterangan Sidang Pleno Panitia, isi Catatan Ringkas, lalu konfirmasi Iya 2 kali hingga data terkunci permanen.',
  ];

  ctx.fillStyle = '#24211c';
  ctx.font = `600 13px ${FONT_FAMILY}`;
  let ny = noteY + 58;
  notes.forEach((n) => {
    const wrapped = wrapTextLines(ctx, n, heroW - 56);
    wrapped.forEach((line) => {
      ctx.fillText(line, heroX + 28, ny);
      ny += 18;
    });
    ny += 3;
  });

  // Footer
  ctx.textAlign = 'center';
  ctx.fillStyle = '#675c37';
  ctx.font = `800 15px ${FONT_FAMILY}`;
  ctx.fillText('Panitia Sie Penganugerahan · Milad Ke-290 Pondok Pesantren Sidogiri', width / 2, height - 30);

  // Bottom Tricolor Bar
  ctx.fillStyle = '#7c7b77';
  ctx.fillRect(0, height - 12, width * 0.08, 12);
  ctx.fillStyle = '#e5e2da';
  ctx.fillRect(width * 0.08, height - 12, width * 0.66, 12);
  ctx.fillStyle = '#8a7c4c';
  ctx.fillRect(width * 0.74, height - 12, width * 0.26, 12);
}
