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

  // Strict identity priority so duplicate idPersonalia across distinct officers never cross-match
  if (nomAccountId) {
    return Boolean(accId && nomAccountId === accId);
  }
  if (nomUsername) {
    return Boolean(accUsername && nomUsername === accUsername);
  }
  if (nomIdPers) {
    return Boolean(accIdPers && nomIdPers === accIdPers);
  }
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

  const sessionId = (session.id || '').trim();
  if (sessionId) {
    const byId = accounts.find((a) => a.id === sessionId);
    if (byId) return byId;
  }

  const sessionUsername = (session.username || '').trim().toLowerCase();
  if (sessionUsername) {
    const byUsername = accounts.find(
      (a) => Boolean(a.username) && a.username!.trim().toLowerCase() === sessionUsername
    );
    if (byUsername) return byUsername;
  }

  const sessionIdPers = (session.idPersonalia || '').trim().toUpperCase();
  if (sessionIdPers) {
    const byIdPers = accounts.filter(
      (a) => Boolean(a.idPersonalia) && a.idPersonalia!.trim().toUpperCase() === sessionIdPers
    );
    if (byIdPers.length === 1) return byIdPers[0];
    if (byIdPers.length > 1) {
      const sessionNameUpper = (session.name || '').trim().toUpperCase();
      const exactNameAmongDup = sessionNameUpper
        ? byIdPers.find((a) => a.name.trim().toUpperCase() === sessionNameUpper)
        : undefined;
      if (exactNameAmongDup) return exactNameAmongDup;
    }
  }

  const sessionName = (session.name || '').trim().toUpperCase();
  if (sessionName) {
    const byName = accounts.find((a) => a.name.trim().toUpperCase() === sessionName);
    if (byName) return byName;
  }

  return undefined;
}
