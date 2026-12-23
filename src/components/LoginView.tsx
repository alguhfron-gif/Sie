import React, { useState, useEffect } from 'react';
import {
  User,
  Lock,
  ArrowRight,
  AlertCircle,
  ShieldCheck,
  CheckCircle2,
  Eye,
  EyeOff,
  ShieldAlert,
  Film,
  Image as ImageIcon,
  Phone,
  Copy,
  Check,
  Loader2,
  MessageCircle,
} from 'lucide-react';
import { UserSession, CommitteeAccount } from '../types';
import { INITIAL_ACCOUNTS } from '../data/initialData';
import { MiladLogo } from './MiladLogo';
import { getRoleOptionById } from '../utils/accountRoles';
import { NominationGuideModal } from './NominationGuideModal';
import {
  UNLOCK_CONTACT_PHONE,
  buildUnlockWhatsAppUrl,
  isAdminAccount,
  isAccountLoginBlocked,
} from '../utils/accountLock';
import {
  fetchLatestCommitteeAccountById,
  fetchNominationsOnceForLockCheck,
  lockCommitteeAccountLoginInFirestore,
} from '../services/committeeService';

interface LoginViewProps {
  onLoginSuccess: (user: UserSession, freshAccount?: CommitteeAccount) => void;
  accounts?: CommitteeAccount[];
  initialBlockedAccount?: CommitteeAccount | null;
}

