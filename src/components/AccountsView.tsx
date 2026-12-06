import React, { useState, useMemo } from 'react';
import {
  Users,
  User,
  UserPlus,
  Shield,
  Wrench,
  Search,
  KeyRound,
  Trash2,
  Edit,
  Eye,
  EyeOff,
  CheckCircle2,
  AlertCircle,
  X,
  Plus,
  Sparkles,
  ShieldCheck,
  UserCheck,
  Bell,
  LogOut,
  Infinity as InfinityIcon,
  FileSpreadsheet,
  Download,
  Upload,
  Copy,
  Check,
  Zap,
  Layers,
  ArrowRight,
  Database,
  RefreshCw,
  IdCard,
  Share2,
  ExternalLink,
  FileUp,
  FileText,
  CheckCheck,
  Phone,
  LayoutGrid,
  Table as TableIcon,
  Save,
  Cloud,
  Lock,
  Unlock,
} from 'lucide-react';
import ExcelJS from 'exceljs';
import { CommitteeAccount, UserSession, AccountRoleType, WhatsAppContact, Nomination } from '../types';
import { ContentHeader } from './ContentHeader';
import { subscribeUserPresence, UserPresence } from '../services/presenceService';
import {
  ACCOUNT_ROLE_OPTIONS,
  AccountRoleOption,
  getRoleOptionById,
} from '../utils/accountRoles';
import { normalizeWhatsAppNumber } from '../utils/whatsapp';
import { isAdminAccount, isAccountLoginBlocked } from '../utils/accountLock';

export const STANDALONE_APP_URL = 'https://ais-pre-2t5jjthayj7e4yawbgduqv-162480341949.asia-southeast1.run.app';

export interface ParsedExcelAccount {
  idPersonalia: string;
  name: string;
  role: string;
  roleOption: AccountRoleOption;
  accountType: AccountRoleType;
  category: 'admin' | 'petugas';
  username: string;
  phone: string;
  defaultPin: string;
  avatarBg: string;
  isExisting: boolean;
  isValid: boolean;
  errors: string[];
}

interface AccountsViewProps {
  accounts: CommitteeAccount[];
  nominations?: Nomination[];
  whatsappContacts?: WhatsAppContact[];
  onBulkSaveWhatsAppContacts?: (accounts: CommitteeAccount[]) => Promise<void>;
  onAddAccount: (newAcc: Omit<CommitteeAccount, 'id'>) => Promise<void>;
  onAddBatchAccounts?: (newAccs: Array<Omit<CommitteeAccount, 'id'>>) => Promise<void>;
  onDeleteAccount: (id: string) => Promise<void>;
  onUpdateAccount: (acc: CommitteeAccount) => Promise<void>;
  onToggleLoginLock?: (acc: CommitteeAccount, lock: boolean) => Promise<void>;
  currentUser?: UserSession | null;
  onLogout?: () => void;
  onSwitchUser?: (acc: CommitteeAccount) => void;
}

