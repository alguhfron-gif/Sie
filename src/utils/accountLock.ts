import { CommitteeAccount, Nomination, UserSession } from '../types';

export const UNLOCK_CONTACT_PHONE = '082260978266';

export function buildUnlockWhatsAppUrl(accountName?: string, identifier?: string): string {
  const details = [
    accountName ? `Nama Akun: ${accountName}` : '',
    identifier ? `ID/Username: ${identifier}` : '',
  ]
    .filter(Boolean)
    .join('\n');

  const msg = `Assalamu'alaikum Wr. Wb.\n\nMohon izin kepada Panitia Sie Penganugerahan untuk membuka kembali izin login akun kami karena ada data nominasi yang perlu diubah/diperbaiki.${details ? `\n\n${details}` : ''}\n\nTerima kasih.`;
  return `https://wa.me/6282260978266?text=${encodeURIComponent(msg)}`;
}

export function isAdminAccount(
  acc?: Pick<CommitteeAccount, 'category' | 'accountType' | 'role'> | Pick<UserSession, 'category' | 'accountType' | 'role'> | null
): boolean {
  if (!acc) return false;
  if (acc.category === 'admin' || acc.accountType === 'panitia') return true;
  if (acc.category === 'petugas') return false;
  return (acc.role || '').toUpperCase().includes('ADMIN');
}

export function doesNominationBelongToAccount(nom: Nomination, acc: CommitteeAccount): boolean {
  const accId = (acc.id || '').trim();
  const accUsername = (acc.username || '').trim().toLowerCase();
  const accIdPers = (acc.idPersonalia || '').trim().toLowerCase();
  const accName = (acc.name || '').trim().toLowerCase();

  const nomAccountId = (nom.pengusulAccountId || '').trim();
  const nomUsername = (nom.pengusulUsername || '').trim().toLowerCase();
  const nomIdPers = (nom.pengusulIdPersonalia || '').trim().toLowerCase();
  const nomPengusul = (nom.pengusulNama || '').trim().toLowerCase();
  const nomNominator = (nom.nominatorName || '').trim().toLowerCase();

  if (accId && nomAccountId && nomAccountId === accId) return true;
  if (accUsername && nomUsername && nomUsername === accUsername) return true;
  if (accIdPers && nomIdPers && nomIdPers === accIdPers) return true;
  if (accName && nomPengusul && nomPengusul === accName) return true;
  if (accName && nomNominator && nomNominator === accName) return true;

  return false;
}

export function isSubmittedNominationForLock(nom: Nomination): boolean {
  if (nom.isLocked === true) return true;
  return Boolean(nom.pengusulAccountId || nom.pengusulUsername || nom.pengusulIdPersonalia);
}

export function isAccountLoginBlocked(
  acc?: CommitteeAccount | null,
  nominations?: Nomination[]
): boolean {
  if (!acc) return false;
  if (isAdminAccount(acc)) return false;
  if (acc.loginLocked === true) return true;
  if (acc.loginLocked === false) return false;

  // Legacy reconciliation: if lock status hasn't been explicitly set or unlocked by admin yet,
  // check if this officer account has already sent a nomination.
  if (!acc.loginUnlockedAt && nominations && nominations.length > 0) {
    return nominations.some(
      (nom) => isSubmittedNominationForLock(nom) && doesNominationBelongToAccount(nom, acc)
    );
  }

  return false;
}

export function findMatchingCommitteeAccount(
  accounts: CommitteeAccount[],
  session?: Pick<UserSession, 'id' | 'idPersonalia' | 'username' | 'name'> | null
): CommitteeAccount | undefined {
  if (!session || !accounts || accounts.length === 0) return undefined;

  return accounts.find(
    (a) =>
      a.id === session.id ||
      (Boolean(a.idPersonalia) &&
        Boolean(session.idPersonalia) &&
        a.idPersonalia!.trim().toUpperCase() === session.idPersonalia!.trim().toUpperCase()) ||
      (Boolean(a.username) &&
        Boolean(session.username) &&
        a.username!.trim().toLowerCase() === session.username!.trim().toLowerCase()) ||
      a.name.trim().toUpperCase() === session.name.trim().toUpperCase()
  );
}