export const LoginView: React.FC<LoginViewProps> = ({
  onLoginSuccess,
  accounts,
  initialBlockedAccount = null,
}) => {
  const memberList = accounts && accounts.length > 0 ? accounts : INITIAL_ACCOUNTS;

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [blockedAccount, setBlockedAccount] = useState<CommitteeAccount | null>(initialBlockedAccount);
  const [isVerifying, setIsVerifying] = useState(false);
  const [copiedPhone, setCopiedPhone] = useState(false);
  const [isGuideOpen, setIsGuideOpen] = useState(false);
  const [guideMode, setGuideMode] = useState<'video' | 'poster'>('video');

  useEffect(() => {
    if (initialBlockedAccount) {
      setBlockedAccount(initialBlockedAccount);
    }
  }, [initialBlockedAccount]);

  const handleCopyUnlockPhone = () => {
    try {
      navigator.clipboard.writeText(UNLOCK_CONTACT_PHONE);
      setCopiedPhone(true);
      setTimeout(() => setCopiedPhone(false), 3000);
    } catch {}
  };

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setBlockedAccount(null);

    const trimmedUser = username.trim();
    const trimmedPass = password.trim();

    if (!trimmedUser) {
      setErrorMsg('Silakan masukkan nama akun atau ID terdaftar Anda.');
      return;
    }

    if (!trimmedPass) {
      setErrorMsg('Silakan masukkan kata sandi / PIN akun Anda.');
      return;
    }

    // 1. Cari akun terdaftar dengan prioritas ketat: ID Sistem -> Username -> ID Personalia -> Nama
    //    (mendukung akun yang berbagi ID Personalia sama dengan mencocokkan password masing-masing)
    const userLower = trimmedUser.toLowerCase();
    const byId = memberList.filter((m) => m.id.toLowerCase().trim() === userLower);
    const byUsername = memberList.filter((m) => m.username && m.username.toLowerCase().trim() === userLower);
    const byIdPers = memberList.filter((m) => m.idPersonalia && m.idPersonalia.toLowerCase().trim() === userLower);
    const byName = memberList.filter((m) => m.name.toLowerCase().trim() === userLower);

    const candidates: CommitteeAccount[] =
      byId.length > 0
        ? byId
        : byUsername.length > 0
        ? byUsername
        : byIdPers.length > 0
        ? byIdPers
        : byName;

    if (candidates.length === 0) {
      setErrorMsg('Username / ID Personalia dan password Anda salah, mohon diperhatikan lagi cara tulisnya.');
      return;
    }

    setIsVerifying(true);
    try {
      // Ambil status akun terbaru dari Firestore agar kunci / buka izin lintas perangkat langsung berlaku
      let effectiveMember: CommitteeAccount | null = null;
      for (const candidate of candidates) {
        const latestRemote = await fetchLatestCommitteeAccountById(candidate.id);
        const merged: CommitteeAccount = latestRemote ? { ...candidate, ...latestRemote } : candidate;
        const registeredPin = (merged.defaultPin || '12345678').trim();
        if (trimmedPass === registeredPin) {
          effectiveMember = merged;
          break;
        }
      }

      // Verifikasi password terlebih dahulu sebelum memeriksa status kunci akun (menjaga privasi akun)
      if (!effectiveMember) {
        setErrorMsg('Username / ID Personalia dan password Anda salah, mohon diperhatikan lagi cara tulisnya.');
        return;
      }

      // 2. Terapkan ketentuan privasi satu kali pengisian untuk akun non-admin (Petugas)
      //    Jika admin sudah membuka izin (loginLocked === false), langsung izinkan masuk.
      if (!isAdminAccount(effectiveMember) && effectiveMember.loginLocked !== false) {
        let isBlocked = isAccountLoginBlocked(effectiveMember);

        // Jika status lock belum pernah tercatat secara eksplisit & belum dibuka admin, cek riwayat usulan
        if (!isBlocked && effectiveMember.loginLocked === undefined && !effectiveMember.loginUnlockedAt) {
          const existingNoms = await fetchNominationsOnceForLockCheck();
          if (existingNoms.length > 0 && isAccountLoginBlocked(effectiveMember, existingNoms)) {
            isBlocked = true;
            void lockCommitteeAccountLoginInFirestore(effectiveMember).catch(() => {});
          }
        }

        if (isBlocked) {
          setBlockedAccount(effectiveMember);
          setPassword('');
          return;
        }
      }

      // 3. Login berhasil sesuai role resmi yang ditentukan
      const resolvedRoleOption = getRoleOptionById(
        effectiveMember.accountType || (effectiveMember.category === 'admin' ? 'panitia' : 'madrasah')
      );
      const resolvedCategory: 'admin' | 'petugas' = resolvedRoleOption.category;
      const session: UserSession = {
        id: effectiveMember.id,
        idPersonalia: effectiveMember.idPersonalia,
        username: effectiveMember.username,
        name: effectiveMember.name,
        role: `${effectiveMember.role} (${resolvedRoleOption.name.toUpperCase()})`,
        category: resolvedCategory,
        accountType: resolvedRoleOption.id,
        authType: 'committee',
        email: `${effectiveMember.name.toLowerCase().replace(/[^a-z0-9]/g, '')}@penganugerahan.id`,
        phone: effectiveMember.phone || '',
        loginTime: new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }),
      };

      onLoginSuccess(session, effectiveMember);
    } finally {
      setIsVerifying(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#efede7] text-[#24211c] flex flex-col justify-between relative overflow-hidden font-sans">
      {/* Top Sidogiri Tricolor Accent */}
      <div aria-hidden="true" className="grid grid-cols-[26%_1fr_8%] h-2 w-full shrink-0">
        <span className="bg-[#8a7c4c]"></span>
        <span className="bg-[#e5e2da]"></span>
        <span className="bg-[#7c7b77]"></span>
      </div>

      {/* Main Login Center Card */}
      <div className="flex-1 flex items-center justify-center p-4 my-auto">
        <div className="w-full max-w-md space-y-5">
          {/* Header Brand */}
          <div className="text-center space-y-3">
            <div className="flex justify-center">
              <div className="relative p-1 group">
                <MiladLogo size="xl" className="w-20 h-20 drop-shadow-md" />
                <div className="absolute -bottom-1 -right-1 w-7 h-7 rounded-full bg-[#fcfbf9] border border-[#c3b68b] shadow-xs flex items-center justify-center pointer-events-none">
                  <img
                    src="/logo-needle.png"
                    alt=""
                    className="w-5 h-5 object-contain animate-needle-float"
                  />
                </div>
              </div>
            </div>

            <div>
              <span className="inline-flex items-center space-x-1.5 text-[10px] font-extrabold uppercase tracking-wider text-[#675c37] bg-[#f2eee3] border border-[#c3b68b]/40 px-3 py-0.5 rounded-full shadow-2xs">
                <CheckCircle2 className="w-3 h-3 text-[#8a7c4c]" />
                <span>MILAD PONDOK PESANTREN SIDOGIRI</span>
              </span>
              <h1 className="text-2xl font-black text-[#24211c] tracking-tight mt-1.5">
                SIE PENGANUGERAHAN
              </h1>
              <p className="text-xs text-[#7c7b77] font-medium mt-0.5">
                Portal Autentikasi Panitia & Verifikasi Resmi
              </p>
            </div>
          </div>

          {/* White Card Container */}
          <div className="bg-white border border-[#e8e4da] rounded-3xl p-6 sm:p-7 shadow-sm space-y-4">
            {blockedAccount && (
              <div className="bg-amber-50 border border-amber-300 text-amber-950 p-4 rounded-2xl text-xs space-y-3 animate-fadeIn">
                <div className="flex items-start space-x-2.5">
                  <div className="w-8 h-8 rounded-xl bg-amber-100 border border-amber-300 text-amber-700 flex items-center justify-center shrink-0">
                    <Lock className="w-4 h-4" />
                  </div>
                  <div className="space-y-1">
                    <p className="font-black text-amber-950 text-xs sm:text-[13px]">
                      Akses Login Akun Terkunci (Sudah Mengirim Data)
                    </p>
                    <p className="text-[11.5px] text-amber-900 leading-relaxed">
                      Akun <strong>{blockedAccount.name}</strong> sudah pernah masuk dan mengirim data nominasi. Sesuai ketentuan privasi, akun yang sudah mengirim data hanya mendapat kesempatan <strong>1 kali pengisian</strong> dan otomatis tidak dapat login kembali.
                    </p>
                  </div>
                </div>

                <div className="bg-white/90 border border-amber-200 rounded-xl p-3 space-y-2">
                  <p className="text-[11px] text-[#24211c] leading-relaxed font-medium">
                    Apabila Anda perlu masuk kembali untuk <strong>mengubah atau memperbaiki data nominasi</strong>, silakan hubungi nomor kami{' '}
                    <strong className="font-mono text-emerald-800">{UNLOCK_CONTACT_PHONE}</strong> untuk membuka izin login kembali.
                  </p>
                  <div className="flex flex-wrap items-center gap-2 pt-0.5">
                    <a
                      href={buildUnlockWhatsAppUrl(
                        blockedAccount.name,
                        blockedAccount.idPersonalia || blockedAccount.username
                      )}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex-1 min-w-[170px] py-2 px-3 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-[11px] font-extrabold flex items-center justify-center space-x-1.5 transition shadow-2xs"
                    >
                      <MessageCircle className="w-3.5 h-3.5 shrink-0" />
                      <span>Hubungi WA ({UNLOCK_CONTACT_PHONE})</span>
                    </a>
                    <a
                      href={`tel:${UNLOCK_CONTACT_PHONE}`}
                      className="py-2 px-3 bg-[#faf8f4] hover:bg-[#f2eee3] border border-[#dcd7cb] text-[#24211c] rounded-xl text-[11px] font-bold flex items-center space-x-1 transition"
                      title="Telepon Admin"
                    >
                      <Phone className="w-3.5 h-3.5 text-[#8a7c4c]" />
                      <span>Telepon</span>
                    </a>
                    <button
                      type="button"
                      onClick={handleCopyUnlockPhone}
                      className="py-2 px-3 bg-[#faf8f4] hover:bg-[#f2eee3] border border-[#dcd7cb] text-[#675c37] rounded-xl text-[11px] font-bold flex items-center space-x-1 transition cursor-pointer"
                      title="Salin nomor kontak"
                    >
                      {copiedPhone ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-emerald-600" />
                          <span className="text-emerald-700">Tersalin</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5 text-[#8a7c4c]" />
                          <span>Salin</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </div>
            )}

            {errorMsg && (
              <div className="bg-rose-50 border border-rose-200 text-rose-800 p-3.5 rounded-2xl text-xs flex items-start space-x-2.5 font-medium animate-fadeIn">
                <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                <span className="leading-relaxed">{errorMsg}</span>
              </div>
            )}

            {/* Form Login Mandiri */}
            <form onSubmit={handleLoginSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-[#24211c] mb-1.5">
                  Username / ID Personalia Terdaftar
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-[#7c7b77] absolute left-3.5 top-3" />
                  <input
                    type="text"
                    required
                    autoFocus
                    placeholder="Masukkan Username atau ID Personalia (contoh: PERS-001 / birril.walid)"
                    value={username}
                    onChange={(e) => {
                      setUsername(e.target.value);
                      setErrorMsg(null);
                      setBlockedAccount(null);
                    }}
                    className="w-full pl-10 pr-4 py-2.5 bg-[#faf8f4] border border-[#dcd7cb] rounded-xl text-xs text-[#24211c] placeholder-[#a9a7a2] focus:outline-none focus:ring-2 focus:ring-[#8a7c4c]/30 focus:border-[#8a7c4c] focus:bg-white font-semibold transition shadow-2xs"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#24211c] mb-1.5">
                  Kata Sandi / Password Akses (Wajib &gt; 6 Angka)
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-[#7c7b77] absolute left-3.5 top-3" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    maxLength={32}
                    required
                    placeholder="Masukkan Password / PIN (lebih dari 6 angka)"
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      setErrorMsg(null);
                    }}
                    className="w-full pl-10 pr-10 py-2.5 bg-[#faf8f4] border border-[#dcd7cb] rounded-xl text-xs text-[#24211c] placeholder-[#a9a7a2] focus:outline-none focus:ring-2 focus:ring-[#8a7c4c]/30 focus:border-[#8a7c4c] focus:bg-white font-mono transition shadow-2xs"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-2.5 text-[#7c7b77] hover:text-[#24211c] p-0.5 rounded cursor-pointer"
                    title={showPassword ? 'Sembunyikan Kata Sandi' : 'Tampilkan Kata Sandi'}
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={isVerifying}
                className="w-full py-3 bg-[#8a7c4c] hover:bg-[#675c37] active:scale-[0.99] text-white font-extrabold rounded-xl shadow-xs transition flex items-center justify-center space-x-2 text-xs sm:text-sm cursor-pointer mt-3 disabled:opacity-60"
              >
                {isVerifying ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Memeriksa Izin Akun...</span>
                  </>
                ) : (
                  <>
                    <span>Masuk ke Portal</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </form>

            {/* Protected Security Notice */}
            <div className="pt-3 border-t border-[#f2eee3] space-y-3">
              <div className="bg-[#faf8f4] border border-[#e8e4da] rounded-2xl p-3.5 flex items-start space-x-2.5 text-xs">
                <ShieldAlert className="w-4 h-4 text-[#8a7c4c] shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <p className="font-extrabold text-[#675c37] text-[11px]">Akses Terbatas & Terproteksi Privasi</p>
                  <p className="text-[10.5px] text-[#7c7b77] leading-relaxed">
                    Petugas yang <strong>belum mengirim data nominasi</strong> dapat masuk dan keluar kembali. Akun yang <strong>sudah mengirim data nominasi</strong> otomatis terkunci dan tidak dapat login kembali (hubungi <strong className="font-mono text-[#675c37]">{UNLOCK_CONTACT_PHONE}</strong> jika ingin mengubah data).
                  </p>
                </div>
              </div>

              {/* Akses Video & Gambar Petunjuk Pengisian Khusus Petugas */}
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setGuideMode('video');
                    setIsGuideOpen(true);
                  }}
                  className="py-2 px-3 bg-[#faf8f4] hover:bg-[#f2eee3] border border-[#dcd7cb] text-[#675c37] rounded-xl text-[11px] font-bold flex items-center justify-center space-x-1.5 transition cursor-pointer"
                >
                  <Film className="w-3.5 h-3.5 text-[#8a7c4c]" />
                  <span>Video Petunjuk</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setGuideMode('poster');
                    setIsGuideOpen(true);
                  }}
                  className="py-2 px-3 bg-[#faf8f4] hover:bg-[#f2eee3] border border-[#dcd7cb] text-[#675c37] rounded-xl text-[11px] font-bold flex items-center justify-center space-x-1.5 transition cursor-pointer"
                >
                  <ImageIcon className="w-3.5 h-3.5 text-[#8a7c4c]" />
                  <span>Gambar Petunjuk</span>
                </button>
              </div>
            </div>
          </div>

          {/* Footer Info */}
          <div className="text-center text-[11px] text-[#7c7b77] space-y-1">
            <p className="flex items-center justify-center space-x-1 font-medium">
              <ShieldCheck className="w-3.5 h-3.5 text-[#8a7c4c]" />
              <span>Sistem Operasional Sie Penganugerahan</span>
            </p>
            <p>© Panitia Milad Pondok Pesantren Sidogiri</p>
          </div>
        </div>
      </div>

      {/* Bottom Sidogiri Tricolor Accent */}
      <div aria-hidden="true" className="grid grid-cols-[8%_1fr_26%] h-2 w-full shrink-0">
        <span className="bg-[#7c7b77]"></span>
        <span className="bg-[#e5e2da]"></span>
        <span className="bg-[#8a7c4c]"></span>
      </div>
      <NominationGuideModal
        isOpen={isGuideOpen}
        onClose={() => setIsGuideOpen(false)}
        initialMode={guideMode}
      />
    </div>
  );
};
