export type PosterMotif =
  | 'rosette'
  | 'arch'
  | 'compass'
  | 'lattice'
  | 'medallion'
  | 'diamond'
  | 'octagram';

export interface DailyPosterTheme {
  id: string;
  dayIndex: number; // 0 = Ahad, 1 = Senin, ..., 6 = Sabtu
  dayName: string;
  themeName: string;
  motif: PosterMotif;
  isLight: boolean;
  // Tailwind surface classes
  bgClass: string;
  glowClass: string;
  outerBorderClass: string;
  innerBorderClass: string;
  cornerAccentClass: string;
  dividerLineClass: string;
  dividerDiamondClass: string;
  ornamentStrokeClass: string;
  logoFilterClass: string;
  topMetaClass: string;
  kickerClass: string;
  numeralClass: string;
  sublabelClass: string;
  titleClass: string;
  metaClass: string;
  footerSectionClass: string;
  footerLabelClass: string;
  footerDateClass: string;
  clockClass: string;
  descClass: string;
  signatureClass: string;
  overdueAccentClass: string;
  overdueNumeralClass: string;
  // Canvas 1080x1920 export palette
  canvas: {
    bgStops: [string, string, string];
    spotColor: string;
    outerBorder: string;
    innerBorder: string;
    accent: string;
    textPrimary: string;
    textSecondary: string;
    textMuted: string;
    ornamentStroke: string;
    dividerLine: string;
    logoTint: string;
    numeral: string;
    footerOverlay: string;
    overdueAccent: string;
    overdueNumeral: string;
  };
}

