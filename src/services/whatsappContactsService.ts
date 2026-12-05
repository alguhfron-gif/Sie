import { collection, doc } from 'firebase/firestore';
import {
  db,
  resilientOnSnapshot,
  resilientSetDoc,
  resilientDeleteDoc,
  resilientBatchSetDocs,
  logFirestoreError,
  handleFirestoreError,
  OperationType,
} from '../firebase';
import { CommitteeAccount, WhatsAppContact } from '../types';
import { normalizeWhatsAppNumber } from '../utils/whatsapp';

export const WHATSAPP_CONTACTS_COLLECTION = 'whatsapp_contacts';
const ACCOUNTS_COLLECTION = 'committee_accounts';

export function buildWhatsAppContactPayload(account: CommitteeAccount): WhatsAppContact {
  const cleanAccountId = String(account.id || '').trim().slice(0, 128) || `acc-${Date.now()}`;
  const cleanName = String(account.name || '').trim().slice(0, 200) || 'TANPA NAMA';
  const cleanPhone = String(account.phone || '').trim().slice(0, 40);

  return {
    id: cleanAccountId,
    accountId: cleanAccountId,
    idPersonalia: account.idPersonalia ? String(account.idPersonalia).trim().slice(0, 80) : '',
    username: account.username ? String(account.username).trim().slice(0, 100) : '',
    name: cleanName,
    role: String(account.role || '').trim().slice(0, 150),
    category: account.category === 'admin' ? 'admin' : 'petugas',
    accountType: account.accountType || (account.category === 'admin' ? 'panitia' : 'madrasah'),
    phone: cleanPhone,
    whatsappNormalized: normalizeWhatsAppNumber(cleanPhone),
    updatedAt: new Date().toISOString(),
  };
}

export function subscribeWhatsAppContacts(
  onSuccess: (data: WhatsAppContact[]) => void,
  onError?: (error: unknown) => void
) {
  const colRef = collection(db, WHATSAPP_CONTACTS_COLLECTION);

  return resilientOnSnapshot(
    colRef,
    (snapshot) => {
      const items: WhatsAppContact[] = [];
      snapshot.forEach((docSnap) => {
        items.push({
          ...(docSnap.data() as Omit<WhatsAppContact, 'id'>),
          id: docSnap.id,
        });
      });
      onSuccess(items);
    },
    (error) => {
      console.warn('Firestore onSnapshot notice for whatsapp_contacts:', error);
      if (onError) onError(error);
      logFirestoreError(error, OperationType.GET, WHATSAPP_CONTACTS_COLLECTION);
    }
  );
}

export async function saveWhatsAppContactToFirestore(
  account: CommitteeAccount
): Promise<WhatsAppContact> {
  const payload = buildWhatsAppContactPayload(account);
  const docRef = doc(db, WHATSAPP_CONTACTS_COLLECTION, payload.id);

  try {
    await resilientSetDoc(docRef, JSON.parse(JSON.stringify(payload)), { merge: true });
    return payload;
  } catch (error) {
    console.error('Failed to save WhatsApp contact to Firestore:', error);
    try {
      handleFirestoreError(error, OperationType.WRITE, `${WHATSAPP_CONTACTS_COLLECTION}/${payload.id}`);
    } catch {}
    throw error;
  }
}

export async function bulkSyncWhatsAppContactsToFirestore(
  accounts: CommitteeAccount[]
): Promise<number> {
  if (!accounts || accounts.length === 0) return 0;

  const entries: Array<{ ref: ReturnType<typeof doc>; data: Record<string, any>; merge: boolean }> = [];

  accounts.forEach((acc) => {
    const payload = buildWhatsAppContactPayload(acc);
    entries.push({
      ref: doc(db, WHATSAPP_CONTACTS_COLLECTION, payload.id),
      data: JSON.parse(JSON.stringify(payload)),
      merge: true,
    });
    entries.push({
      ref: doc(db, ACCOUNTS_COLLECTION, acc.id),
      data: JSON.parse(
        JSON.stringify({
          ...acc,
          phone: payload.phone,
        })
      ),
      merge: true,
    });
  });

  try {
    await resilientBatchSetDocs(entries);
    return accounts.length;
  } catch (error) {
    console.error('Failed batch sync WhatsApp contacts to Firestore:', error);
    try {
      handleFirestoreError(error, OperationType.WRITE, WHATSAPP_CONTACTS_COLLECTION);
    } catch {}
    throw error;
  }
}

export async function deleteWhatsAppContactFromFirestore(accountId: string): Promise<void> {
  const docRef = doc(db, WHATSAPP_CONTACTS_COLLECTION, accountId);
  try {
    await resilientDeleteDoc(docRef);
  } catch (error) {
    console.error('Failed to delete WhatsApp contact from Firestore:', error);
    try {
      handleFirestoreError(error, OperationType.DELETE, `${WHATSAPP_CONTACTS_COLLECTION}/${accountId}`);
    } catch {}
    throw error;
  }
}