export const AccountsView: React.FC<AccountsViewProps> = ({
  accounts,
  nominations = [],
  whatsappContacts = [],
  onBulkSaveWhatsAppContacts,
  onAddAccount,
  onAddBatchAccounts,
  onDeleteAccount,
  onUpdateAccount,
  onToggleLoginLock,
  currentUser,
  onLogout,
  onSwitchUser,
}) => {
  const isPetugas = currentUser?.category === 'petugas' || (currentUser?.role ? currentUser.role.toLowerCase().includes('petugas') : false);
  const isAdmin = !isPetugas;
  const [togglingLockId, setTogglingLockId] = useState<string | null>(null);

  const [activeTab, setActiveTab] = useState<'all' | 'admin' | 'petugas' | AccountRoleType>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [presenceMap, setPresenceMap] = useState<Record<string, UserPresence>>({});
  const [copiedLink, setCopiedLink] = useState(false);

  // Real-time user presence subscription
  React.useEffect(() => {
    const unsubscribe = subscribeUserPresence((presences) => {
      const pMap: Record<string, UserPresence> = {};
      presences.forEach((p) => {
        pMap[p.id] = p;
        pMap[p.name.toLowerCase().trim()] = p;
      });
      setPresenceMap(pMap);
    });
    return () => unsubscribe();
  }, []);

  // View Mode (Kartu, Tabel, atau Wadah Nomor WA Firebase) & Inline Quick WA Editor
  const [viewMode, setViewMode] = useState<'cards' | 'table' | 'wa_vault'>('cards');
  const [inlineWaEditId, setInlineWaEditId] = useState<string | null>(null);
  const [inlineWaValue, setInlineWaValue] = useState('');
  const [savingInlineWaId, setSavingInlineWaId] = useState<string | null>(null);

  // State Wadah Nomor WA (Firebase Container)
  const [waDrafts, setWaDrafts] = useState<Record<string, string>>({});
  const [dirtyWaIds, setDirtyWaIds] = useState<Record<string, boolean>>({});
  const [waVaultFilter, setWaVaultFilter] = useState<'all' | 'petugas' | 'missing'>('all');
  const [isSavingAllWa, setIsSavingAllWa] = useState(false);

  // Modal State Single
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [editingAcc, setEditingAcc] = useState<CommitteeAccount | null>(null);

  // Form State Single (ID Personalia, Nama, Pilihan Role Resmi, Username, No. WA, Password > 6 Angka)
  const [formData, setFormData] = useState({
    idPersonalia: '',
    name: '',
    username: '',
    role: '',
    phone: '',
    accountType: 'madrasah' as AccountRoleType,
    category: 'petugas' as 'admin' | 'petugas',
    badge: 'Madrasah (Petugas)',
    defaultPin: '12345678', // Wajib > 6 angka (default 8 angka)
    avatarBg: 'bg-sky-500 text-white font-bold',
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showSinglePassword, setShowSinglePassword] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  
  // State Konfirmasi Hapus Akun (In-App Dialog, Tanpa window.confirm yang terblokir)
  const [accountToDelete, setAccountToDelete] = useState<CommitteeAccount | null>(null);
  const [isDeletingAccount, setIsDeletingAccount] = useState(false);

  const [addedAccountToast, setAddedAccountToast] = useState<{
    idPersonalia?: string;
    name: string;
    username?: string;
    role: string;
    phone?: string;
    accountType?: AccountRoleType;
    category: 'admin' | 'petugas';
    defaultPin: string;
  } | null>(null);

  // Bulk Import State (Mode Unggah File Excel & Generator Otomatis)
  const [isBulkModalOpen, setIsBulkModalOpen] = useState(false);
  const [bulkTab, setBulkTab] = useState<'excel' | 'generator'>('excel');
  const [excelFile, setExcelFile] = useState<File | null>(null);
  const [parsedExcelAccounts, setParsedExcelAccounts] = useState<ParsedExcelAccount[]>([]);
  const [isParsingExcel, setIsParsingExcel] = useState(false);
  const [excelParseError, setExcelParseError] = useState<string | null>(null);
  const [bulkDefaultRole, setBulkDefaultRole] = useState('PETUGAS PENILAIAN LAPANGAN');
  const [bulkDefaultAccountType, setBulkDefaultAccountType] = useState<AccountRoleType>('madrasah');
  const [bulkDefaultCategory, setBulkDefaultCategory] = useState<'admin' | 'petugas'>('petugas');
  const [bulkPinMode, setBulkPinMode] = useState<'same' | 'random'>('same');
  const [bulkCustomPin, setBulkCustomPin] = useState('12345678'); // Default > 6 angka
  const [genPrefix, setGenPrefix] = useState('Petugas Penilai');
  const [genCount, setGenCount] = useState(25);
  const [genStartNumber, setGenStartNumber] = useState(1);
  const [isBulkSubmitting, setIsBulkSubmitting] = useState(false);
  const [bulkProgress, setBulkProgress] = useState<{ current: number; total: number } | null>(null);
  const [isExportingExcel, setIsExportingExcel] = useState(false);

  // Safe toast dismissals with cleanup
  React.useEffect(() => {
    let timer: NodeJS.Timeout;
    if (addedAccountToast) {
      timer = setTimeout(() => setAddedAccountToast(null), 8000);
    }
    return () => {
      if (timer) clearTimeout(timer);
    };
  }, [addedAccountToast]);

  React.useEffect(() => {
    let timer: NodeJS.Timeout;
    if (successMsg) {
      timer = setTimeout(() => setSuccessMsg(null), 5000);
    }
    return () => {
      if (timer) clearTimeout(timer);
    };
  }, [successMsg]);

  // Filter accounts by category/role and search (Nama, ID Personalia, Jabatan, Nomor WA)
  const filteredAccounts = accounts.filter((acc) => {
    const resolvedType = acc.accountType || (acc.category === 'admin' ? 'panitia' : 'madrasah');
    const matchesCategory =
      activeTab === 'all' ||
      acc.category === activeTab ||
      resolvedType === activeTab;
    const q = searchQuery.toLowerCase().trim();
    const matchesSearch =
      !q ||
      acc.name.toLowerCase().includes(q) ||
      (acc.idPersonalia && acc.idPersonalia.toLowerCase().includes(q)) ||
      (acc.username && acc.username.toLowerCase().includes(q)) ||
      (acc.phone && acc.phone.toLowerCase().includes(q)) ||
      acc.role.toLowerCase().includes(q) ||
      acc.badge.toLowerCase().includes(q) ||
      acc.id.toLowerCase().includes(q);
    return matchesCategory && matchesSearch;
  });

  const adminCount = accounts.filter((a) => a.category === 'admin').length;
  const petugasCount = accounts.filter((a) => a.category === 'petugas').length;
  const onlineCount = accounts.filter(
    (a) =>
      presenceMap[a.id]?.status === 'online' ||
      presenceMap[a.name.toLowerCase().trim()]?.status === 'online'
  ).length;

  // Map dokumen koleksi Firebase `whatsapp_contacts` berdasarkan accountId
  const firebaseWaMap = useMemo(() => {
    const map: Record<string, WhatsAppContact> = {};
    whatsappContacts.forEach((contact) => {
      if (contact.accountId) map[contact.accountId] = contact;
      if (contact.id) map[contact.id] = contact;
    });
    return map;
  }, [whatsappContacts]);

  // Sinkronkan draft input Wadah WA dengan daftar akun (pertahankan input yang sedang diedit)
  React.useEffect(() => {
    setWaDrafts((prev) => {
      const next: Record<string, string> = { ...prev };
      accounts.forEach((acc) => {
        if (!dirtyWaIds[acc.id]) {
          next[acc.id] = acc.phone || firebaseWaMap[acc.id]?.phone || '';
        }
      });
      return next;
    });
  }, [accounts, firebaseWaMap, dirtyWaIds]);

  const waVaultAccounts = useMemo(() => {
    return filteredAccounts.filter((acc) => {
      if (waVaultFilter === 'petugas' && acc.category !== 'petugas') return false;
      if (waVaultFilter === 'missing') {
        const currentPhone = (waDrafts[acc.id] ?? acc.phone ?? '').trim();
        if (currentPhone.length > 0) return false;
      }
      return true;
    });
  }, [filteredAccounts, waVaultFilter, waDrafts]);

  const waStats = useMemo(() => {
    let savedInFirebase = 0;
    let missingCount = 0;
    let dirtyCount = 0;

    accounts.forEach((acc) => {
      const fbPhone = (firebaseWaMap[acc.id]?.phone || acc.phone || '').trim();
      const draftPhone = (waDrafts[acc.id] ?? acc.phone ?? '').trim();
      if (fbPhone && normalizeWhatsAppNumber(fbPhone)) {
        savedInFirebase += 1;
      } else if (!fbPhone) {
        missingCount += 1;
      }
      if (draftPhone !== (acc.phone || '').trim()) {
        dirtyCount += 1;
      }
    });

    return {
      savedInFirebase,
      missingCount,
      dirtyCount,
    };
  }, [accounts, firebaseWaMap, waDrafts]);

  // Download Format Template Excel untuk Penambahan Akun
  const handleDownloadExcelTemplate = async () => {
    try {
      const workbook = new ExcelJS.Workbook();
      workbook.creator = 'Sie Penganugerahan Milad Sidogiri';
      workbook.created = new Date();

      const sheet = workbook.addWorksheet('Template Tambah Akun', {
        views: [{ showGridLines: true }],
      });

      sheet.addRow(['TEMPLATE DATA PENAMBAHAN AKUN PANITIA & PETUGAS']);
      sheet.addRow(['SIE PENGANUGERAHAN - MILAD PONDOK PESANTREN SIDOGIRI']);
      sheet.addRow([
        'Petunjuk: Isi data akun mulai dari baris ke-5. Kolom: (ID PERSONALIA, NAMA LENGKAP, PILIHAN ROLE, USERNAME, PASSWORD, NO. WHATSAPP). Password wajib LEBIH DARI 6 ANGKA (minimal 7 atau 8 digit).'
      ]);
      sheet.addRow([]);

      sheet.getRow(1).font = { name: 'Arial', size: 13, bold: true, color: { argb: 'FF1C1917' } };
      sheet.getRow(2).font = { name: 'Arial', size: 10, bold: true, color: { argb: 'FF8A7C4C' } };
      sheet.getRow(3).font = { name: 'Arial', size: 9, italic: true, color: { argb: 'FF57534E' } };

      const headers = [
        'NO',
        'ID PERSONALIA',
        'NAMA LENGKAP',
        'PILIHAN ROLE (1 s.d 5)',
        'USERNAME',
        'PASSWORD (> 6 ANGKA)',
        'NO. WHATSAPP (WA)',
      ];

      const headerRow = sheet.addRow(headers);
      headerRow.font = { name: 'Arial', size: 10, bold: true, color: { argb: 'FFFFFFFF' } };
      headerRow.alignment = { vertical: 'middle', horizontal: 'center' };
      headerRow.eachCell((cell) => {
        cell.fill = {
          type: 'pattern',
          pattern: 'solid',
          fgColor: { argb: 'FF8A7C4C' },
        };
        cell.border = {
          top: { style: 'thin', color: { argb: 'FFDCD7CB' } },
          bottom: { style: 'medium', color: { argb: 'FF675C37' } },
          left: { style: 'thin', color: { argb: 'FFDCD7CB' } },
          right: { style: 'thin', color: { argb: 'FFDCD7CB' } },
        };
      });

      sheet.columns = [
        { key: 'no', width: 6 },
        { key: 'idPers', width: 18 },
        { key: 'nama', width: 34 },
        { key: 'role', width: 34 },
        { key: 'username', width: 22 },
        { key: 'pass', width: 24 },
        { key: 'phone', width: 22 },
      ];

      // 5 Sample Pre-filled Rows demonstrating all 5 choices
      const sampleRows = [
        [1, 'PERS-008', 'Ust. M. Khoiruddin', '1. Panitia (admin)', 'khoiruddin.admin', '12345678', '081234567890'],
        [2, 'PERS-009', 'Ust. Zainul Hasan', '2. madrasah (petugas)', 'zainul.madrasah', '12345678', '081234567891'],
        [3, 'PERS-010', 'Ust. Achmad Shodiq', '3. alumni (petugas)', 'shodiq.alumni', '12345678', '081234567892'],
        [4, 'PERS-011', 'Ust. Qomaruddin', '4. pengurus instansi (petugas)', 'qomar.instansi', '12345678', '081234567893'],
        [5, 'PERS-012', 'Ust. Baidhowi', '5. pengurus daerah (petugas)', 'baidhowi.daerah', '12345678', '081234567894'],
      ];

      sampleRows.forEach((r) => {
        const row = sheet.addRow(r);
        row.font = { name: 'Arial', size: 9 };
        row.alignment = { vertical: 'middle' };
        row.eachCell((c) => {
          c.border = {
            top: { style: 'thin', color: { argb: 'FFE7E5E4' } },
            bottom: { style: 'thin', color: { argb: 'FFE7E5E4' } },
            left: { style: 'thin', color: { argb: 'FFE7E5E4' } },
            right: { style: 'thin', color: { argb: 'FFE7E5E4' } },
          };
        });
      });

      const buffer = await workbook.xlsx.writeBuffer();
      const blob = new Blob([buffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `Template_Tambah_Akun_Penganugerahan.xlsx`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
    } catch (e) {
      console.error('Error downloading template:', e);
      alert('Gagal mengunduh template Excel.');
    }
  };

  // Parser File Excel yang Diupload Pengguna
  const handleExcelUpload = async (file: File) => {
    setExcelFile(file);
    setIsParsingExcel(true);
    setExcelParseError(null);

    try {
      const buffer = await file.arrayBuffer();
      const workbook = new ExcelJS.Workbook();
      await workbook.xlsx.load(buffer);
      const worksheet = workbook.worksheets[0];

      if (!worksheet) {
        throw new Error('File Excel tidak memiliki lembar kerja (worksheet).');
      }

      const rows: ParsedExcelAccount[] = [];

      // Find header row or default start from row 5 or 2
      let startRow = 2;
      for (let r = 1; r <= Math.min(10, worksheet.rowCount); r++) {
        const row = worksheet.getRow(r);
        const text = row.values ? row.values.toString().toLowerCase() : '';
        if (text.includes('id personalia') || text.includes('nama lengkap') || text.includes('pilihan role')) {
          startRow = r + 1;
          break;
        }
      }

      for (let r = startRow; r <= worksheet.rowCount; r++) {
        const row = worksheet.getRow(r);
        if (!row || !row.values) continue;

        const getCellStr = (colIdx: number) => {
          const val = row.getCell(colIdx).value;
          if (val === null || val === undefined) return '';
          if (typeof val === 'object' && 'text' in val) return String((val as any).text).trim();
          return String(val).trim();
        };

        let idPers = '';
        let name = '';
        let roleStr = '';
        let username = '';
        let password = '';
        let phone = '';

        const colCount = row.cellCount;
        if (colCount >= 7) {
          idPers = getCellStr(2);
          name = getCellStr(3);
          roleStr = getCellStr(4);
          username = getCellStr(5);
          password = getCellStr(6);
          phone = getCellStr(7);
        } else if (colCount === 6) {
          idPers = getCellStr(2);
          name = getCellStr(3);
          roleStr = getCellStr(4);
          username = getCellStr(5);
          password = getCellStr(6);
        } else if (colCount === 5) {
          idPers = getCellStr(1);
          name = getCellStr(2);
          roleStr = getCellStr(3);
          username = getCellStr(4);
          password = getCellStr(5);
        } else {
          idPers = getCellStr(1) || getCellStr(2);
          name = getCellStr(2) || getCellStr(3);
          roleStr = getCellStr(3) || getCellStr(4);
          username = getCellStr(4) || getCellStr(5);
          password = getCellStr(5) || getCellStr(6);
          phone = getCellStr(7);
        }

        if (!name || name.toLowerCase().includes('nama lengkap') || name.toLowerCase().includes('contoh')) {
          continue;
        }

        const roleOption = getRoleOptionById(roleStr || bulkDefaultAccountType);
        if (!idPers) {
          idPers = `PERS-${String(accounts.length + 1 + rows.length).padStart(3, '0')}`;
        }
        if (!username) {
          username = name.toLowerCase().replace(/[^a-z0-9]/g, '.');
        }
        if (!password) {
          password = '12345678';
        }

        const errors: string[] = [];
        if (password.length <= 6) {
          errors.push(`Password minimal > 6 karakter (saat ini ${password.length} digit)`);
        }

        const isExisting = accounts.some(
          (a) =>
            a.name.toUpperCase().trim() === name.toUpperCase().trim() ||
            (a.idPersonalia && a.idPersonalia.toUpperCase().trim() === idPers.toUpperCase().trim()) ||
            (a.username && a.username.toLowerCase().trim() === username.toLowerCase().trim())
        );

        if (isExisting) {
          errors.push('Akun / ID / Username sudah terdaftar di sistem');
        }

        rows.push({
          idPersonalia: idPers.toUpperCase(),
          name: name.toUpperCase(),
          role: roleOption.label.toUpperCase(),
          roleOption,
          accountType: roleOption.id,
          category: roleOption.category,
          username: username.toLowerCase().replace(/\s+/g, '.'),
          phone: phone.trim(),
          defaultPin: password,
          avatarBg:
            roleOption.id === 'panitia'
              ? 'bg-emerald-600 text-white font-bold'
              : roleOption.id === 'madrasah'
              ? 'bg-sky-500 text-white font-bold'
              : roleOption.id === 'alumni'
              ? 'bg-teal-600 text-white font-bold'
              : roleOption.id === 'pengurus_instansi'
              ? 'bg-purple-600 text-white font-bold'
              : 'bg-amber-600 text-white font-bold',
          isExisting,
          isValid: errors.length === 0,
          errors,
        });
      }

      setParsedExcelAccounts(rows);
      if (rows.length === 0) {
        setExcelParseError('Tidak ditemukan baris akun valid dalam file Excel. Mohon periksa kembali kolom atau gunakan template resmi.');
      }
    } catch (err: any) {
      console.error('Excel parse error:', err);
      setExcelParseError('Gagal membaca file Excel. Pastikan format file adalah .xlsx atau .xls.');
    } finally {
      setIsParsingExcel(false);
    }
  };

  // Generated bulk accounts (Otomatis generate ID Personalia, Nama, Jabatan, dan Password > 6 Angka)
  const generatedBulkAccounts = useMemo(() => {
    const count = Math.min(Math.max(genCount || 1, 1), 200);
    const items = [];
    const defaultRoleOpt = getRoleOptionById(bulkDefaultAccountType);

    for (let i = 0; i < count; i++) {
      const num = genStartNumber + i;
      const numStr = num < 10 ? `0${num}` : `${num}`;
      const idPersonalia = `PERS-${String(num).padStart(3, '0')}`;
      const name = `${genPrefix.trim()} ${numStr}`.toUpperCase();
      const username = `${genPrefix.trim().toLowerCase().replace(/[^a-z0-9]/g, '_')}_${numStr}`;
      const pin =
        bulkPinMode === 'random'
          ? String(Math.floor(10000000 + Math.random() * 90000000)) // 8 angka (> 6 angka)
          : (bulkCustomPin.trim().length > 6 ? bulkCustomPin.trim() : '12345678');
      const isExisting = accounts.some(
        (a) =>
          a.name.toUpperCase().trim() === name ||
          (a.idPersonalia && a.idPersonalia.toUpperCase().trim() === idPersonalia)
      );

      items.push({
        idPersonalia,
        name,
        username,
        role: bulkDefaultRole.toUpperCase(),
        accountType: bulkDefaultAccountType,
        category: defaultRoleOpt.category,
        badge: defaultRoleOpt.badge,
        defaultPin: pin,
        avatarBg:
          bulkDefaultAccountType === 'panitia'
            ? 'bg-emerald-600 text-white font-bold'
            : bulkDefaultAccountType === 'madrasah'
            ? 'bg-sky-500 text-white font-bold'
            : bulkDefaultAccountType === 'alumni'
            ? 'bg-teal-600 text-white font-bold'
            : bulkDefaultAccountType === 'pengurus_instansi'
            ? 'bg-purple-600 text-white font-bold'
            : 'bg-amber-600 text-white font-bold',
        isExisting,
      });
    }
    return items;
  }, [genPrefix, genCount, genStartNumber, bulkDefaultRole, bulkDefaultAccountType, bulkPinMode, bulkCustomPin, accounts]);

  // Handle saving bulk accounts to Firestore
  const handleSaveBulk = async () => {
    let accountsToSave: Array<Omit<CommitteeAccount, 'id'>> = [];

    if (bulkTab === 'excel') {
      const validExcel = parsedExcelAccounts.filter((a) => a.isValid && !a.isExisting);
      if (validExcel.length === 0) {
        alert('Tidak ada akun valid yang dapat disimpan dari file Excel.');
        return;
      }
      accountsToSave = validExcel.map((item) => ({
        idPersonalia: item.idPersonalia,
        name: item.name,
        username: item.username,
        role: item.role,
        phone: item.phone || '',
        accountType: item.accountType,
        category: item.category,
        badge: item.roleOption.badge,
        defaultPin: item.defaultPin,
        avatarBg: item.avatarBg,
      }));
    } else {
      const validGen = generatedBulkAccounts.filter((item) => !item.isExisting);
      if (validGen.length === 0) {
        alert('Tidak ada akun baru yang dapat digenerate (semua sudah ada di sistem).');
        return;
      }
      accountsToSave = validGen.map((item) => ({
        idPersonalia: item.idPersonalia,
        name: item.name,
        username: item.username,
        role: item.role,
        accountType: item.accountType,
        category: item.category,
        badge: item.badge,
        defaultPin: item.defaultPin,
        avatarBg: item.avatarBg,
      }));
    }

    setIsBulkSubmitting(true);
    setBulkProgress({ current: 0, total: accountsToSave.length });

    try {
      if (onAddBatchAccounts) {
        await onAddBatchAccounts(accountsToSave);
      } else {
        for (let i = 0; i < accountsToSave.length; i++) {
          await onAddAccount(accountsToSave[i]);
          setBulkProgress({ current: i + 1, total: accountsToSave.length });
        }
      }
      setSuccessMsg(`Alhamdulillah! Berhasil menambahkan ${accountsToSave.length} akun panitia baru ke database Cloud!`);
      setIsBulkModalOpen(false);
      setParsedExcelAccounts([]);
      setExcelFile(null);
    } catch (err) {
      console.error('Failed bulk add accounts:', err);
      alert('Gagal menyimpan sebagian akun. Pastikan koneksi internet stabil.');
    } finally {
      setIsBulkSubmitting(false);
      setBulkProgress(null);
    }
  };

  const handleCopyAppLink = () => {
    navigator.clipboard.writeText(STANDALONE_APP_URL);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 3000);
  };

  // Export full accounts list to Excel (.xlsx)
  const handleExportAccountsExcel = async () => {
    setIsExportingExcel(true);
    try {
      const workbook = new ExcelJS.Workbook();
      workbook.creator = 'Panitia Milad Sidogiri';
      workbook.created = new Date();

      const sheet = workbook.addWorksheet('Rekap Akun Panitia', {
        views: [{ showGridLines: true }],
      });

      sheet.columns = [
        { header: 'NO', key: 'no', width: 6 },
        { header: 'ID PERSONALIA', key: 'idPersonalia', width: 18 },
        { header: 'NAMA PANITIA / PETUGAS', key: 'name', width: 34 },
        { header: 'JABATAN RESMI', key: 'role', width: 30 },
        { header: 'NO. WHATSAPP (WA)', key: 'phone', width: 20 },
        { header: 'PILIHAN ROLE (5 PILIHAN)', key: 'roleOption', width: 28 },
        { header: 'HAK AKSES KATEGORI PENILAIAN', key: 'allowedCategories', width: 48 },
        { header: 'PASSWORD / PIN (> 6 ANGKA)', key: 'pin', width: 26 },
        { header: 'STATUS REALTIME', key: 'status', width: 18 },
        { header: 'TERAKHIR AKTIF', key: 'lastActive', width: 24 },
      ];

      // Title Row 1
      sheet.spliceRows(1, 0, []);
      sheet.spliceRows(1, 0, []);
      sheet.mergeCells('A1:J1');
      const titleCell = sheet.getCell('A1');
      titleCell.value = 'DAFTAR REKAPITULASI RESMI AKUN PANITIA & PETUGAS PENILAIAN';
      titleCell.font = { name: 'Calibri', size: 13, bold: true, color: { argb: 'FFFFFFFF' } };
      titleCell.alignment = { horizontal: 'center', vertical: 'middle' };
      titleCell.fill = {
        type: 'pattern',
        pattern: 'solid',
        fgColor: { argb: 'FF1E3A29' }, // Sidogiri Green
      };
      sheet.getRow(1).height = 28;

      // Subtitle Row 2
      sheet.mergeCells('A2:J2');
      const subCell = sheet.getCell('A2');
      subCell.value = `Milad & Ikhtibar Pondok Pesantren Sidogiri • Format: ID Personalia, Nama, Jabatan, No. WA, Role (5 Pilihan), Password (> 6 Angka) • Total Akun: ${accounts.length}`;
      subCell.font = { name: 'Calibri', size: 10, italic: true, color: { argb: 'FFFFFFFF' } };
      subCell.alignment = { horizontal: 'center', vertical: 'middle' };
      subCell.fill = {
        type: 'pattern',
        pattern: 'solid',
        fgColor: { argb: 'FF2D5A3F' },
      };
      sheet.getRow(2).height = 20;

      // Header Row 3
      const headerRow = sheet.getRow(3);
      headerRow.height = 24;
      headerRow.eachCell((cell) => {
        cell.font = { name: 'Calibri', size: 10, bold: true, color: { argb: 'FFFFFFFF' } };
        cell.alignment = { horizontal: 'center', vertical: 'middle' };
        cell.fill = {
          type: 'pattern',
          pattern: 'solid',
          fgColor: { argb: 'FF8A7C4C' }, // Sidogiri Gold / Olive
        };
        cell.border = {
          top: { style: 'thin', color: { argb: 'FF473C24' } },
          bottom: { style: 'medium', color: { argb: 'FF473C24' } },
          left: { style: 'thin', color: { argb: 'FF473C24' } },
          right: { style: 'thin', color: { argb: 'FF473C24' } },
        };
      });

      // Data Rows
      accounts.forEach((acc, index) => {
        const presence = presenceMap[acc.id] || presenceMap[acc.name.toLowerCase().trim()];
        const isOnline = presence?.status === 'online';
        const lastActive = presence?.lastSeen ? new Date(presence.lastSeen).toLocaleString('id-ID') : '-';
        const roleOpt = getRoleOptionById(acc.accountType || (acc.category === 'admin' ? 'panitia' : 'madrasah'));

        const row = sheet.addRow({
          no: index + 1,
          idPersonalia: acc.idPersonalia || `PERS-${String(index + 1).padStart(3, '0')}`,
          name: acc.name,
          role: acc.role,
          phone: acc.phone || '-',
          roleOption: roleOpt.label,
          allowedCategories: roleOpt.categoryNames.join(', '),
          pin: acc.defaultPin || '12345678',
          status: isOnline ? '🟢 ONLINE' : '⚪ OFFLINE',
          lastActive,
        });

        row.height = 20;
        const isEven = index % 2 === 0;
        row.eachCell((cell, colNumber) => {
          cell.font = { name: 'Calibri', size: 10 };
          cell.alignment = {
            vertical: 'middle',
            horizontal:
              colNumber === 1 || colNumber === 2 || colNumber === 5 || colNumber === 7 || colNumber === 8
                ? 'center'
                : 'left',
          };
          cell.fill = {
            type: 'pattern',
            pattern: 'solid',
            fgColor: { argb: isEven ? 'FFFFFFFF' : 'FFF9F9F8' },
          };
          cell.border = {
            top: { style: 'thin', color: { argb: 'FFE2E8F0' } },
            bottom: { style: 'thin', color: { argb: 'FFE2E8F0' } },
            left: { style: 'thin', color: { argb: 'FFE2E8F0' } },
            right: { style: 'thin', color: { argb: 'FFE2E8F0' } },
          };
        });
      });

      const buffer = await workbook.xlsx.writeBuffer();
      const blob = new Blob([buffer], {
        type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `Rekap_Akun_Panitia_Milad_Sidogiri_${new Date().toISOString().slice(0, 10)}.xlsx`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
    } catch (err) {
      console.error('Failed to export accounts:', err);
      alert('Gagal membuat file rekap Excel akun.');
    } finally {
      setIsExportingExcel(false);
    }
  };

  const handleSaveInlineWa = async (acc: CommitteeAccount) => {
    const cleaned = inlineWaValue.trim();
    setSavingInlineWaId(acc.id);
    try {
      await onUpdateAccount({ ...acc, phone: cleaned });
      setInlineWaEditId(null);
      setSuccessMsg(`Nomor WA untuk akun ${acc.name} berhasil disimpan ke Firebase!`);
    } catch (err) {
      console.error('Failed to update WA number:', err);
      setErrorMsg('Gagal menyimpan Nomor WA. Silakan coba lagi.');
    } finally {
      setSavingInlineWaId(null);
    }
  };

  const handleWaDraftChange = (accountId: string, value: string) => {
    setWaDrafts((prev) => ({ ...prev, [accountId]: value }));
    setDirtyWaIds((prev) => ({ ...prev, [accountId]: true }));
  };

  const handleSaveSingleWaFromVault = async (acc: CommitteeAccount) => {
    const draftPhone = (waDrafts[acc.id] ?? acc.phone ?? '').trim();
    setSavingInlineWaId(acc.id);
    try {
      await onUpdateAccount({ ...acc, phone: draftPhone });
      setDirtyWaIds((prev) => {
        const next = { ...prev };
        delete next[acc.id];
        return next;
      });
      setSuccessMsg(`Nomor WA ${acc.name} berhasil disimpan ke wadah Firebase!`);
    } catch (err) {
      console.error('Failed saving single WA to Firebase:', err);
      setErrorMsg(`Gagal menyimpan Nomor WA ${acc.name} ke Firebase.`);
    } finally {
      setSavingInlineWaId(null);
    }
  };

  const handleSaveAllWaToFirebase = async () => {
    setIsSavingAllWa(true);
    setErrorMsg(null);
    try {
      const updatedAccounts = accounts.map((acc) => ({
        ...acc,
        phone: (waDrafts[acc.id] ?? acc.phone ?? '').trim(),
      }));

      if (onBulkSaveWhatsAppContacts) {
        await onBulkSaveWhatsAppContacts(updatedAccounts);
      } else {
        for (const updated of updatedAccounts) {
          await onUpdateAccount(updated);
        }
      }

      setDirtyWaIds({});
      const filledTotal = updatedAccounts.filter((a) => (a.phone || '').trim().length > 0).length;
      setSuccessMsg(
        `Berhasil menyimpan ${filledTotal} Nomor WA ke wadah Firebase Firestore (koleksi whatsapp_contacts & committee_accounts)!`
      );
    } catch (err) {
      console.error('Failed bulk saving WA contacts to Firebase:', err);
      setErrorMsg('Gagal menyimpan daftar Nomor WA ke Firebase. Periksa koneksi internet Anda.');
    } finally {
      setIsSavingAllWa(false);
    }
  };

  const handleToggleLock = async (acc: CommitteeAccount, lock: boolean) => {
    if (!onToggleLoginLock || isAdminAccount(acc)) return;
    setTogglingLockId(acc.id);
    setErrorMsg(null);
    try {
      await onToggleLoginLock(acc, lock);
      setSuccessMsg(
        lock
          ? `Izin login akun ${acc.name} berhasil dikunci kembali.`
          : `Alhamdulillah, izin login akun ${acc.name} berhasil dibuka kembali! Petugas dapat masuk untuk mengubah data.`
      );
    } catch (err) {
      console.error('Failed toggling login lock:', err);
      setErrorMsg(`Gagal memperbarui izin login untuk akun ${acc.name}.`);
    } finally {
      setTogglingLockId(null);
    }
  };

  const handleOpenAddModal = () => {
    setEditingAcc(null);
    const defaultOpt = ACCOUNT_ROLE_OPTIONS[1]; // 2. Madrasah (petugas)
    setFormData({
      idPersonalia: `PERS-${String(accounts.length + 1).padStart(3, '0')}`,
      name: '',
      username: '',
      role: 'PETUGAS MADRASAH & PENILAIAN',
      phone: '',
      accountType: 'madrasah',
      category: 'petugas',
      badge: defaultOpt.badge,
      defaultPin: '12345678', // Default 8 angka (> 6 angka)
      avatarBg: 'bg-sky-500 text-white font-bold',
    });
    setErrorMsg(null);
    setShowSinglePassword(false);
    setIsAddModalOpen(true);
  };

  const handleOpenEditModal = (acc: CommitteeAccount) => {
    setEditingAcc(acc);
    const resolved = getRoleOptionById(acc.accountType || (acc.category === 'admin' ? 'panitia' : 'madrasah'));
    setFormData({
      idPersonalia: acc.idPersonalia || acc.id,
      name: acc.name,
      username: acc.username || '',
      role: acc.role,
      phone: acc.phone || '',
      accountType: resolved.id,
      category: acc.category,
      badge: acc.badge || resolved.badge,
      defaultPin: acc.defaultPin || '12345678',
      avatarBg: acc.avatarBg || (acc.category === 'admin' ? 'bg-[#00a65a] text-white font-bold' : 'bg-sky-500 text-white font-bold'),
    });
    setErrorMsg(null);
    setShowSinglePassword(false);
    setIsAddModalOpen(true);
  };

  // Helper pengaturan huruf kapital, kecil, atau title case (Sesuai Permintaan User)
  const toTitleCase = (str: string) =>
    str.replace(/\w\S*/g, (txt) => txt.charAt(0).toUpperCase() + txt.substring(1).toLowerCase());

  const handleSetFieldCase = (
    field: 'name' | 'role' | 'username' | 'idPersonalia',
    casing: 'upper' | 'lower' | 'title'
  ) => {
    setFormData((prev) => {
      const val = prev[field];
      let formatted = val;
      if (casing === 'upper') formatted = val.toUpperCase();
      else if (casing === 'lower') formatted = val.toLowerCase();
      else if (casing === 'title') formatted = toTitleCase(val);
      return { ...prev, [field]: formatted };
    });
  };

  const handleSetAllCase = (casing: 'upper' | 'lower' | 'title') => {
    setFormData((prev) => ({
      ...prev,
      name: casing === 'upper' ? prev.name.toUpperCase() : casing === 'lower' ? prev.name.toLowerCase() : toTitleCase(prev.name),
      role: casing === 'upper' ? prev.role.toUpperCase() : casing === 'lower' ? prev.role.toLowerCase() : toTitleCase(prev.role),
      username: casing === 'upper' ? prev.username.toUpperCase() : casing === 'lower' ? prev.username.toLowerCase() : prev.username,
      idPersonalia: casing === 'upper' ? prev.idPersonalia.toUpperCase() : casing === 'lower' ? prev.idPersonalia.toLowerCase() : prev.idPersonalia,
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    // Menghormati huruf kapital atau kecil yang dimasukkan/diatur oleh user
    const trimmedName = formData.name.trim();
    const trimmedRole = formData.role.trim();
    const trimmedPin = formData.defaultPin.trim();
    const trimmedIdPersonalia = (
      formData.idPersonalia.trim() ||
      editingAcc?.idPersonalia ||
      `PERS-${String(accounts.length + 1).padStart(3, '0')}`
    );
    const trimmedUsername = (
      formData.username.trim() ||
      editingAcc?.username ||
      trimmedName.toLowerCase().replace(/[^a-zA-Z0-9]/g, '.')
    );

    if (!trimmedName) {
      setErrorMsg('Nama lengkap panitia / petugas wajib diisi.');
      return;
    }
    if (!trimmedRole) {
      setErrorMsg('Jabatan resmi panitia / petugas wajib diisi.');
      return;
    }
    if (!trimmedPin) {
      setErrorMsg('Password / PIN akun wajib diisi.');
      return;
    }

    // SYARAT MUTLAK: PASSWORD LEBIH DARI 6 ANGKA
    if (trimmedPin.length <= 6) {
      setErrorMsg(
        `Password / PIN akun WAJIB LEBIH DARI 6 ANGKA (minimal 7 atau 8 angka)! Saat ini baru ${trimmedPin.length} karakter.`
      );
      return;
    }

    const resolvedRole = getRoleOptionById(formData.accountType);

    setIsSubmitting(true);
    setErrorMsg(null);

    const trimmedPhone = formData.phone.trim();

    try {
      if (editingAcc) {
        const updatedAccData: CommitteeAccount = {
          ...editingAcc,
          idPersonalia: trimmedIdPersonalia,
          name: trimmedName,
          username: trimmedUsername,
          role: trimmedRole,
          phone: trimmedPhone,
          accountType: resolvedRole.id,
          category: resolvedRole.category,
          badge: resolvedRole.badge,
          defaultPin: trimmedPin,
          avatarBg: formData.avatarBg,
        };
        await onUpdateAccount(updatedAccData);

        // Ensure activeTab doesn't filter out the updated account category
        if (activeTab !== 'all' && activeTab !== resolvedRole.category && activeTab !== resolvedRole.id) {
          setActiveTab('all');
        }
        setSearchQuery('');
        setSuccessMsg(`Berhasil memperbarui data akun ${trimmedName} (${trimmedIdPersonalia}) - Role: ${resolvedRole.name}!`);
      } else {
        const newAccData = {
          idPersonalia: trimmedIdPersonalia,
          name: trimmedName,
          username: trimmedUsername,
          role: trimmedRole,
          phone: trimmedPhone,
          accountType: resolvedRole.id,
          category: resolvedRole.category,
          badge: resolvedRole.badge,
          defaultPin: trimmedPin,
          avatarBg: formData.avatarBg,
        };
        await onAddAccount(newAccData);

        // Ensure activeTab doesn't filter out the new account category
        if (activeTab !== 'all' && activeTab !== resolvedRole.category && activeTab !== resolvedRole.id) {
          setActiveTab('all');
        }
        setSearchQuery('');
        setSuccessMsg(`Berhasil menambahkan akun ${newAccData.name} (${trimmedIdPersonalia}) - ${resolvedRole.name}!`);
        setAddedAccountToast({
          idPersonalia: trimmedIdPersonalia,
          name: newAccData.name,
          username: trimmedUsername,
          role: newAccData.role,
          phone: newAccData.phone,
          accountType: resolvedRole.id,
          category: newAccData.category,
          defaultPin: newAccData.defaultPin,
        });
      }

      setIsAddModalOpen(false);
    } catch (err) {
      console.error(err);
      setErrorMsg('Gagal menyimpan data akun. Pastikan koneksi internet terhubung.');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Handler Hapus Akun In-App (Aktif & Berfungsi Penuh Tanpa window.confirm)
  const handleConfirmDelete = async () => {
    if (!accountToDelete) return;
    setIsDeletingAccount(true);
    try {
      await onDeleteAccount(accountToDelete.id);
      setSuccessMsg(`Akun "${accountToDelete.name}" (${accountToDelete.idPersonalia || accountToDelete.id}) berhasil dihapus.`);
      setAccountToDelete(null);
    } catch (err) {
      console.error('Gagal menghapus akun:', err);
      setErrorMsg('Gagal menghapus akun. Silakan coba beberapa saat lagi.');
    } finally {
      setIsDeletingAccount(false);
    }
  };

  return (
    <div className="space-y-4 pb-12">
      {/* Content Header & Breadcrumbs */}
      <ContentHeader
        title="Manajemen Akun Operator & Petugas"
        subtitle="Pengaturan Hak Akses User, Role Panitia, PIN Login, dan Status Akses"
        activeTab="akun"
      />

      {/* Top Banner Header Box */}
      <div className="bg-white border border-[rgba(36,33,28,0.12)] rounded-2xl p-4 sm:p-5 shadow-xs">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex items-center space-x-2 text-[#8a7c4c]">
            <ShieldCheck className="w-5 h-5 text-[#8a7c4c]" />
            <h1 className="text-base font-extrabold text-[#24211c]">
              Kelola Akun Operator & Penilai
            </h1>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              onClick={handleOpenAddModal}
              className="px-3.5 py-2 bg-[#8a7c4c] hover:bg-[#675c37] text-white font-bold rounded-xl shadow-xs transition flex items-center justify-center space-x-1.5 text-xs cursor-pointer shrink-0"
              title="Tambah 1 akun baru"
            >
              <UserPlus className="w-4 h-4" />
              <span>+ Tambah Akun</span>
            </button>

            <button
              onClick={() => {
                setIsBulkModalOpen(true);
                setBulkTab('excel');
                setExcelFile(null);
                setParsedExcelAccounts([]);
                setExcelParseError(null);
              }}
              className="px-3.5 py-2 bg-[#1e3a29] hover:bg-[#2d5a3f] text-white font-bold rounded-xl shadow-xs transition flex items-center justify-center space-x-1.5 text-xs cursor-pointer shrink-0"
              title="Unggah berkas Excel (.xlsx) data akun"
            >
              <FileSpreadsheet className="w-4 h-4 text-emerald-300" />
              <span>📥 Unggah via Excel (.xlsx)</span>
            </button>

            <button
              type="button"
              onClick={() => setViewMode(viewMode === 'wa_vault' ? 'cards' : 'wa_vault')}
              className={`px-3.5 py-2 font-bold rounded-xl shadow-xs transition flex items-center justify-center space-x-1.5 text-xs cursor-pointer shrink-0 ${
                viewMode === 'wa_vault'
                  ? 'bg-emerald-700 text-white ring-2 ring-emerald-300'
                  : 'bg-emerald-50 hover:bg-emerald-100 text-emerald-900 border border-emerald-300'
              }`}
              title="Buka Wadah Penyimpanan Nomor WhatsApp di Firebase"
            >
              <Phone className={`w-4 h-4 ${viewMode === 'wa_vault' ? 'text-emerald-200' : 'text-emerald-600'}`} />
              <span>Wadah No. WA (Firebase)</span>
            </button>

            <button
              onClick={handleExportAccountsExcel}
              disabled={isExportingExcel}
              className="px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold rounded-xl border border-slate-300 transition flex items-center justify-center space-x-1.5 text-xs cursor-pointer shrink-0 disabled:opacity-50"
              title="Unduh seluruh akun dan PIN ke file Excel"
            >
              <FileSpreadsheet className="w-4 h-4 text-emerald-600" />
              <span>{isExportingExcel ? 'Mengekspor...' : 'Unduh Rekap (.xlsx)'}</span>
            </button>

            {onLogout && (
              <button
                onClick={onLogout}
                className="px-3 py-2 bg-[#24211c] hover:bg-[#38342c] text-white font-bold rounded-xl shadow-xs transition flex items-center justify-center space-x-1.5 text-xs cursor-pointer shrink-0"
              >
                <LogOut className="w-4 h-4 text-[#c3b68b]" />
                <span>Keluar</span>
              </button>
            )}
          </div>
        </div>

        {/* Real-time Statistics Bar */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 pt-3 border-t border-[rgba(36,33,28,0.08)]">
          <div className="bg-[#fcfbf9] border border-[rgba(36,33,28,0.08)] rounded-xl p-2.5 flex items-center justify-between">
            <span className="text-[11px] font-bold text-[#7c7b77] uppercase">Total Akun Terdaftar:</span>
            <span className="text-sm font-black text-[#24211c] font-mono">{accounts.length} Akun</span>
          </div>
          <div className="bg-[#fcfbf9] border border-[rgba(36,33,28,0.08)] rounded-xl p-2.5 flex items-center justify-between">
            <span className="text-[11px] font-bold text-[#7c7b77] uppercase">Admin / Panitia Inti:</span>
            <span className="text-sm font-black text-emerald-700 font-mono">{adminCount} Akun</span>
          </div>
          <div className="bg-[#fcfbf9] border border-[rgba(36,33,28,0.08)] rounded-xl p-2.5 flex items-center justify-between">
            <span className="text-[11px] font-bold text-[#7c7b77] uppercase">Petugas Penilai:</span>
            <span className="text-sm font-black text-sky-700 font-mono">{petugasCount} Akun</span>
          </div>
          <div className="bg-[#fcfbf9] border border-[rgba(36,33,28,0.08)] rounded-xl p-2.5 flex items-center justify-between">
            <span className="text-[11px] font-bold text-[#7c7b77] uppercase">Sedang Online:</span>
            <span className="text-sm font-black text-emerald-600 flex items-center font-mono">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse mr-1.5"></span>
              {onlineCount} Aktif
            </span>
          </div>
        </div>
      </div>

      {/* Standalone Direct App Link Banner for Distribution (Permintaan Pengguna #3) */}
      <div className="bg-[#faf8f4] border border-[#dcd7cb] rounded-3xl p-4 sm:p-5 shadow-2xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center space-x-2">
            <span className="p-1.5 rounded-lg bg-[#8a7c4c]/10 text-[#8a7c4c]">
              <Share2 className="w-4 h-4" />
            </span>
            <h3 className="text-xs font-black uppercase tracking-wider text-[#24211c]">
              Tautan Aplikasi Untuk Dibagikan ke Panitia &amp; Madrasah
            </h3>
            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
              Langsung ke Aplikasi &amp; Wajib Login
            </span>
          </div>
          <p className="text-[11px] text-[#7c7b77] leading-relaxed">
            Tautan publik ini dapat langsung dibuka di browser tanpa melalui AI Studio. Pengguna yang membuka tautan ini langsung diarahkan ke form Login untuk memasukkan Username / ID Personalia dan Password masing-masing.
          </p>
          <div className="font-mono text-xs text-[#675c37] font-bold bg-white px-3 py-1.5 rounded-xl border border-[#dcd7cb] break-all inline-block select-all">
            https://ais-pre-2t5jjthayj7e4yawbgduqv-162480341949.asia-southeast1.run.app
          </div>
        </div>
        <button
          type="button"
          onClick={() => {
            const url = 'https://ais-pre-2t5jjthayj7e4yawbgduqv-162480341949.asia-southeast1.run.app';
            navigator.clipboard.writeText(url);
            setCopiedLink(true);
            setTimeout(() => setCopiedLink(false), 3000);
          }}
          className={`shrink-0 flex items-center justify-center space-x-2 px-5 py-2.5 rounded-xl font-extrabold text-xs transition cursor-pointer shadow-xs ${
            copiedLink
              ? 'bg-emerald-700 text-white'
              : 'bg-[#8a7c4c] hover:bg-[#675c37] text-white'
          }`}
        >
          {copiedLink ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
          <span>{copiedLink ? 'Tautan Berhasil Disalin!' : 'Salin Tautan Aplikasi'}</span>
        </button>
      </div>

      {/* Floating Toast Popup Notification for Newly Added Account */}
      {addedAccountToast && (
        <div className="fixed top-4 left-4 right-4 sm:left-auto sm:right-5 sm:w-80 z-50 bg-slate-900 border-2 border-emerald-500 text-white p-4 rounded-3xl shadow-2xl flex flex-col space-y-3">
          <div className="flex items-center justify-between border-b border-slate-800 pb-2.5">
            <div className="flex items-center space-x-2 text-emerald-400">
              <div className="w-7 h-7 rounded-xl bg-emerald-500/20 flex items-center justify-center">
                <Bell className="w-4 h-4 text-emerald-400 shrink-0" />
              </div>
              <div>
                <span className="font-black text-xs uppercase tracking-wider block leading-tight text-emerald-400">Notifikasi Akun Baru</span>
                <span className="text-[10px] text-slate-400 font-medium">Penambahan Akun Telah Selesai</span>
              </div>
            </div>
            <button
              onClick={() => setAddedAccountToast(null)}
              className="p-1 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="bg-slate-950/80 p-3 rounded-2xl border border-slate-800 space-y-2 text-xs">
            <div className="flex items-center justify-between">
              <span className="text-[10px] uppercase font-bold text-slate-400">Nama Akun:</span>
              <span className="font-black text-emerald-400">{addedAccountToast.name}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-[10px] uppercase font-bold text-slate-400">Peran / Jabatan:</span>
              <span className="font-semibold text-slate-200 truncate max-w-[170px]">{addedAccountToast.role}</span>
            </div>
            <div className="flex items-center justify-between pt-1 border-t border-slate-800/80">
              <span className="text-[10px] uppercase font-bold text-slate-400">Tingkat Akses:</span>
              <span className={`px-2 py-0.5 rounded-md text-[10px] font-black uppercase ${
                addedAccountToast.category === 'admin' ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40' : 'bg-sky-500/20 text-sky-300 border border-sky-500/40'
              }`}>
                {addedAccountToast.category}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-[10px] uppercase font-bold text-slate-400">Password / PIN:</span>
              <span className="font-mono font-bold text-emerald-300 bg-emerald-950 px-2 py-0.5 rounded border border-emerald-800">
                {addedAccountToast.defaultPin}
              </span>
            </div>
            {addedAccountToast.phone && (
              <div className="flex items-center justify-between">
                <span className="text-[10px] uppercase font-bold text-slate-400">No. WhatsApp:</span>
                <span className="font-mono font-bold text-emerald-300">
                  {addedAccountToast.phone}
                </span>
              </div>
            )}
            <div className="text-[10px] text-emerald-400 font-bold bg-emerald-950/50 p-1.5 rounded border border-emerald-800/60 text-center flex items-center justify-center space-x-1">
              <CheckCircle2 className="w-3 h-3 text-emerald-400" />
              <span>Otomatis tersinkron & aktif untuk login!</span>
            </div>
          </div>

          <div className="space-y-2">
            {onSwitchUser && (
              <button
                onClick={() => {
                  const targetAcc = accounts.find((a) => a.name.toUpperCase().trim() === addedAccountToast.name.toUpperCase().trim()) || {
                    id: `acc-${Date.now()}`,
                    name: addedAccountToast.name,
                    role: addedAccountToast.role,
                    category: addedAccountToast.category,
                    badge: addedAccountToast.category === 'admin' ? 'Admin / Panitia' : 'Petugas Lapangan',
                    defaultPin: addedAccountToast.defaultPin,
                  };
                  onSwitchUser(targetAcc);
                  setAddedAccountToast(null);
                }}
                className="w-full py-2 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black rounded-xl text-xs transition cursor-pointer flex items-center justify-center space-x-1.5 shadow-md"
              >
                <Sparkles className="w-3.5 h-3.5 text-slate-950" />
                <span>⚡ Beralih & Masuk Akun Baru Ini</span>
              </button>
            )}

            <button
              onClick={() => {
                navigator.clipboard.writeText(`Nama: ${addedAccountToast.name}\nPIN: ${addedAccountToast.defaultPin}\nKategori: ${addedAccountToast.category.toUpperCase()}`);
                alert('Info Login akun baru berhasil disalin!');
              }}
              className="w-full py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold rounded-xl text-[11px] transition cursor-pointer flex items-center justify-center space-x-1"
            >
              <span>📋 Salin Info Login (PIN & Nama)</span>
            </button>

            <button
              onClick={() => setAddedAccountToast(null)}
              className="w-full py-1 text-slate-400 hover:text-white font-medium text-[11px] transition cursor-pointer"
            >
              Tutup
            </button>
          </div>
        </div>
      )}

      {/* Success Banner */}
      {successMsg && (
        <div className="bg-emerald-500/10 border border-emerald-500/30 text-emerald-800 p-4 rounded-2xl text-xs sm:text-sm flex items-center justify-between space-x-3 shadow-sm animate-fade-in">
          <div className="flex items-center space-x-3">
            <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
            <span className="font-extrabold">{successMsg}</span>
          </div>
          <span className="text-[10px] font-bold bg-emerald-500 text-white px-2.5 py-1 rounded-full uppercase tracking-wider shrink-0">
            Selesai Ditambahkan
          </span>
        </div>
      )}

      {/* Stats Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm flex items-center space-x-4">
          <div className="w-12 h-12 rounded-2xl bg-slate-100 border border-slate-200 flex items-center justify-center text-slate-700 shrink-0">
            <Users className="w-6 h-6 text-slate-700" />
          </div>
          <div>
            <p className="text-xs font-extrabold text-slate-500 uppercase tracking-wider">Total Akun Terdaftar</p>
            <p className="text-2xl font-black text-slate-900 mt-0.5">{accounts.length} <span className="text-xs text-slate-500 font-medium">Panitia</span></p>
          </div>
        </div>

        <div className="bg-emerald-50/80 p-5 rounded-2xl border border-emerald-200/80 shadow-sm flex items-center space-x-4">
          <div className="w-12 h-12 rounded-2xl bg-[#00a65a] text-white font-black flex items-center justify-center shrink-0 shadow-sm">
            <Shield className="w-6 h-6 text-white" />
          </div>
          <div>
            <p className="text-xs font-extrabold text-emerald-800 uppercase tracking-wider">Tingkat ADMIN</p>
            <p className="text-2xl font-black text-emerald-950 mt-0.5">{adminCount} <span className="text-xs text-emerald-800 font-semibold">Pimpinan / Inti</span></p>
          </div>
        </div>

        <div className="bg-sky-50/80 p-5 rounded-2xl border border-sky-200/80 shadow-sm flex items-center space-x-4">
          <div className="w-12 h-12 rounded-2xl bg-sky-500 text-white font-black flex items-center justify-center shrink-0 shadow-sm">
            <Wrench className="w-6 h-6 text-white" />
          </div>
          <div>
            <p className="text-xs font-extrabold text-sky-800 uppercase tracking-wider">Tingkat PETUGAS</p>
            <p className="text-2xl font-black text-sky-950 mt-0.5">{petugasCount} <span className="text-xs text-sky-800 font-semibold">Petugas Lapangan</span></p>
          </div>
        </div>
      </div>

      {/* Filter & Search Toolbar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-sm flex flex-col lg:flex-row items-center justify-between gap-4">
        {/* Filter Category Tabs (Mendukung Semua 5 Pilihan Akun) */}
        <div className="flex flex-wrap items-center gap-1.5 p-1 bg-slate-100 rounded-xl border border-slate-200 w-full lg:w-auto">
          <button
            onClick={() => setActiveTab('all')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer flex-1 sm:flex-none ${
              activeTab === 'all'
                ? 'bg-white text-slate-900 shadow-sm border border-slate-200/80'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Semua ({accounts.length})
          </button>
          {ACCOUNT_ROLE_OPTIONS.map((opt) => {
            const count = accounts.filter(
              (a) => (a.accountType || (a.category === 'admin' ? 'panitia' : 'madrasah')) === opt.id
            ).length;
            const isTabActive = activeTab === opt.id;
            return (
              <button
                key={opt.id}
                onClick={() => setActiveTab(opt.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer flex items-center space-x-1.5 ${
                  isTabActive
                    ? opt.category === 'admin'
                      ? 'bg-emerald-600 text-white font-black shadow-sm'
                      : 'bg-[#8a7c4c] text-white font-black shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <span>{opt.label.split(' ')[1] || opt.name}</span>
                <span className={`text-[10px] px-1.5 py-0.2 rounded-full font-mono ${
                  isTabActive ? 'bg-white/20 text-white' : 'bg-slate-200 text-slate-600'
                }`}>
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Search Input & View Mode Toggle */}
        <div className="flex items-center gap-2 w-full lg:w-auto">
          <div className="relative flex-1 lg:w-64">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
            <input
              type="text"
              placeholder="Cari ID, nama, jabatan, atau No. WA..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>

          <div className="flex items-center p-1 bg-slate-100 rounded-xl border border-slate-200 shrink-0">
            <button
              type="button"
              onClick={() => setViewMode('cards')}
              className={`px-2.5 py-1.5 rounded-lg text-[11px] font-bold flex items-center space-x-1 transition cursor-pointer ${
                viewMode === 'cards' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
              }`}
              title="Tampilan Kartu"
            >
              <LayoutGrid className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Kartu</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode('table')}
              className={`px-2.5 py-1.5 rounded-lg text-[11px] font-bold flex items-center space-x-1 transition cursor-pointer ${
                viewMode === 'table' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
              }`}
              title="Tampilan Tabel (Kolom No. WA)"
            >
              <TableIcon className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Tabel</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode('wa_vault')}
              className={`px-2.5 py-1.5 rounded-lg text-[11px] font-bold flex items-center space-x-1 transition cursor-pointer ${
                viewMode === 'wa_vault'
                  ? 'bg-emerald-600 text-white shadow-xs'
                  : 'text-emerald-800 hover:bg-emerald-50'
              }`}
              title="Wadah Nomor WhatsApp Petugas (Firebase Firestore)"
            >
              <Phone className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Wadah WA</span>
            </button>
          </div>
        </div>
      </div>

      {/* Wadah Khusus Nomor WhatsApp Petugas & Panitia (Tersimpan di Firebase Firestore) */}
      {viewMode === 'wa_vault' && (
        <div className="bg-white rounded-3xl border border-emerald-200/90 shadow-sm overflow-hidden">
          <div className="bg-[#faf8f4] border-b border-[#dcd7cb] p-4 sm:p-5 space-y-4">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <div className="flex items-start space-x-3">
                <div className="w-11 h-11 rounded-2xl bg-emerald-600 text-white flex items-center justify-center shrink-0 shadow-xs">
                  <Cloud className="w-5 h-5" />
                </div>
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="text-base font-black text-[#24211c]">
                      Wadah Penyimpanan Nomor WhatsApp (Firebase)
                    </h2>
                    <span className="text-[10px] font-extrabold px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-300">
                      Realtime Firestore Sync
                    </span>
                  </div>
                  <p className="text-xs text-[#7c7b77] mt-0.5 leading-relaxed">
                    Kelola dan simpan seluruh nomor WhatsApp petugas &amp; panitia secara terpusat ke database Firebase. Nomor yang tersimpan di wadah ini otomatis terhubung ke tombol <strong>Ingatkan WA</strong> di menu Laporan Pengisian.
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={handleSaveAllWaToFirebase}
                disabled={isSavingAllWa}
                className="shrink-0 px-4 py-2.5 bg-emerald-700 hover:bg-emerald-800 text-white font-black rounded-2xl shadow-sm transition flex items-center justify-center space-x-2 text-xs cursor-pointer disabled:opacity-50"
              >
                {isSavingAllWa ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" />
                    <span>Menyimpan ke Firebase...</span>
                  </>
                ) : (
                  <>
                    <Save className="w-4 h-4" />
                    <span>
                      Simpan Semua ke Firebase
                      {waStats.dirtyCount > 0 ? ` (${waStats.dirtyCount} Perubahan)` : ''}
                    </span>
                  </>
                )}
              </button>
            </div>

            {/* Ringkasan Status Wadah Firebase & Filter */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pt-1">
              <div className="flex flex-wrap items-center gap-2 text-[11px]">
                <span className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-xl bg-white border border-slate-200 font-bold text-slate-700">
                  <Database className="w-3.5 h-3.5 text-emerald-600" />
                  <span>Tersimpan di Firebase:</span>
                  <strong className="font-mono text-emerald-700">
                    {waStats.savedInFirebase} / {accounts.length} Akun
                  </strong>
                </span>
                <span className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-xl bg-amber-50 border border-amber-200 font-bold text-amber-800">
                  <AlertCircle className="w-3.5 h-3.5 text-amber-600" />
                  <span>Belum Ada No. WA:</span>
                  <strong className="font-mono">{waStats.missingCount} Akun</strong>
                </span>
              </div>

              <div className="flex items-center p-1 bg-white rounded-xl border border-slate-200 self-start md:self-auto">
                <button
                  type="button"
                  onClick={() => setWaVaultFilter('all')}
                  className={`px-3 py-1 rounded-lg text-[11px] font-bold transition cursor-pointer ${
                    waVaultFilter === 'all' ? 'bg-[#8a7c4c] text-white' : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Semua ({filteredAccounts.length})
                </button>
                <button
                  type="button"
                  onClick={() => setWaVaultFilter('petugas')}
                  className={`px-3 py-1 rounded-lg text-[11px] font-bold transition cursor-pointer ${
                    waVaultFilter === 'petugas' ? 'bg-sky-600 text-white' : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Khusus Petugas ({filteredAccounts.filter((a) => a.category === 'petugas').length})
                </button>
                <button
                  type="button"
                  onClick={() => setWaVaultFilter('missing')}
                  className={`px-3 py-1 rounded-lg text-[11px] font-bold transition cursor-pointer ${
                    waVaultFilter === 'missing' ? 'bg-amber-600 text-white' : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Belum Diisi
                </button>
              </div>
            </div>
          </div>

          {waVaultAccounts.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="bg-slate-50 text-slate-700 font-black uppercase tracking-wider text-[10px] border-b border-slate-200">
                    <th className="py-3 px-4 w-10 text-center">No</th>
                    <th className="py-3 px-4">Nama &amp; Identitas Akun</th>
                    <th className="py-3 px-4">Jabatan / Role</th>
                    <th className="py-3 px-4 min-w-[260px]">Kolom Nomor WhatsApp (WA)</th>
                    <th className="py-3 px-4">Status Wadah Firebase</th>
                    <th className="py-3 px-4 text-right">Simpan</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {waVaultAccounts.map((acc, idx) => {
                    const roleOpt = getRoleOptionById(acc.accountType || (acc.category === 'admin' ? 'panitia' : 'madrasah'));
                    const isAdminAcc = roleOpt.category === 'admin';
                    const draftValue = waDrafts[acc.id] ?? acc.phone ?? '';
                    const normalizedDraft = normalizeWhatsAppNumber(draftValue);
                    const fbContact = firebaseWaMap[acc.id];
                    const savedPhone = (fbContact?.phone || acc.phone || '').trim();
                    const isDirty = draftValue.trim() !== (acc.phone || '').trim();
                    const isSyncedInFirebase = Boolean(fbContact && normalizeWhatsAppNumber(fbContact.phone) && !isDirty);

                    return (
                      <tr key={acc.id} className="hover:bg-emerald-50/30 transition">
                        <td className="py-3 px-4 text-center font-mono text-slate-400">{idx + 1}</td>
                        <td className="py-3 px-4">
                          <div className="flex items-center space-x-2.5">
                            <div
                              className={`w-8 h-8 rounded-xl flex items-center justify-center text-xs shrink-0 ${
                                acc.avatarBg || (isAdminAcc ? 'bg-[#00a65a] text-white font-bold' : 'bg-sky-500 text-white font-bold')
                              }`}
                            >
                              {acc.name.charAt(0)}
                            </div>
                            <div>
                              <p className="font-extrabold text-slate-900">{acc.name}</p>
                              <div className="flex items-center gap-1.5 mt-0.5">
                                <span className="font-mono text-[10px] font-bold text-emerald-800 bg-emerald-50 px-1.5 rounded border border-emerald-200">
                                  {acc.idPersonalia || acc.id}
                                </span>
                                {acc.username && (
                                  <span className="font-mono text-[10px] text-slate-500">@{acc.username}</span>
                                )}
                              </div>
                            </div>
                          </div>
                        </td>
                        <td className="py-3 px-4">
                          <span
                            className={`inline-block px-2 py-0.5 rounded-full text-[10px] font-black uppercase border ${
                              isAdminAcc ? 'bg-emerald-50 text-emerald-800 border-emerald-200' : 'bg-sky-50 text-sky-800 border-sky-200'
                            }`}
                          >
                            {roleOpt.label}
                          </span>
                          <p className="text-[11px] text-slate-500 mt-0.5">{acc.role}</p>
                        </td>
                        <td className="py-3 px-4">
                          <div className="space-y-1">
                            <div className="relative">
                              <Phone className={`w-3.5 h-3.5 absolute left-3 top-2.5 ${normalizedDraft ? 'text-emerald-600' : 'text-slate-400'}`} />
                              <input
                                type="tel"
                                value={draftValue}
                                onChange={(e) => handleWaDraftChange(acc.id, e.target.value)}
                                onKeyDown={(e) => {
                                  if (e.key === 'Enter') {
                                    e.preventDefault();
                                    handleSaveSingleWaFromVault(acc);
                                  }
                                }}
                                placeholder="Contoh: 081234567890"
                                className={`w-full pl-9 pr-3 py-2 rounded-xl font-mono text-xs font-bold text-slate-900 border focus:outline-none focus:ring-2 ${
                                  isDirty
                                    ? 'bg-amber-50/70 border-amber-400 focus:ring-amber-500'
                                    : normalizedDraft
                                    ? 'bg-emerald-50/50 border-emerald-300 focus:ring-emerald-500'
                                    : 'bg-slate-50 border-slate-200 focus:ring-emerald-500'
                                }`}
                              />
                            </div>
                            {normalizedDraft ? (
                              <span className="inline-block text-[10px] font-mono font-semibold text-emerald-700">
                                Format WA: +{normalizedDraft}
                              </span>
                            ) : draftValue.trim() ? (
                              <span className="inline-block text-[10px] font-semibold text-rose-600">
                                Format nomor WA belum valid (minimal 8 digit)
                              </span>
                            ) : null}
                          </div>
                        </td>
                        <td className="py-3 px-4">
                          {isDirty ? (
                            <span className="inline-flex items-center space-x-1 text-[10px] font-extrabold text-amber-800 bg-amber-100 border border-amber-300 px-2.5 py-1 rounded-full">
                              <AlertCircle className="w-3 h-3" />
                              <span>Belum Disimpan</span>
                            </span>
                          ) : isSyncedInFirebase ? (
                            <span className="inline-flex items-center space-x-1 text-[10px] font-extrabold text-emerald-800 bg-emerald-100 border border-emerald-300 px-2.5 py-1 rounded-full">
                              <CheckCheck className="w-3 h-3" />
                              <span>Tersimpan di Firebase</span>
                            </span>
                          ) : savedPhone ? (
                            <span className="inline-flex items-center space-x-1 text-[10px] font-bold text-sky-800 bg-sky-50 border border-sky-200 px-2.5 py-1 rounded-full">
                              <Database className="w-3 h-3" />
                              <span>Tersedia (Klik Simpan Semua)</span>
                            </span>
                          ) : (
                            <span className="inline-flex items-center space-x-1 text-[10px] font-bold text-slate-500 bg-slate-100 border border-slate-200 px-2.5 py-1 rounded-full">
                              <span>Kosong</span>
                            </span>
                          )}
                        </td>
                        <td className="py-3 px-4 text-right">
                          <button
                            type="button"
                            onClick={() => handleSaveSingleWaFromVault(acc)}
                            disabled={savingInlineWaId === acc.id}
                            className={`px-3 py-1.5 rounded-xl text-[11px] font-extrabold transition cursor-pointer inline-flex items-center space-x-1 disabled:opacity-50 ${
                              isDirty
                                ? 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-xs'
                                : 'bg-slate-100 hover:bg-emerald-600 hover:text-white text-slate-700'
                            }`}
                          >
                            <Save className="w-3.5 h-3.5" />
                            <span>{savingInlineWaId === acc.id ? 'Menyimpan...' : 'Simpan'}</span>
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="p-10 text-center space-y-2">
              <Phone className="w-10 h-10 text-emerald-300 mx-auto" />
              <p className="text-sm font-extrabold text-slate-700">
                Tidak ada data akun pada filter wadah WA ini
              </p>
              <p className="text-xs text-slate-500">
                Semua nomor WA pada filter terpilih sudah terisi atau ubah kata kunci pencarian.
              </p>
            </div>
          )}
        </div>
      )}

      {/* Account Table View (Kolom Nomor WA Terstruktur) */}
      {viewMode === 'table' && filteredAccounts.length > 0 && (
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-slate-50 text-slate-700 font-black uppercase tracking-wider text-[10px] border-b border-slate-200">
                  <th className="py-3 px-4 w-10 text-center">No</th>
                  <th className="py-3 px-4">ID &amp; Nama Akun</th>
                  <th className="py-3 px-4">Role / Jabatan</th>
                  <th className="py-3 px-4">Nomor WhatsApp (WA)</th>
                  <th className="py-3 px-4">Password</th>
                  <th className="py-3 px-4 text-center">Status</th>
                  <th className="py-3 px-4 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredAccounts.map((acc, idx) => {
                  const roleOpt = getRoleOptionById(acc.accountType || (acc.category === 'admin' ? 'panitia' : 'madrasah'));
                  const isAdminAcc = isAdminAccount(acc);
                  const isLoginLocked = isAccountLoginBlocked(acc, nominations);
                  const userPresence = presenceMap[acc.id] || presenceMap[acc.name.toLowerCase().trim()];
                  const isOnline = userPresence?.status === 'online';
                  const isEditingWa = inlineWaEditId === acc.id;
                  const waNormalized = normalizeWhatsAppNumber(acc.phone);

                  return (
                    <tr key={acc.id} className="hover:bg-slate-50/70 transition">
                      <td className="py-3 px-4 text-center font-mono text-slate-400">{idx + 1}</td>
                      <td className="py-3 px-4">
                        <div className="flex items-center space-x-2.5">
                          <div className={`w-8 h-8 rounded-xl flex items-center justify-center text-xs shrink-0 ${acc.avatarBg || (isAdminAcc ? 'bg-[#00a65a] text-white font-bold' : 'bg-sky-500 text-white font-bold')}`}>
                            {acc.name.charAt(0)}
                          </div>
                          <div>
                            <p className="font-extrabold text-slate-900">{acc.name}</p>
                            <div className="flex items-center gap-1.5 mt-0.5">
                              <span className="font-mono text-[10px] font-bold text-emerald-800 bg-emerald-50 px-1.5 rounded border border-emerald-200">
                                {acc.idPersonalia || acc.id}
                              </span>
                              {acc.username && (
                                <span className="font-mono text-[10px] text-slate-500">@{acc.username}</span>
                              )}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        <span className={`inline-block px-2 py-0.5 rounded-full text-[10px] font-black uppercase border ${
                          isAdminAcc ? 'bg-emerald-50 text-emerald-800 border-emerald-200' : 'bg-sky-50 text-sky-800 border-sky-200'
                        }`}>
                          {roleOpt.label}
                        </span>
                        <p className="text-[11px] text-slate-500 mt-0.5">{acc.role}</p>
                      </td>
                      <td className="py-3 px-4 min-w-[210px]">
                        {isEditingWa ? (
                          <div className="flex items-center space-x-1.5">
                            <input
                              type="tel"
                              autoFocus
                              placeholder="081234567890"
                              value={inlineWaValue}
                              onChange={(e) => setInlineWaValue(e.target.value)}
                              onKeyDown={(e) => {
                                if (e.key === 'Enter') {
                                  e.preventDefault();
                                  handleSaveInlineWa(acc);
                                } else if (e.key === 'Escape') {
                                  setInlineWaEditId(null);
                                }
                              }}
                              className="w-32 px-2.5 py-1.5 bg-white border border-emerald-400 rounded-lg font-mono text-xs font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                            />
                            <button
                              type="button"
                              onClick={() => handleSaveInlineWa(acc)}
                              disabled={savingInlineWaId === acc.id}
                              className="px-2 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-[10px] font-bold cursor-pointer disabled:opacity-50"
                            >
                              {savingInlineWaId === acc.id ? '...' : 'Simpan'}
                            </button>
                            <button
                              type="button"
                              onClick={() => setInlineWaEditId(null)}
                              className="p-1.5 text-slate-400 hover:text-slate-700 cursor-pointer"
                            >
                              <X className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        ) : (
                          <div className="flex items-center space-x-2">
                            {acc.phone ? (
                              <span className={`inline-flex items-center space-x-1 font-mono text-[11px] font-bold px-2 py-1 rounded-lg border ${
                                waNormalized
                                  ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                                  : 'bg-amber-50 text-amber-800 border-amber-200'
                              }`}>
                                <Phone className="w-3 h-3" />
                                <span>{acc.phone}</span>
                              </span>
                            ) : (
                              <span className="text-[11px] text-amber-700 bg-amber-50 border border-amber-200 px-2 py-0.5 rounded-lg font-semibold">
                                Belum diisi
                              </span>
                            )}
                            <button
                              type="button"
                              onClick={() => {
                                setInlineWaEditId(acc.id);
                                setInlineWaValue(acc.phone || '');
                              }}
                              className="px-2 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-[10px] font-bold transition cursor-pointer"
                              title="Isi atau ubah Nomor WA"
                            >
                              {acc.phone ? 'Ubah' : '+ Isi WA'}
                            </button>
                          </div>
                        )}
                      </td>
                      <td className="py-3 px-4 font-mono font-bold text-slate-700">{acc.defaultPin || '12345678'}</td>
                      <td className="py-3 px-4 text-center">
                        <div className="flex flex-col items-center gap-1">
                          {isOnline ? (
                            <span className="text-[10px] font-black text-emerald-700 bg-emerald-50 border border-emerald-300 px-2 py-0.5 rounded-full">ONLINE</span>
                          ) : (
                            <span className="text-[10px] font-bold text-slate-500 bg-slate-100 border border-slate-200 px-2 py-0.5 rounded-full">OFFLINE</span>
                          )}
                          {!isAdminAcc && (
                            isLoginLocked ? (
                              <span className="inline-flex items-center space-x-1 text-[9.5px] font-extrabold text-amber-800 bg-amber-50 border border-amber-300 px-2 py-0.5 rounded-full">
                                <Lock className="w-2.5 h-2.5" />
                                <span>Login Terkunci</span>
                              </span>
                            ) : acc.hasSubmittedNomination && acc.loginLocked === false ? (
                              <span className="inline-flex items-center space-x-1 text-[9.5px] font-extrabold text-sky-800 bg-sky-50 border border-sky-300 px-2 py-0.5 rounded-full">
                                <Unlock className="w-2.5 h-2.5" />
                                <span>Izin Dibuka</span>
                              </span>
                            ) : null
                          )}
                        </div>
                      </td>
                      <td className="py-3 px-4 text-right whitespace-nowrap">
                        <div className="inline-flex items-center space-x-1.5">
                          {isAdmin && !isAdminAcc && onToggleLoginLock && (
                            isLoginLocked ? (
                              <button
                                type="button"
                                onClick={() => handleToggleLock(acc, false)}
                                disabled={togglingLockId === acc.id}
                                className="px-2.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-[10px] font-extrabold transition cursor-pointer inline-flex items-center space-x-1 disabled:opacity-50"
                                title="Buka izin login kembali agar petugas bisa mengubah data"
                              >
                                <Unlock className="w-3 h-3" />
                                <span>{togglingLockId === acc.id ? '...' : 'Buka Izin Login'}</span>
                              </button>
                            ) : (
                              <button
                                type="button"
                                onClick={() => handleToggleLock(acc, true)}
                                disabled={togglingLockId === acc.id}
                                className="px-2 py-1.5 bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200 rounded-lg text-[10px] font-bold transition cursor-pointer inline-flex items-center space-x-1 disabled:opacity-50"
                                title="Kunci izin login akun ini"
                              >
                                <Lock className="w-3 h-3" />
                                <span>Kunci</span>
                              </button>
                            )
                          )}
                          <button
                            onClick={() => handleOpenEditModal(acc)}
                            className="p-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg transition cursor-pointer"
                            title="Edit Akun"
                          >
                            <Edit className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setAccountToDelete(acc)}
                            className="p-1.5 bg-rose-50 hover:bg-rose-100 text-rose-600 rounded-lg transition cursor-pointer"
                            title="Hapus Akun"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Account Cards Grid */}
      {viewMode === 'cards' && (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredAccounts.map((acc) => {
          const roleOpt = getRoleOptionById(acc.accountType || (acc.category === 'admin' ? 'panitia' : 'madrasah'));
          const isAdminAcc = isAdminAccount(acc);
          const isLoginLocked = isAccountLoginBlocked(acc, nominations);
          const isCurrentActive =
            currentUser &&
            ((currentUser.idPersonalia && acc.idPersonalia && currentUser.idPersonalia.toUpperCase() === acc.idPersonalia.toUpperCase()) ||
              currentUser.name.toUpperCase().includes(acc.name.toUpperCase()) ||
              currentUser.id === acc.id);
          const userPresence = presenceMap[acc.id] || presenceMap[acc.name.toLowerCase().trim()];
          const isOnline = userPresence?.status === 'online';
          const isEditingCardWa = inlineWaEditId === acc.id;
          const waNormalized = normalizeWhatsAppNumber(acc.phone);

          return (
            <div
              key={acc.id}
              className={`bg-white rounded-2xl border p-5 shadow-sm transition hover:shadow-md relative flex flex-col justify-between space-y-4 ${
                isAdminAcc
                  ? 'border-emerald-200/90 hover:border-emerald-400'
                  : 'border-slate-200/90 hover:border-[#8a7c4c]/50'
              }`}
            >
              <div>
                {/* Header Badge & Online Status Indicator */}
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`inline-flex items-center space-x-1.5 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider border ${
                      isAdminAcc
                        ? 'bg-emerald-100 text-emerald-900 border-emerald-300'
                        : roleOpt.id === 'madrasah'
                        ? 'bg-sky-100 text-sky-900 border-sky-300'
                        : roleOpt.id === 'alumni'
                        ? 'bg-teal-100 text-teal-900 border-teal-300'
                        : roleOpt.id === 'pengurus_instansi'
                        ? 'bg-purple-100 text-purple-900 border-purple-300'
                        : 'bg-amber-100 text-amber-900 border-amber-300'
                    }`}
                  >
                    {isAdminAcc ? <Shield className="w-3 h-3 text-emerald-700" /> : <Wrench className="w-3 h-3" />}
                    <span>{roleOpt.label}</span>
                  </span>

                  <div className="flex items-center space-x-1.5 shrink-0">
                    {isOnline ? (
                      <span className="text-[10px] font-black text-emerald-700 bg-emerald-50 border border-emerald-300 px-2.5 py-0.5 rounded-full flex items-center space-x-1">
                        <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                        <span>ONLINE</span>
                      </span>
                    ) : (
                      <span className="text-[10px] font-bold text-slate-500 bg-slate-100 border border-slate-200 px-2.5 py-0.5 rounded-full">
                        OFFLINE
                      </span>
                    )}

                    {isCurrentActive && (
                      <span className="text-[10px] font-extrabold text-emerald-800 bg-emerald-50 border border-emerald-300 px-2.5 py-0.5 rounded-full flex items-center space-x-1">
                        <UserCheck className="w-3 h-3 text-emerald-600" />
                        <span>Sesi Anda</span>
                      </span>
                    )}
                  </div>
                </div>

                {/* Account Profile Info (ID Personalia, Nama, Jabatan) */}
                <div className="flex items-start space-x-3.5 mt-3.5">
                  <div
                    className={`w-11 h-11 rounded-2xl flex items-center justify-center text-sm shrink-0 shadow-sm border border-slate-200/60 ${
                      acc.avatarBg || (isAdminAcc ? 'bg-[#00a65a] text-white font-bold' : 'bg-sky-500 text-white font-bold')
                    }`}
                  >
                    {acc.name.charAt(0)}
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex items-center space-x-1.5">
                      <span className="inline-flex items-center space-x-1 font-mono text-[10px] font-black uppercase tracking-wider text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                        <IdCard className="w-3 h-3 text-emerald-600 mr-0.5" />
                        <span>ID: {acc.idPersonalia || acc.id}</span>
                      </span>
                    </div>
                    <h3 className="font-extrabold text-slate-900 text-sm leading-tight truncate mt-1">
                      {acc.name}
                    </h3>
                    <p className="text-xs text-slate-600 font-semibold mt-0.5 leading-snug">
                      Jabatan: <span className="text-slate-800 font-bold">{acc.role}</span>
                    </p>
                  </div>
                </div>

                {/* Kolom Nomor WhatsApp (WA) Akun */}
                <div className={`mt-3 p-2.5 rounded-xl border text-xs ${
                  waNormalized
                    ? 'bg-emerald-50/70 border-emerald-200'
                    : !isAdminAcc
                    ? 'bg-amber-50/70 border-amber-200'
                    : 'bg-slate-50 border-slate-200/80'
                }`}>
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-extrabold text-slate-700 uppercase tracking-wider text-[9.5px] flex items-center space-x-1">
                      <Phone className={`w-3 h-3 ${waNormalized ? 'text-emerald-600' : 'text-amber-600'}`} />
                      <span>Nomor WhatsApp (WA)</span>
                    </span>
                    {!isEditingCardWa && (
                      <button
                        type="button"
                        onClick={() => {
                          setInlineWaEditId(acc.id);
                          setInlineWaValue(acc.phone || '');
                        }}
                        className="text-[10px] font-bold text-[#8a7c4c] hover:text-[#675c37] underline cursor-pointer"
                      >
                        {acc.phone ? 'Ubah WA' : '+ Isi No. WA'}
                      </button>
                    )}
                  </div>

                  {isEditingCardWa ? (
                    <div className="mt-1.5 flex items-center space-x-1.5">
                      <input
                        type="tel"
                        autoFocus
                        placeholder="Contoh: 081234567890"
                        value={inlineWaValue}
                        onChange={(e) => setInlineWaValue(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            e.preventDefault();
                            handleSaveInlineWa(acc);
                          } else if (e.key === 'Escape') {
                            setInlineWaEditId(null);
                          }
                        }}
                        className="flex-1 min-w-0 px-2.5 py-1.5 bg-white border border-emerald-400 rounded-lg font-mono text-xs font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                      />
                      <button
                        type="button"
                        onClick={() => handleSaveInlineWa(acc)}
                        disabled={savingInlineWaId === acc.id}
                        className="px-2.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-[10px] font-extrabold cursor-pointer disabled:opacity-50"
                      >
                        {savingInlineWaId === acc.id ? '...' : 'Simpan'}
                      </button>
                      <button
                        type="button"
                        onClick={() => setInlineWaEditId(null)}
                        className="p-1.5 bg-white border border-slate-200 rounded-lg text-slate-500 hover:text-slate-700 cursor-pointer"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ) : (
                    <div className="mt-1 flex items-center justify-between gap-2">
                      {acc.phone ? (
                        <span className="font-mono font-extrabold text-emerald-900 text-xs">
                          {acc.phone}
                        </span>
                      ) : (
                        <span className="text-[11px] font-semibold text-amber-800">
                          Belum ada nomor WA
                        </span>
                      )}
                      {waNormalized && (
                        <span className="text-[9.5px] font-bold text-emerald-700 bg-white px-2 py-0.5 rounded-md border border-emerald-200">
                          Siap Ingatkan WA
                        </span>
                      )}
                    </div>
                  )}
                </div>

                {/* Hak Akses Kategori Penilaian Sesuai Role Akun */}
                <div className="mt-3 p-2.5 rounded-xl bg-slate-50 border border-slate-200/80 text-[10.5px]">
                  <span className="font-bold text-slate-600 block uppercase tracking-wider text-[9.5px] mb-1">
                    Hak Akses Kategori Penilaian:
                  </span>
                  <div className="flex flex-wrap gap-1">
                    {roleOpt.categoryNames.map((cName, cIdx) => (
                      <span
                        key={cIdx}
                        className="text-[9.5px] px-2 py-0.5 rounded bg-white border border-slate-200 text-slate-700 font-medium"
                      >
                        ✓ {cName}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Password / PIN & Details */}
                <div className="mt-3 pt-2.5 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
                  <span className="flex items-center space-x-1.5 font-mono text-[11px] bg-slate-100 px-2.5 py-1 rounded-xl border border-slate-200 text-slate-700">
                    <KeyRound className="w-3.5 h-3.5 text-slate-500" />
                    <span className="font-bold">Password: {acc.defaultPin || '12345678'}</span>
                    <span className="text-[9px] text-emerald-700 font-sans font-extrabold ml-1">(&gt; 6 angka)</span>
                  </span>
                  <span className="text-[10px] text-slate-400 font-mono">Doc: {acc.id}</span>
                </div>
              </div>

              {/* Status Izin Login Satu Kali (Khusus Akun Petugas) */}
              {!isAdminAcc && (
                <div
                  className={`p-2.5 rounded-xl border text-[11px] flex items-center justify-between gap-2 ${
                    isLoginLocked
                      ? 'bg-amber-50 border-amber-200 text-amber-900'
                      : acc.hasSubmittedNomination && acc.loginLocked === false
                      ? 'bg-sky-50 border-sky-200 text-sky-900'
                      : 'bg-emerald-50/50 border-emerald-200/80 text-emerald-900'
                  }`}
                >
                  <div className="flex items-center space-x-1.5 min-w-0">
                    {isLoginLocked ? (
                      <Lock className="w-3.5 h-3.5 text-amber-700 shrink-0" />
                    ) : (
                      <Unlock className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
                    )}
                    <span className="font-extrabold truncate">
                      {isLoginLocked
                        ? 'Login Terkunci (Sudah Mengirim)'
                        : acc.hasSubmittedNomination && acc.loginLocked === false
                        ? 'Izin Login Dibuka Kembali'
                        : 'Belum Mengirim (Bisa Login)'}
                    </span>
                  </div>
                  {isAdmin && onToggleLoginLock && (
                    isLoginLocked ? (
                      <button
                        type="button"
                        onClick={() => handleToggleLock(acc, false)}
                        disabled={togglingLockId === acc.id}
                        className="shrink-0 px-2.5 py-1 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-[10px] font-black transition cursor-pointer disabled:opacity-50"
                      >
                        {togglingLockId === acc.id ? 'Membuka...' : 'Buka Izin Login'}
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => handleToggleLock(acc, true)}
                        disabled={togglingLockId === acc.id}
                        className="shrink-0 px-2 py-1 bg-white hover:bg-amber-100 text-amber-800 border border-amber-200 rounded-lg text-[10px] font-bold transition cursor-pointer disabled:opacity-50"
                      >
                        {togglingLockId === acc.id ? '...' : 'Kunci'}
                      </button>
                    )
                  )}
                </div>
              )}

              {/* Action Buttons */}
              <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                {onSwitchUser && (
                  <button
                    onClick={() => onSwitchUser(acc)}
                    className="flex-1 py-1.5 px-2.5 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-xl text-xs font-extrabold transition flex items-center justify-center space-x-1 cursor-pointer"
                  >
                    <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
                    <span>Switch Login</span>
                  </button>
                )}

                <button
                  onClick={() => handleOpenEditModal(acc)}
                  className="p-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl transition cursor-pointer"
                  title="Edit Akun"
                >
                  <Edit className="w-4 h-4" />
                </button>

                <button
                  type="button"
                  onClick={() => setAccountToDelete(acc)}
                  className="p-2 bg-rose-50 hover:bg-rose-100 text-rose-600 rounded-xl transition cursor-pointer flex items-center justify-center shadow-2xs"
                  title="Hapus Akun Ini"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          );
        })}
      </div>
      )}

      {viewMode !== 'wa_vault' && filteredAccounts.length === 0 && (
        <div className="bg-white rounded-3xl border border-slate-200 p-12 text-center space-y-3">
          <Users className="w-12 h-12 text-slate-300 mx-auto" />
          <h3 className="text-base font-extrabold text-slate-700">Tidak ada akun ditemukan</h3>
          <p className="text-xs text-slate-500 max-w-sm mx-auto">
            Tidak ada akun yang sesuai dengan pencarian atau kategori filter yang dipilih.
          </p>
        </div>
      )}

      {/* Modal Add / Edit Account */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-sm overflow-y-auto p-3 sm:p-6 flex justify-center items-start sm:items-center min-h-screen">
          <div className="bg-white rounded-3xl border border-slate-200 max-w-lg w-full my-auto p-5 sm:p-6 shadow-2xl relative space-y-4 max-h-[90vh] flex flex-col overflow-hidden animate-scale-up">
            <button
              onClick={() => setIsAddModalOpen(false)}
              className="absolute top-4 right-4 p-2 text-slate-400 hover:text-slate-600 rounded-full hover:bg-slate-100 transition z-10"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center space-x-3 pr-8 shrink-0">
              <div
                className={`w-10 h-10 rounded-2xl flex items-center justify-center font-black shrink-0 ${
                  formData.category === 'admin' ? 'bg-[#00a65a] text-white' : 'bg-sky-500 text-white'
                }`}
              >
                {formData.category === 'admin' ? <Shield className="w-5 h-5" /> : <Wrench className="w-5 h-5" />}
              </div>
              <div className="min-w-0 flex-1">
                <h2 className="text-base sm:text-lg font-black text-slate-900 truncate">
                  {editingAcc ? 'Edit Akun Panitia' : 'Penambahan Akun Baru'}
                </h2>
                <p className="text-xs text-slate-500 truncate">
                  {editingAcc ? 'Ubah informasi hak akses & peran' : 'Tambahkan anggota panitia atau petugas baru'}
                </p>
              </div>
            </div>

            {errorMsg && (
              <div className="bg-rose-50 border border-rose-200 text-rose-700 p-3 rounded-2xl text-xs flex items-center space-x-2 shrink-0">
                <AlertCircle className="w-4 h-4 shrink-0 text-rose-500" />
                <span>{errorMsg}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto pr-1 space-y-4 text-xs min-h-0">
              {/* Pilihan 5 Kategori / Tingkat Akses Akun Resmi */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="block font-black text-slate-800 uppercase tracking-wider text-[11px]">
                    Pilihan Role & Hak Akses Akun:
                  </label>
                  <span className="text-[10px] font-bold text-[#8a7c4c] bg-[#f2eee3] px-2.5 py-0.5 rounded-full border border-[#c3b68b]/40">
                    5 Pilihan Resmi
                  </span>
                </div>

                <div className="space-y-2">
                  {ACCOUNT_ROLE_OPTIONS.map((opt) => {
                    const isSelected = formData.accountType === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() =>
                          setFormData({
                            ...formData,
                            accountType: opt.id,
                            category: opt.category,
                            badge: opt.badge,
                            defaultPin:
                              opt.category === 'admin' && formData.defaultPin === '1234'
                                ? '12345678'
                                : formData.defaultPin,
                            avatarBg:
                              opt.id === 'panitia'
                                ? 'bg-emerald-600 text-white font-bold'
                                : opt.id === 'madrasah'
                                ? 'bg-sky-500 text-white font-bold'
                                : opt.id === 'alumni'
                                ? 'bg-teal-600 text-white font-bold'
                                : opt.id === 'pengurus_instansi'
                                ? 'bg-purple-600 text-white font-bold'
                                : 'bg-amber-600 text-white font-bold',
                          })
                        }
                        className={`w-full p-3 rounded-2xl border text-left flex items-start space-x-3 transition cursor-pointer ${
                          isSelected
                            ? 'bg-[#fcfbf9] border-[#8a7c4c] ring-2 ring-[#8a7c4c]/30 shadow-xs'
                            : 'bg-slate-50/80 border-slate-200 text-slate-700 hover:bg-slate-100/90'
                        }`}
                      >
                        <div
                          className={`w-7 h-7 rounded-xl flex items-center justify-center text-xs font-black shrink-0 mt-0.5 ${
                            isSelected
                              ? 'bg-[#8a7c4c] text-white shadow-2xs'
                              : 'bg-slate-200 text-slate-600'
                          }`}
                        >
                          {opt.number}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between gap-2">
                            <p className={`font-black text-xs ${isSelected ? 'text-[#8a7c4c]' : 'text-slate-800'}`}>
                              {opt.label}
                            </p>
                            <span
                              className={`text-[9.5px] font-extrabold px-2 py-0.5 rounded-md border uppercase tracking-wider shrink-0 ${
                                opt.category === 'admin'
                                  ? 'bg-emerald-50 text-emerald-800 border-emerald-300'
                                  : 'bg-sky-50 text-sky-800 border-sky-300'
                              }`}
                            >
                              {opt.category === 'admin' ? 'Admin' : 'Petugas'}
                            </span>
                          </div>
                          <p className="text-[11px] text-slate-500 mt-1 leading-snug">
                            {opt.description}
                          </p>
                          <div className="flex flex-wrap gap-1 mt-1.5">
                            {opt.categoryNames.map((cName, cIdx) => (
                              <span
                                key={cIdx}
                                className="text-[9.5px] px-1.5 py-0.2 rounded bg-white/90 border border-slate-200 text-slate-600 font-medium"
                              >
                                • {cName}
                              </span>
                            ))}
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Pengatur Huruf Kapital & Kecil (Sesuai Permintaan User) */}
              <div className="bg-[#fcfbf9] border border-[#c3b68b]/40 rounded-2xl p-3 space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-1.5 text-slate-800">
                    <Sparkles className="w-3.5 h-3.5 text-[#8a7c4c]" />
                    <span className="font-extrabold text-[11px] uppercase tracking-wider text-[#8a7c4c]">
                      Pengatur Huruf Teks (Kapital / Kecil):
                    </span>
                  </div>
                  <span className="text-[10px] text-slate-500 font-medium">
                    Atur sekaligus atau per kolom
                  </span>
                </div>
                <div className="flex items-center gap-1.5 flex-wrap">
                  <button
                    type="button"
                    onClick={() => handleSetAllCase('title')}
                    className="px-2.5 py-1 bg-white hover:bg-slate-100 border border-slate-200 text-slate-700 rounded-lg text-[10px] font-bold transition flex items-center space-x-1 cursor-pointer shadow-2xs"
                    title="Ubah huruf awal setiap kata menjadi kapital (Ahmad Dahlan)"
                  >
                    <span>Aa</span>
                    <span>Kapital Awal Kata</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleSetAllCase('upper')}
                    className="px-2.5 py-1 bg-white hover:bg-slate-100 border border-slate-200 text-slate-700 rounded-lg text-[10px] font-bold transition flex items-center space-x-1 cursor-pointer shadow-2xs"
                    title="Ubah semua huruf menjadi KAPITAL BESAR (AHMAD DAHLAN)"
                  >
                    <span>AA</span>
                    <span>HURUF BESAR SEMUA</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleSetAllCase('lower')}
                    className="px-2.5 py-1 bg-white hover:bg-slate-100 border border-slate-200 text-slate-700 rounded-lg text-[10px] font-bold transition flex items-center space-x-1 cursor-pointer shadow-2xs"
                    title="Ubah semua huruf menjadi huruf kecil (ahmad dahlan)"
                  >
                    <span>aa</span>
                    <span>huruf kecil semua</span>
                  </button>
                </div>
              </div>

              {/* ID Personalia */}
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="font-extrabold text-slate-700">
                    ID Personalia: <span className="text-slate-400 font-normal">(Login / Identitas)</span>
                  </label>
                  <div className="flex items-center space-x-1">
                    <button
                      type="button"
                      onClick={() => handleSetFieldCase('idPersonalia', 'upper')}
                      className="px-1.5 py-0.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded text-[9.5px] font-bold cursor-pointer"
                      title="Ubah ID jadi HURUF BESAR"
                    >
                      AA Besar
                    </button>
                    <button
                      type="button"
                      onClick={() => handleSetFieldCase('idPersonalia', 'lower')}
                      className="px-1.5 py-0.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded text-[9.5px] font-bold cursor-pointer"
                      title="Ubah ID jadi huruf kecil"
                    >
                      aa kecil
                    </button>
                  </div>
                </div>
                <div className="relative">
                  <IdCard className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                  <input
                    type="text"
                    placeholder="Contoh: PERS-001 atau pers-001"
                    value={formData.idPersonalia}
                    onChange={(e) => setFormData({ ...formData, idPersonalia: e.target.value })}
                    className="w-full pl-10 pr-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 font-mono font-bold focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    required
                  />
                </div>
              </div>

              {/* Nama Lengkap */}
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="font-extrabold text-slate-700">
                    Nama Lengkap Panitia:
                  </label>
                  <div className="flex items-center space-x-1">
                    <button
                      type="button"
                      onClick={() => handleSetFieldCase('name', 'title')}
                      className="px-1.5 py-0.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded text-[9.5px] font-bold cursor-pointer"
                      title="Ubah nama jadi Huruf Awal Kapital (Contoh: Ahmad Safii)"
                    >
                      Aa Judul
                    </button>
                    <button
                      type="button"
                      onClick={() => handleSetFieldCase('name', 'upper')}
                      className="px-1.5 py-0.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded text-[9.5px] font-bold cursor-pointer"
                      title="Ubah nama jadi HURUF BESAR SEMUA (Contoh: AHMAD SAFII)"
                    >
                      AA BESAR
                    </button>
                    <button
                      type="button"
                      onClick={() => handleSetFieldCase('name', 'lower')}
                      className="px-1.5 py-0.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded text-[9.5px] font-bold cursor-pointer"
                      title="Ubah nama jadi huruf kecil (Contoh: ahmad safii)"
                    >
                      aa kecil
                    </button>
                  </div>
                </div>
                <input
                  type="text"
                  placeholder="Contoh: Ahmad Safii atau AHMAD SAFII"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 font-bold focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  required
                />
              </div>

              {/* Username Akun */}
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="font-extrabold text-slate-700">
                    Username Akun Login: <span className="text-slate-400 font-normal">(Masuk ke sistem)</span>
                  </label>
                  <div className="flex items-center space-x-1">
                    <button
                      type="button"
                      onClick={() => handleSetFieldCase('username', 'lower')}
                      className="px-1.5 py-0.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded text-[9.5px] font-bold cursor-pointer"
                      title="Ubah username jadi huruf kecil"
                    >
                      aa kecil
                    </button>
                    <button
                      type="button"
                      onClick={() => handleSetFieldCase('username', 'upper')}
                      className="px-1.5 py-0.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded text-[9.5px] font-bold cursor-pointer"
                      title="Ubah username jadi HURUF BESAR"
                    >
                      AA BESAR
                    </button>
                  </div>
                </div>
                <div className="relative">
                  <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                  <input
                    type="text"
                    placeholder="Contoh: ahmad.dahlan atau AHMAD.DAHLAN"
                    value={formData.username}
                    onChange={(e) => setFormData({ ...formData, username: e.target.value.replace(/\s+/g, '.') })}
                    className="w-full pl-10 pr-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 font-mono font-bold focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
                <p className="text-[10px] text-slate-500 mt-1">
                  Bebas gunakan huruf kapital atau kecil. Jika dikosongkan, username otomatis dibuat dari nama lengkap.
                </p>
              </div>

              {/* Jabatan Resmi */}
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="font-extrabold text-slate-700">
                    Jabatan Resmi:
                  </label>
                  <div className="flex items-center space-x-1">
                    <button
                      type="button"
                      onClick={() => handleSetFieldCase('role', 'title')}
                      className="px-1.5 py-0.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded text-[9.5px] font-bold cursor-pointer"
                      title="Ubah jabatan jadi Kapital Awal Kata"
                    >
                      Aa Judul
                    </button>
                    <button
                      type="button"
                      onClick={() => handleSetFieldCase('role', 'upper')}
                      className="px-1.5 py-0.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded text-[9.5px] font-bold cursor-pointer"
                      title="Ubah jabatan jadi HURUF BESAR SEMUA"
                    >
                      AA BESAR
                    </button>
                    <button
                      type="button"
                      onClick={() => handleSetFieldCase('role', 'lower')}
                      className="px-1.5 py-0.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded text-[9.5px] font-bold cursor-pointer"
                      title="Ubah jabatan jadi huruf kecil"
                    >
                      aa kecil
                    </button>
                  </div>
                </div>
                <input
                  type="text"
                  placeholder={
                    formData.category === 'admin'
                      ? 'Contoh: Ketua Sie Penganugerahan / KETUA SIE PENGANUGERAHAN'
                      : 'Contoh: Petugas Penilaian Lapangan / PETUGAS PENILAIAN LAPANGAN'
                  }
                  value={formData.role}
                  onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 font-semibold focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  required
                />
              </div>

              {/* Nomor WhatsApp (WA) */}
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="font-extrabold text-slate-700">
                    Nomor WhatsApp (WA):
                  </label>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
                    Terhubung ke Ingatkan WA
                  </span>
                </div>
                <div className="relative">
                  <Phone className="w-4 h-4 text-emerald-600 absolute left-3.5 top-3" />
                  <input
                    type="tel"
                    placeholder="Contoh: 081234567890 atau 6281234567890"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    className="w-full pl-10 pr-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 font-mono font-bold focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
                <p className="text-[10px] text-slate-500 mt-1">
                  Nomor WA ini otomatis tersambung saat tombol <strong>Ingatkan WA</strong> diklik di menu Laporan Pengisian.
                </p>
              </div>

              {/* Password / PIN Lebih Dari 6 Angka */}
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="font-extrabold text-slate-700">
                    Password / PIN Masuk: <span className="text-rose-600 font-bold">*Wajib &gt; 6 Karakter/Angka</span>
                  </label>
                  <span
                    className={`text-[10px] font-black px-2 py-0.5 rounded-full ${
                      formData.defaultPin.trim().length > 6
                        ? 'bg-emerald-100 text-emerald-800'
                        : 'bg-rose-100 text-rose-800'
                    }`}
                  >
                    {formData.defaultPin.trim().length > 6
                      ? `✅ Valid (> 6 angka: ${formData.defaultPin.trim().length} karakter)`
                      : `❌ Kurang (${formData.defaultPin.trim().length}/7 karakter)`}
                  </span>
                </div>
                <div className="relative">
                  <KeyRound className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                  <input
                    type={showSinglePassword ? 'text' : 'password'}
                    maxLength={32}
                    placeholder="Minimal 7 atau 8 karakter (Contoh: 12345678)"
                    value={formData.defaultPin}
                    onChange={(e) => setFormData({ ...formData, defaultPin: e.target.value })}
                    className={`w-full pl-10 pr-10 py-2.5 bg-slate-50 border rounded-xl text-slate-900 font-mono font-bold focus:outline-none focus:ring-2 ${
                      formData.defaultPin.trim().length > 6
                        ? 'border-emerald-300 focus:ring-emerald-500'
                        : 'border-rose-300 focus:ring-rose-500'
                    }`}
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowSinglePassword(!showSinglePassword)}
                    className="absolute right-3 top-2.5 text-slate-400 hover:text-slate-700 p-0.5 cursor-pointer"
                    title={showSinglePassword ? 'Sembunyikan password' : 'Lihat password'}
                  >
                    {showSinglePassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
                <p className="text-[10px] text-slate-500 mt-1">
                  Ketentuan: Password akun wajib memiliki panjang <strong>lebih dari 6 karakter / angka</strong> (minimal 7 atau 8 digit angka).
                </p>
              </div>

              {/* Avatar Preset */}
              <div>
                <label className="block font-extrabold text-slate-700 mb-1">Warna Identitas Avatar:</label>
                <div className="flex items-center space-x-2 overflow-x-auto pb-1">
                  {[
                    { bg: 'bg-[#00a65a] text-white font-bold', label: 'Hijau (Admin)' },
                    { bg: 'bg-sky-500 text-white font-bold', label: 'Biru (Petugas)' },
                    { bg: 'bg-teal-600 text-white font-bold', label: 'Teal' },
                    { bg: 'bg-emerald-700 text-white font-bold', label: 'Hijau Tua' },
                    { bg: 'bg-slate-700 text-white font-bold', label: 'Slate' },
                  ].map((color, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setFormData({ ...formData, avatarBg: color.bg })}
                      className={`w-8 h-8 rounded-xl ${color.bg} flex items-center justify-center text-xs transition cursor-pointer shrink-0 ring-offset-2 ${
                        formData.avatarBg === color.bg ? 'ring-2 ring-slate-900 scale-110 shadow-sm' : 'opacity-80 hover:opacity-100'
                      }`}
                      title={color.label}
                    >
                      A
                    </button>
                  ))}
                </div>
              </div>

              {/* Submit Buttons */}
              <div className="pt-3 border-t border-slate-100 flex items-center justify-end space-x-2 shrink-0 bg-white sticky bottom-0">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl font-bold transition cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className={`px-5 py-2.5 font-black rounded-xl shadow-md transition flex items-center space-x-1.5 cursor-pointer ${
                    formData.category === 'admin'
                      ? 'bg-[#00a65a] hover:bg-[#008d4c] text-white shadow-emerald-900/20'
                      : 'bg-sky-500 hover:bg-sky-400 text-white shadow-sky-500/20'
                  }`}
                >
                  {isSubmitting ? (
                    <span>Menyimpan...</span>
                  ) : (
                    <>
                      <Plus className="w-4 h-4" />
                      <span>{editingAcc ? 'Simpan Perubahan' : 'Tambah Akun'}</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Bulk Import / Batch Generator Modal (Siap Menampung 150+ Akun Tanpa Batas) */}
      {isBulkModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-black/60 backdrop-blur-xs overflow-y-auto">
          <div className="bg-white rounded-3xl max-w-3xl w-full p-5 sm:p-6 shadow-2xl border border-slate-100 flex flex-col max-h-[92vh] overflow-hidden my-auto animate-in fade-in zoom-in duration-200">
            {/* Header */}
            <div className="flex items-start justify-between border-b border-slate-100 pb-4 shrink-0">
              <div className="space-y-1">
                <div className="flex items-center space-x-2">
                  <div className="w-8 h-8 rounded-xl bg-emerald-100 text-emerald-800 flex items-center justify-center">
                    <Layers className="w-4 h-4 text-emerald-800" />
                  </div>
                  <h3 className="text-lg font-black text-slate-900">
                    Tambah / Impor Massal Akun Panitia
                  </h3>
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-emerald-50 text-emerald-700 border border-emerald-200">
                    Kapasitas Bebas (150+ Akun)
                  </span>
                </div>
                <p className="text-xs text-slate-500">
                  Tambahkan puluhan hingga 150 akun panitia sekaligus secara instan. Data tersimpan permanen di Cloud Firestore.
                </p>
              </div>
              <button
                onClick={() => !isBulkSubmitting && setIsBulkModalOpen(false)}
                disabled={isBulkSubmitting}
                className="p-1.5 text-slate-400 hover:text-slate-700 rounded-xl hover:bg-slate-100 transition cursor-pointer disabled:opacity-30"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Mode Tabs (Excel Upload & Generator) */}
            <div className="flex border-b border-slate-200 shrink-0 mt-3">
              <button
                type="button"
                onClick={() => setBulkTab('excel')}
                className={`flex-1 py-2.5 px-4 font-bold text-xs flex items-center justify-center space-x-2 border-b-2 transition cursor-pointer ${
                  bulkTab === 'excel'
                    ? 'border-emerald-600 text-emerald-700 bg-emerald-50/50'
                    : 'border-transparent text-slate-500 hover:text-slate-800'
                }`}
              >
                <FileSpreadsheet className="w-4 h-4 text-emerald-600" />
                <span>📊 Unggah Berkas Excel (.xlsx / .xls)</span>
              </button>
              <button
                type="button"
                onClick={() => setBulkTab('generator')}
                className={`flex-1 py-2.5 px-4 font-bold text-xs flex items-center justify-center space-x-2 border-b-2 transition cursor-pointer ${
                  bulkTab === 'generator'
                    ? 'border-emerald-600 text-emerald-700 bg-emerald-50/50'
                    : 'border-transparent text-slate-500 hover:text-slate-800'
                }`}
              >
                <Zap className="w-4 h-4 text-amber-500" />
                <span>⚡ Generator Penomoran Otomatis</span>
              </button>
            </div>

            {/* Body */}
            <div className="overflow-y-auto py-4 space-y-4 text-xs pr-1">
              {/* Tab 1: Excel Upload */}
              {bulkTab === 'excel' && (
                <div className="space-y-3.5">
                  <div className="bg-[#faf8f4] border border-[#dcd7cb] p-3.5 sm:p-4 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs shadow-2xs">
                    <div className="space-y-1">
                      <div className="flex items-center space-x-2">
                        <span className="font-extrabold text-[#24211c]">Format 5 Kolom Penambahan Login yang Dibutuhkan:</span>
                        <span className="text-[9.5px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
                          Resmi
                        </span>
                      </div>
                      <p className="text-[11px] text-[#7c7b77] leading-relaxed">
                        Kolom: <strong>1. ID Personalia</strong> • <strong>2. Nama Lengkap</strong> • <strong>3. Pilihan Role</strong> • <strong>4. Username</strong> • <strong>5. Password (&gt; 6 Angka)</strong> • <strong>6. No. WhatsApp (WA)</strong>
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={handleDownloadExcelTemplate}
                      className="shrink-0 flex items-center justify-center space-x-1.5 px-3.5 py-2 bg-white hover:bg-[#f2eee3] text-[#8a7c4c] border border-[#8a7c4c]/40 font-bold rounded-xl shadow-2xs transition text-xs cursor-pointer"
                    >
                      <Download className="w-4 h-4" />
                      <span>Unduh Template (.xlsx)</span>
                    </button>
                  </div>

                  {/* Drag and Drop / File Input Box */}
                  <div className="border-2 border-dashed border-[#dcd7cb] hover:border-[#8a7c4c] rounded-2xl p-5 text-center bg-[#fcfbf9] hover:bg-white transition cursor-pointer relative">
                    <input
                      type="file"
                      accept=".xlsx, .xls"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) handleExcelUpload(file);
                      }}
                      className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                    />
                    <div className="flex flex-col items-center justify-center space-y-2 pointer-events-none">
                      <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-700 flex items-center justify-center border border-emerald-200">
                        {isParsingExcel ? (
                          <RefreshCw className="w-6 h-6 animate-spin text-emerald-600" />
                        ) : (
                          <Upload className="w-6 h-6" />
                        )}
                      </div>
                      <div>
                        <p className="font-bold text-xs text-slate-800">
                          {excelFile ? excelFile.name : 'Pilih atau Seret Berkas Excel (.xlsx / .xls) ke Sini'}
                        </p>
                        <p className="text-[11px] text-slate-500 mt-0.5">
                          {excelFile
                            ? `Ukuran file: ${(excelFile.size / 1024).toFixed(1)} KB • Klik untuk mengganti berkas`
                            : 'Mendukung ratusan baris akun panitia & petugas sekaligus'}
                        </p>
                      </div>
                    </div>
                  </div>

                  {excelParseError && (
                    <div className="bg-rose-50 border border-rose-200 text-rose-800 p-3 rounded-xl text-xs flex items-center space-x-2">
                      <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
                      <span>{excelParseError}</span>
                    </div>
                  )}

                  {/* Parsed Excel Preview Table */}
                  {parsedExcelAccounts.length > 0 && (
                    <div className="space-y-2 pt-2">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-2">
                          <span className="font-extrabold text-slate-800">
                            Hasil Pembacaan Berkas Excel ({parsedExcelAccounts.length} Akun)
                          </span>
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-black bg-emerald-100 text-emerald-800">
                            {parsedExcelAccounts.filter((a) => a.isValid && !a.isExisting).length} Siap Diimpor
                          </span>
                          {parsedExcelAccounts.filter((a) => a.isExisting).length > 0 && (
                            <span className="px-2 py-0.5 rounded-full text-[10px] font-black bg-amber-100 text-amber-800">
                              {parsedExcelAccounts.filter((a) => a.isExisting).length} Sudah Terdaftar
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="max-h-60 overflow-y-auto border border-slate-200 rounded-2xl divide-y divide-slate-100 bg-white">
                        <table className="w-full text-left border-collapse text-[11px]">
                          <thead className="bg-slate-50 sticky top-0 border-b border-slate-200 text-slate-600 font-bold">
                            <tr>
                              <th className="py-2 px-2.5 text-center w-8">No</th>
                              <th className="py-2 px-2.5">ID Personalia</th>
                              <th className="py-2 px-2.5">Nama Lengkap</th>
                              <th className="py-2 px-2.5">Pilihan Role</th>
                              <th className="py-2 px-2.5">Username</th>
                              <th className="py-2 px-2.5">No. WA</th>
                              <th className="py-2 px-2.5">Password</th>
                              <th className="py-2 px-2.5 text-right">Status</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-100 font-mono">
                            {parsedExcelAccounts.map((item, idx) => (
                              <tr
                                key={idx}
                                className={
                                  item.isExisting
                                    ? 'bg-amber-50/50 text-slate-500'
                                    : !item.isValid
                                    ? 'bg-rose-50/50'
                                    : 'hover:bg-slate-50'
                                }
                              >
                                <td className="py-2 px-2.5 text-center text-slate-400 font-sans">{idx + 1}</td>
                                <td className="py-2 px-2.5 font-bold text-slate-800">{item.idPersonalia}</td>
                                <td className="py-2 px-2.5 font-bold font-sans text-slate-900">{item.name}</td>
                                <td className="py-2 px-2.5 font-sans">
                                  <span
                                    className={`px-2 py-0.5 rounded-md text-[10px] font-bold ${
                                      item.category === 'admin'
                                        ? 'bg-emerald-100 text-emerald-800'
                                        : 'bg-sky-100 text-sky-800'
                                    }`}
                                  >
                                    {item.roleOption.label}
                                  </span>
                                </td>
                                <td className="py-2 px-2.5 text-slate-700">{item.username}</td>
                                <td className="py-2 px-2.5 text-emerald-700">{item.phone || '-'}</td>
                                <td className="py-2 px-2.5 text-slate-700">{item.defaultPin}</td>
                                <td className="py-2 px-2.5 text-right font-sans">
                                  {item.isExisting ? (
                                    <span className="text-[10px] font-bold text-amber-700 bg-amber-100 px-2 py-0.5 rounded">
                                      Sudah Ada
                                    </span>
                                  ) : !item.isValid ? (
                                    <span
                                      className="text-[10px] font-bold text-rose-700 bg-rose-100 px-2 py-0.5 rounded"
                                      title={item.errors.join(', ')}
                                    >
                                      Error ({item.errors[0]})
                                    </span>
                                  ) : (
                                    <span className="text-[10px] font-bold text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded flex items-center justify-end">
                                      <Check className="w-3 h-3 mr-0.5" />
                                      Siap
                                    </span>
                                  )}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Tab 2: Generator */}
              {bulkTab === 'generator' && (
                <div className="space-y-3">
                  <div className="bg-sky-50 border border-sky-200 p-3 rounded-2xl text-sky-900 text-[11px] leading-relaxed">
                    <strong>Generator Cepat:</strong> Cocok jika Anda ingin menyiapkan 50, 100, atau 150 akun bernomor urut untuk dibagikan kepada para penilai / pemeriksa lapangan.
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div className="sm:col-span-2">
                      <label className="block font-extrabold text-slate-700 mb-1">Awalan Nama Akun:</label>
                      <input
                        type="text"
                        value={genPrefix}
                        onChange={(e) => setGenPrefix(e.target.value)}
                        placeholder="Contoh: Petugas Penilai"
                        className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                      />
                      <span className="text-[10px] text-slate-400 mt-0.5 block">
                        Akan menjadi: {genPrefix || 'Akun'} 01, {genPrefix || 'Akun'} 02, dst.
                      </span>
                    </div>

                    <div>
                      <label className="block font-extrabold text-slate-700 mb-1">Jumlah Akun:</label>
                      <input
                        type="number"
                        min={1}
                        max={200}
                        value={genCount}
                        onChange={(e) => setGenCount(parseInt(e.target.value) || 1)}
                        className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono font-bold focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                      />
                      <span className="text-[10px] text-slate-400 mt-0.5 block">
                        Bisa hingga 150+ akun
                      </span>
                    </div>
                  </div>

                  {/* Default Settings For Generator */}
                  <div className="bg-slate-50 p-3.5 rounded-2xl border border-slate-200 space-y-3">
                    <span className="font-black text-slate-700 block uppercase tracking-wider text-[10px]">
                      ⚙️ Pengaturan Default Generator:
                    </span>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <div>
                        <label className="block font-bold text-slate-600 mb-1 text-[11px]">
                          Default Jabatan:
                        </label>
                        <input
                          type="text"
                          value={bulkDefaultRole}
                          onChange={(e) => setBulkDefaultRole(e.target.value)}
                          className="w-full px-2.5 py-1.5 bg-white border border-slate-200 rounded-xl text-xs font-medium focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                        />
                      </div>

                      <div>
                        <label className="block font-bold text-slate-600 mb-1 text-[11px]">
                          Pilihan Role & Akses:
                        </label>
                        <select
                          value={bulkDefaultAccountType}
                          onChange={(e) => {
                            const val = e.target.value as AccountRoleType;
                            setBulkDefaultAccountType(val);
                            const opt = getRoleOptionById(val);
                            setBulkDefaultCategory(opt.category);
                          }}
                          className="w-full px-2.5 py-1.5 bg-white border border-slate-200 rounded-xl text-xs font-bold text-slate-800 focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                        >
                          {ACCOUNT_ROLE_OPTIONS.map((opt) => (
                            <option key={opt.id} value={opt.id}>
                              {opt.label}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label className="block font-bold text-slate-600 mb-1 text-[11px]">
                          Pola Password:
                        </label>
                        <div className="flex items-center space-x-1">
                          <select
                            value={bulkPinMode}
                            onChange={(e) => setBulkPinMode(e.target.value as 'same' | 'random')}
                            className="px-2 py-1.5 bg-white border border-slate-200 rounded-xl text-[11px] font-bold text-slate-800 focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                          >
                            <option value="same">Password Sama</option>
                            <option value="random">Acak (&gt; 6 digit)</option>
                          </select>
                          {bulkPinMode === 'same' && (
                            <input
                              type="text"
                              maxLength={16}
                              value={bulkCustomPin}
                              onChange={(e) => setBulkCustomPin(e.target.value)}
                              placeholder="12345678"
                              className="w-24 px-2 py-1.5 bg-white border border-slate-200 rounded-xl text-xs font-mono font-bold text-center focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                            />
                          )}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Generator Preview List */}
                  <div className="space-y-2 border-t border-slate-200 pt-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-2">
                        <span className="font-extrabold text-slate-800">
                          Pratinjau Akun ({generatedBulkAccounts.length} Terdeteksi)
                        </span>
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-black bg-emerald-100 text-emerald-800">
                          {generatedBulkAccounts.filter((t) => !t.isExisting).length} Akun Baru Siap Dibuat
                        </span>
                        {generatedBulkAccounts.filter((t) => t.isExisting).length > 0 && (
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-black bg-amber-100 text-amber-800">
                            {generatedBulkAccounts.filter((t) => t.isExisting).length} Sudah Terdaftar
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="max-h-48 overflow-y-auto border border-slate-200 rounded-2xl divide-y divide-slate-100 bg-slate-50/50">
                      {generatedBulkAccounts.slice(0, 15).map((item, idx) => (
                        <div
                          key={idx}
                          className={`p-2.5 flex items-center justify-between text-xs ${
                            item.isExisting ? 'bg-amber-50/60 opacity-60' : 'bg-white'
                          }`}
                        >
                          <div className="flex items-center space-x-2 truncate">
                            <span className="font-mono text-slate-400 text-[10px] w-5 text-right shrink-0">
                              {idx + 1}.
                            </span>
                            <span className="font-mono text-[10px] font-black bg-emerald-50 text-emerald-800 px-1.5 py-0.5 rounded border border-emerald-200 shrink-0">
                              {item.idPersonalia}
                            </span>
                            <span className="font-bold text-slate-900 truncate">{item.name}</span>
                            <span className="text-[10px] text-slate-500 truncate">• {item.role}</span>
                          </div>
                          <div className="flex items-center space-x-2 shrink-0">
                            <span className="font-mono text-[10px] bg-slate-100 px-2 py-0.5 rounded text-slate-700 font-bold border border-slate-200">
                              Password: {item.defaultPin}
                            </span>
                            {item.isExisting ? (
                              <span className="text-[10px] text-amber-700 font-bold bg-amber-100 px-1.5 py-0.5 rounded">
                                Sudah Ada
                              </span>
                            ) : (
                              <span className="text-[10px] text-emerald-700 font-bold bg-emerald-100 px-1.5 py-0.5 rounded flex items-center">
                                <Check className="w-3 h-3 mr-0.5" />
                                Siap Dibuat
                              </span>
                            )}
                          </div>
                        </div>
                      ))}
                      {generatedBulkAccounts.length > 15 && (
                        <div className="p-2 text-center text-[10px] font-bold text-slate-500 bg-slate-100">
                          ... dan {generatedBulkAccounts.length - 15} akun lainnya siap diproses sekaligus.
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Footer Buttons & Progress */}
            <div className="pt-3 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-3 shrink-0 bg-white">
              <div className="text-[11px] text-slate-500 flex items-center space-x-1.5">
                <Database className="w-4 h-4 text-emerald-600" />
                <span>Koneksi Realtime Cloud Firestore • Siap Multi-User</span>
              </div>

              <div className="flex items-center space-x-2 w-full sm:w-auto justify-end">
                <button
                  type="button"
                  onClick={() => setIsBulkModalOpen(false)}
                  disabled={isBulkSubmitting}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl font-bold transition cursor-pointer disabled:opacity-30"
                >
                  Batal
                </button>
                <button
                  type="button"
                  onClick={handleSaveBulk}
                  disabled={
                    isBulkSubmitting ||
                    (bulkTab === 'excel'
                      ? parsedExcelAccounts.filter((t) => t.isValid && !t.isExisting).length === 0
                      : generatedBulkAccounts.filter((t) => !t.isExisting).length === 0)
                  }
                  className="px-5 py-2 bg-[#1e3a29] hover:bg-[#2d5a3f] text-white font-black rounded-xl shadow-md transition flex items-center space-x-2 cursor-pointer disabled:opacity-40"
                >
                  {isBulkSubmitting ? (
                    <>
                      <RefreshCw className="w-4 h-4 animate-spin text-emerald-300" />
                      <span>
                        Menyimpan ke Cloud ({bulkProgress?.current || 0} / {bulkProgress?.total || 0})...
                      </span>
                    </>
                  ) : (
                    <>
                      <CheckCircle2 className="w-4 h-4 text-emerald-300" />
                      <span>
                        {bulkTab === 'excel'
                          ? `Impor ${parsedExcelAccounts.filter((t) => t.isValid && !t.isExisting).length} Akun ke Sistem`
                          : `Simpan ${generatedBulkAccounts.filter((t) => !t.isExisting).length} Akun Baru`}
                      </span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Modal Konfirmasi Hapus Akun (In-App Dialog, Aktif & Berfungsi Penuh) */}
      {accountToDelete && (
        <div className="fixed inset-0 z-50 bg-[#24211c]/60 backdrop-blur-sm flex items-center justify-center p-4 animate-fadeIn">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-[rgba(36,33,28,0.15)] space-y-4 animate-scale-up">
            <div className="flex items-center space-x-3 text-rose-600">
              <div className="w-12 h-12 rounded-2xl bg-rose-100 flex items-center justify-center shrink-0">
                <Trash2 className="w-6 h-6 text-rose-600" />
              </div>
              <div>
                <h3 className="text-base sm:text-lg font-black text-[#24211c]">
                  Konfirmasi Hapus Akun
                </h3>
                <p className="text-xs text-slate-500">
                  Tindakan ini permanen dan menghapus akun dari sistem
                </p>
              </div>
            </div>

            <div className="bg-[#fcfbf9] border border-[rgba(36,33,28,0.1)] rounded-2xl p-4 space-y-2 text-xs">
              <div className="flex justify-between items-center py-1 border-b border-slate-200/60">
                <span className="text-slate-500 font-semibold">Nama:</span>
                <span className="font-bold text-[#24211c]">{accountToDelete.name}</span>
              </div>
              <div className="flex justify-between items-center py-1 border-b border-slate-200/60">
                <span className="text-slate-500 font-semibold">ID Personalia:</span>
                <span className="font-mono font-bold text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                  {accountToDelete.idPersonalia || accountToDelete.id}
                </span>
              </div>
              <div className="flex justify-between items-center py-1 border-b border-slate-200/60">
                <span className="text-slate-500 font-semibold">Username:</span>
                <span className="font-mono font-bold text-slate-800">
                  {accountToDelete.username || '-'}
                </span>
              </div>
              <div className="flex justify-between items-center py-1">
                <span className="text-slate-500 font-semibold">Jabatan / Role:</span>
                <span className="font-bold text-slate-800">{accountToDelete.role}</span>
              </div>
            </div>

            <div className="bg-rose-50 border border-rose-200 text-rose-800 p-3 rounded-2xl text-xs flex items-start space-x-2">
              <AlertCircle className="w-4 h-4 shrink-0 text-rose-600 mt-0.5" />
              <p className="leading-relaxed">
                Apakah Anda yakin ingin menghapus akun ini? Data akun yang dihapus tidak dapat dipulihkan kembali.
              </p>
            </div>

            <div className="flex items-center justify-end space-x-2.5 pt-2">
              <button
                type="button"
                onClick={() => setAccountToDelete(null)}
                disabled={isDeletingAccount}
                className="px-4 py-2.5 rounded-xl border border-[rgba(36,33,28,0.2)] text-slate-700 text-xs font-bold hover:bg-slate-100 transition cursor-pointer"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={handleConfirmDelete}
                disabled={isDeletingAccount}
                className="flex items-center space-x-1.5 px-4 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-extrabold shadow-sm transition cursor-pointer disabled:opacity-50"
              >
                <Trash2 className="w-4 h-4" />
                <span>{isDeletingAccount ? 'Menghapus...' : 'Ya, Hapus Akun'}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