export const DAILY_POSTER_THEMES: DailyPosterTheme[] = [
  {
    id: 'ahad-zamrud',
    dayIndex: 0,
    dayName: 'Ahad',
    themeName: 'Zamrud & Emas',
    motif: 'rosette',
    isLight: false,
    bgClass: 'bg-[linear-gradient(160deg,#0b251d_0%,#143d30_48%,#071812_100%)]',
    glowClass:
      'bg-[radial-gradient(circle_at_50%_30%,rgba(220,198,128,0.22)_0%,rgba(20,61,48,0.06)_48%,rgba(7,24,18,0)_76%)]',
    outerBorderClass: 'border-[#d8c179]/40',
    innerBorderClass: 'border-[#d8c179]/22',
    cornerAccentClass: 'border-[#e4cf8c]/70',
    dividerLineClass: 'bg-[#d8c179]/45',
    dividerDiamondClass: 'border-[#e2cd89]/80',
    ornamentStrokeClass: 'text-[#e2cd89]/14',
    logoFilterClass: 'brightness-0 invert opacity-95',
    topMetaClass: 'text-[#e2cd89]/80',
    kickerClass: 'text-[#e2cd89]/90',
    numeralClass: 'text-[#fbf6e9]',
    sublabelClass: 'text-[#dfd09b]',
    titleClass: 'text-[#ffffff]',
    metaClass: 'text-[#e2cd89]/85',
    footerSectionClass: 'bg-[#06140f]/45 border-t border-[#d8c179]/22',
    footerLabelClass: 'text-[#e2cd89]/80',
    footerDateClass: 'text-[#fbf6e9]',
    clockClass: 'text-[#f2e4b7] border-y border-[#d8c179]/28',
    descClass: 'text-[#e8e3d3]/75',
    signatureClass: 'text-[#d8c179]/65',
    overdueAccentClass: 'text-[#f3a6a6]',
    overdueNumeralClass: 'text-[#ffe4e4]',
    canvas: {
      bgStops: ['#0b251d', '#143d30', '#071812'],
      spotColor: 'rgba(220, 198, 128, 0.24)',
      outerBorder: 'rgba(216, 193, 121, 0.45)',
      innerBorder: 'rgba(216, 193, 121, 0.24)',
      accent: '#e2cd89',
      textPrimary: '#fbf6e9',
      textSecondary: '#dfd09b',
      textMuted: 'rgba(232, 227, 211, 0.72)',
      ornamentStroke: 'rgba(226, 205, 137, 0.14)',
      dividerLine: 'rgba(216, 193, 121, 0.45)',
      logoTint: '#fbf6e9',
      numeral: '#fbf6e9',
      footerOverlay: 'rgba(6, 20, 15, 0.46)',
      overdueAccent: '#f3a6a6',
      overdueNumeral: '#ffe4e4',
    },
  },
  {
    id: 'senin-marmer',
    dayIndex: 1,
    dayName: 'Senin',
    themeName: 'Marmer & Perunggu',
    motif: 'arch',
    isLight: true,
    bgClass: 'bg-[linear-gradient(165deg,#f8f4ec_0%,#efe7d7_52%,#e3d8c2_100%)]',
    glowClass:
      'bg-[radial-gradient(circle_at_50%_26%,rgba(255,255,255,0.85)_0%,rgba(239,231,215,0.18)_52%,rgba(200,185,152,0)_80%)]',
    outerBorderClass: 'border-[#8a6e37]/42',
    innerBorderClass: 'border-[#8a6e37]/20',
    cornerAccentClass: 'border-[#8a6e37]/65',
    dividerLineClass: 'bg-[#8a6e37]/45',
    dividerDiamondClass: 'border-[#8a6e37]/75',
    ornamentStrokeClass: 'text-[#8a6e37]/18',
    logoFilterClass: 'brightness-0 opacity-85',
    topMetaClass: 'text-[#745c2d]/85',
    kickerClass: 'text-[#8a6e37]',
    numeralClass: 'text-[#231b12]',
    sublabelClass: 'text-[#6e572b]',
    titleClass: 'text-[#1e170f]',
    metaClass: 'text-[#6d5935]',
    footerSectionClass: 'bg-[#e3d7bf]/45 border-t border-[#8a6e37]/24',
    footerLabelClass: 'text-[#786030]',
    footerDateClass: 'text-[#231b12]',
    clockClass: 'text-[#4e3d1e] border-y border-[#8a6e37]/28',
    descClass: 'text-[#4e4334]/82',
    signatureClass: 'text-[#786030]/75',
    overdueAccentClass: 'text-[#a12c2c]',
    overdueNumeralClass: 'text-[#8f1f1f]',
    canvas: {
      bgStops: ['#f8f4ec', '#efe7d7', '#e3d8c2'],
      spotColor: 'rgba(255, 255, 255, 0.72)',
      outerBorder: 'rgba(138, 110, 55, 0.45)',
      innerBorder: 'rgba(138, 110, 55, 0.22)',
      accent: '#8a6e37',
      textPrimary: '#231b12',
      textSecondary: '#6e572b',
      textMuted: 'rgba(78, 67, 52, 0.8)',
      ornamentStroke: 'rgba(138, 110, 55, 0.18)',
      dividerLine: 'rgba(138, 110, 55, 0.42)',
      logoTint: '#231b12',
      numeral: '#231b12',
      footerOverlay: 'rgba(218, 204, 178, 0.42)',
      overdueAccent: '#a12c2c',
      overdueNumeral: '#8f1f1f',
    },
  },
  {
    id: 'selasa-nilam',
    dayIndex: 2,
    dayName: 'Selasa',
    themeName: 'Nilam Malam',
    motif: 'compass',
    isLight: false,
    bgClass: 'bg-[linear-gradient(160deg,#0c1728_0%,#182b47_48%,#08101c_100%)]',
    glowClass:
      'bg-[radial-gradient(circle_at_50%_30%,rgba(226,207,152,0.2)_0%,rgba(24,43,71,0.08)_50%,rgba(8,16,28,0)_76%)]',
    outerBorderClass: 'border-[#e0ca8e]/38',
    innerBorderClass: 'border-[#e0ca8e]/20',
    cornerAccentClass: 'border-[#e6d4a0]/70',
    dividerLineClass: 'bg-[#e0ca8e]/45',
    dividerDiamondClass: 'border-[#e6d4a0]/80',
    ornamentStrokeClass: 'text-[#e0ca8e]/14',
    logoFilterClass: 'brightness-0 invert opacity-95',
    topMetaClass: 'text-[#e0ca8e]/80',
    kickerClass: 'text-[#e0ca8e]/90',
    numeralClass: 'text-[#f8f5ec]',
    sublabelClass: 'text-[#dfd0a2]',
    titleClass: 'text-[#ffffff]',
    metaClass: 'text-[#cbd5e1]/85',
    footerSectionClass: 'bg-[#060d17]/48 border-t border-[#e0ca8e]/22',
    footerLabelClass: 'text-[#e0ca8e]/80',
    footerDateClass: 'text-[#f8f5ec]',
    clockClass: 'text-[#efe1b8] border-y border-[#e0ca8e]/28',
    descClass: 'text-[#dce3ec]/72',
    signatureClass: 'text-[#e0ca8e]/65',
    overdueAccentClass: 'text-[#f5a8a8]',
    overdueNumeralClass: 'text-[#ffe6e6]',
    canvas: {
      bgStops: ['#0c1728', '#182b47', '#08101c'],
      spotColor: 'rgba(226, 207, 152, 0.2)',
      outerBorder: 'rgba(224, 202, 142, 0.42)',
      innerBorder: 'rgba(224, 202, 142, 0.22)',
      accent: '#e0ca8e',
      textPrimary: '#f8f5ec',
      textSecondary: '#dfd0a2',
      textMuted: 'rgba(220, 227, 236, 0.72)',
      ornamentStroke: 'rgba(224, 202, 142, 0.14)',
      dividerLine: 'rgba(224, 202, 142, 0.42)',
      logoTint: '#f8f5ec',
      numeral: '#f8f5ec',
      footerOverlay: 'rgba(6, 13, 23, 0.48)',
      overdueAccent: '#f5a8a8',
      overdueNumeral: '#ffe6e6',
    },
  },
  {
    id: 'rabu-zaitun',
    dayIndex: 3,
    dayName: 'Rabu',
    themeName: 'Zaitun Klasik',
    motif: 'lattice',
    isLight: false,
    bgClass: 'bg-[linear-gradient(160deg,#2d291a_0%,#4b442c_46%,#1b180f_100%)]',
    glowClass:
      'bg-[radial-gradient(circle_at_55%_28%,rgba(235,218,162,0.28)_0%,rgba(75,68,44,0.08)_48%,rgba(27,24,15,0)_76%)]',
    outerBorderClass: 'border-[#dbc57d]/42',
    innerBorderClass: 'border-[#dbc57d]/22',
    cornerAccentClass: 'border-[#e6d395]/72',
    dividerLineClass: 'bg-[#dbc57d]/45',
    dividerDiamondClass: 'border-[#e6d395]/82',
    ornamentStrokeClass: 'text-[#e8d9a5]/14',
    logoFilterClass: 'brightness-0 invert opacity-95',
    topMetaClass: 'text-[#e4d293]/82',
    kickerClass: 'text-[#e4d293]/92',
    numeralClass: 'text-[#faf5e6]',
    sublabelClass: 'text-[#e3d298]',
    titleClass: 'text-[#ffffff]',
    metaClass: 'text-[#e4d293]/85',
    footerSectionClass: 'bg-[#1f160d]/55 border-t border-[#dbc57d]/22',
    footerLabelClass: 'text-[#e4d293]/82',
    footerDateClass: 'text-[#faf5e6]',
    clockClass: 'text-[#f3e6b8] border-y border-[#dbc57d]/28',
    descClass: 'text-[#ebe4cf]/78',
    signatureClass: 'text-[#dbc57d]/68',
    overdueAccentClass: 'text-[#f4a8a8]',
    overdueNumeralClass: 'text-[#ffe6e6]',
    canvas: {
      bgStops: ['#2d291a', '#4b442c', '#1b180f'],
      spotColor: 'rgba(235, 218, 162, 0.28)',
      outerBorder: 'rgba(219, 197, 125, 0.45)',
      innerBorder: 'rgba(219, 197, 125, 0.24)',
      accent: '#e4d293',
      textPrimary: '#faf5e6',
      textSecondary: '#e3d298',
      textMuted: 'rgba(235, 228, 207, 0.76)',
      ornamentStroke: 'rgba(232, 217, 165, 0.14)',
      dividerLine: 'rgba(219, 197, 125, 0.45)',
      logoTint: '#faf5e6',
      numeral: '#faf5e6',
      footerOverlay: 'rgba(31, 22, 13, 0.56)',
      overdueAccent: '#f4a8a8',
      overdueNumeral: '#ffe6e6',
    },
  },
  {
    id: 'kamis-cendana',
    dayIndex: 4,
    dayName: 'Kamis',
    themeName: 'Kayu Cendana',
    motif: 'medallion',
    isLight: false,
    bgClass: 'bg-[linear-gradient(160deg,#231610_0%,#3f281c_48%,#150d09_100%)]',
    glowClass:
      'bg-[radial-gradient(circle_at_50%_30%,rgba(226,196,138,0.24)_0%,rgba(63,40,28,0.06)_50%,rgba(21,13,9,0)_76%)]',
    outerBorderClass: 'border-[#e0c488]/40',
    innerBorderClass: 'border-[#e0c488]/22',
    cornerAccentClass: 'border-[#ead09c]/72',
    dividerLineClass: 'bg-[#e0c488]/45',
    dividerDiamondClass: 'border-[#ead09c]/80',
    ornamentStrokeClass: 'text-[#e6cc95]/14',
    logoFilterClass: 'brightness-0 invert opacity-95',
    topMetaClass: 'text-[#e4cb96]/82',
    kickerClass: 'text-[#e4cb96]/92',
    numeralClass: 'text-[#fbf4e7]',
    sublabelClass: 'text-[#e3c891]',
    titleClass: 'text-[#ffffff]',
    metaClass: 'text-[#e4cb96]/85',
    footerSectionClass: 'bg-[#120a07]/52 border-t border-[#e0c488]/22',
    footerLabelClass: 'text-[#e4cb96]/82',
    footerDateClass: 'text-[#fbf4e7]',
    clockClass: 'text-[#f3e1b7] border-y border-[#e0c488]/28',
    descClass: 'text-[#eaded1]/76',
    signatureClass: 'text-[#e0c488]/68',
    overdueAccentClass: 'text-[#f4a8a8]',
    overdueNumeralClass: 'text-[#ffe6e6]',
    canvas: {
      bgStops: ['#231610', '#3f281c', '#150d09'],
      spotColor: 'rgba(226, 196, 138, 0.24)',
      outerBorder: 'rgba(224, 196, 136, 0.44)',
      innerBorder: 'rgba(224, 196, 136, 0.22)',
      accent: '#e4cb96',
      textPrimary: '#fbf4e7',
      textSecondary: '#e3c891',
      textMuted: 'rgba(234, 222, 209, 0.74)',
      ornamentStroke: 'rgba(230, 204, 149, 0.14)',
      dividerLine: 'rgba(224, 196, 136, 0.44)',
      logoTint: '#fbf4e7',
      numeral: '#fbf4e7',
      footerOverlay: 'rgba(18, 10, 7, 0.52)',
      overdueAccent: '#f4a8a8',
      overdueNumeral: '#ffe6e6',
    },
  },
  {
    id: 'jumat-mutiara',
    dayIndex: 5,
    dayName: 'Jumat',
    themeName: 'Mutiara & Hijau',
    motif: 'diamond',
    isLight: true,
    bgClass: 'bg-[linear-gradient(165deg,#f4f6f0_0%,#e7ede1_52%,#d8e1d0_100%)]',
    glowClass:
      'bg-[radial-gradient(circle_at_50%_26%,rgba(255,255,255,0.88)_0%,rgba(231,237,225,0.18)_52%,rgba(190,205,180,0)_80%)]',
    outerBorderClass: 'border-[#2b523d]/34',
    innerBorderClass: 'border-[#967e3b]/24',
    cornerAccentClass: 'border-[#967e3b]/70',
    dividerLineClass: 'bg-[#967e3b]/48',
    dividerDiamondClass: 'border-[#2b523d]/65',
    ornamentStrokeClass: 'text-[#2b523d]/13',
    logoFilterClass: 'brightness-0 opacity-85',
    topMetaClass: 'text-[#315540]/85',
    kickerClass: 'text-[#876f2f]',
    numeralClass: 'text-[#152d21]',
    sublabelClass: 'text-[#2e523f]',
    titleClass: 'text-[#13261d]',
    metaClass: 'text-[#425c4d]',
    footerSectionClass: 'bg-[#d5dfd0]/46 border-t border-[#2b523d]/18',
    footerLabelClass: 'text-[#7f682b]',
    footerDateClass: 'text-[#152d21]',
    clockClass: 'text-[#214231] border-y border-[#2b523d]/24',
    descClass: 'text-[#34493c]/82',
    signatureClass: 'text-[#3c5747]/72',
    overdueAccentClass: 'text-[#9f2626]',
    overdueNumeralClass: 'text-[#8b1e1e]',
    canvas: {
      bgStops: ['#f4f6f0', '#e7ede1', '#d8e1d0'],
      spotColor: 'rgba(255, 255, 255, 0.78)',
      outerBorder: 'rgba(43, 82, 61, 0.36)',
      innerBorder: 'rgba(150, 126, 59, 0.28)',
      accent: '#876f2f',
      textPrimary: '#152d21',
      textSecondary: '#2e523f',
      textMuted: 'rgba(52, 73, 60, 0.8)',
      ornamentStroke: 'rgba(43, 82, 61, 0.14)',
      dividerLine: 'rgba(150, 126, 59, 0.45)',
      logoTint: '#152d21',
      numeral: '#152d21',
      footerOverlay: 'rgba(206, 218, 199, 0.46)',
      overdueAccent: '#9f2626',
      overdueNumeral: '#8b1e1e',
    },
  },
  {
    id: 'sabtu-obsidian',
    dayIndex: 6,
    dayName: 'Sabtu',
    themeName: 'Arang & Emas Tua',
    motif: 'octagram',
    isLight: false,
    bgClass: 'bg-[linear-gradient(160deg,#151412_0%,#26231e_48%,#0c0b0a_100%)]',
    glowClass:
      'bg-[radial-gradient(circle_at_50%_30%,rgba(218,188,108,0.22)_0%,rgba(38,35,30,0.08)_50%,rgba(12,11,10,0)_76%)]',
    outerBorderClass: 'border-[#d6b868]/42',
    innerBorderClass: 'border-[#d6b868]/22',
    cornerAccentClass: 'border-[#e3c97f]/74',
    dividerLineClass: 'bg-[#d6b868]/48',
    dividerDiamondClass: 'border-[#e3c97f]/82',
    ornamentStrokeClass: 'text-[#dfc478]/14',
    logoFilterClass: 'brightness-0 invert opacity-95',
    topMetaClass: 'text-[#dfc478]/82',
    kickerClass: 'text-[#dfc478]/92',
    numeralClass: 'text-[#faf6eb]',
    sublabelClass: 'text-[#e0c882]',
    titleClass: 'text-[#ffffff]',
    metaClass: 'text-[#d8d0bc]/82',
    footerSectionClass: 'bg-[#090807]/58 border-t border-[#d6b868]/22',
    footerLabelClass: 'text-[#dfc478]/82',
    footerDateClass: 'text-[#faf6eb]',
    clockClass: 'text-[#f0dfa8] border-y border-[#d6b868]/28',
    descClass: 'text-[#ded8c9]/72',
    signatureClass: 'text-[#d6b868]/66',
    overdueAccentClass: 'text-[#f3a8a8]',
    overdueNumeralClass: 'text-[#ffe6e6]',
    canvas: {
      bgStops: ['#151412', '#26231e', '#0c0b0a'],
      spotColor: 'rgba(218, 188, 108, 0.22)',
      outerBorder: 'rgba(214, 184, 104, 0.45)',
      innerBorder: 'rgba(214, 184, 104, 0.24)',
      accent: '#dfc478',
      textPrimary: '#faf6eb',
      textSecondary: '#e0c882',
      textMuted: 'rgba(222, 216, 201, 0.72)',
      ornamentStroke: 'rgba(223, 196, 120, 0.14)',
      dividerLine: 'rgba(214, 184, 104, 0.46)',
      logoTint: '#faf6eb',
      numeral: '#faf6eb',
      footerOverlay: 'rgba(9, 8, 7, 0.58)',
      overdueAccent: '#f3a8a8',
      overdueNumeral: '#ffe6e6',
    },
  },
];

export function getTodayThemeIndex(nowMs: number = Date.now()): number {
  return new Date(nowMs).getDay();
}

export function formatShortIndonesianDate(nowMs: number): string {
  try {
    return new Intl.DateTimeFormat('id-ID', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    }).format(new Date(nowMs));
  } catch {
    return '';
  }
}

export function formatTodayFullIndonesianDate(nowMs: number): string {
  const date = new Date(nowMs);
  const dayNames = ['Ahad', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
  const dayName = dayNames[date.getDay()] || '';
  const datePart = formatShortIndonesianDate(nowMs);
  return dayName && datePart ? `${dayName} · ${datePart}` : datePart;
}
