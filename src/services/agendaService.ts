import { doc } from 'firebase/firestore';
import {
  db,
  resilientOnSnapshot,
  resilientSetDoc,
  logFirestoreError,
  handleFirestoreError,
  OperationType,
} from '../firebase';
import { AgendaDeadline } from '../types';

const SETTINGS_COLLECTION = 'settings';
const AGENDA_DOC_ID = 'agenda_deadlines';
const STORAGE_KEY = 'sie_agenda_deadlines';

function readLocalAgendaDeadlines(): AgendaDeadline[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveLocalAgendaDeadlines(items: AgendaDeadline[]): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  } catch {}
}

export function getInitialAgendaDeadlines(): AgendaDeadline[] {
  return readLocalAgendaDeadlines();
}

export function subscribeAgendaDeadlines(
  onSuccess: (items: AgendaDeadline[]) => void,
  onError?: (error: unknown) => void
) {
  const docRef = doc(db, SETTINGS_COLLECTION, AGENDA_DOC_ID);

  return resilientOnSnapshot(
    docRef,
    (snapshot) => {
      if (!snapshot.exists()) {
        onSuccess(readLocalAgendaDeadlines());
        return;
      }
      const data = snapshot.data() as { items?: AgendaDeadline[] };
      const items = Array.isArray(data?.items)
        ? data.items.filter((item) => item && item.id && item.title && item.targetDate)
        : [];
      saveLocalAgendaDeadlines(items);
      onSuccess(items);
    },
    (error) => {
      console.warn('Firestore onSnapshot notice for agenda_deadlines:', error);
      if (onError) onError(error);
      logFirestoreError(error, OperationType.GET, `${SETTINGS_COLLECTION}/${AGENDA_DOC_ID}`);
    }
  );
}

export async function saveAgendaDeadlinesToFirestore(items: AgendaDeadline[]): Promise<void> {
  const cleanItems = JSON.parse(JSON.stringify(items));
  saveLocalAgendaDeadlines(cleanItems);

  const docRef = doc(db, SETTINGS_COLLECTION, AGENDA_DOC_ID);
  try {
    await resilientSetDoc(
      docRef,
      {
        items: cleanItems,
        updatedAt: new Date().toISOString(),
      },
      { merge: true }
    );
  } catch (error) {
    console.error('Failed to save agenda deadlines to Firestore:', error);
    try {
      handleFirestoreError(error, OperationType.WRITE, `${SETTINGS_COLLECTION}/${AGENDA_DOC_ID}`);
    } catch {}
    throw error;
  }
}
