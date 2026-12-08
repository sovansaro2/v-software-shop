import type { User } from 'firebase/auth';
import {
  collection,
  doc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  where,
  type Timestamp,
} from 'firebase/firestore';
import { db } from '../lib/firebase';
import { handleFirestoreError, OperationType } from '../lib/firestoreError';

export type SupportTicketStatus = 'open' | 'in-progress' | 'resolved';

export interface SupportTicketDocument {
  id: string;
  uid: string;
  name: string;
  email: string;
  productId: string;
  productName: string;
  message: string;
  status: SupportTicketStatus;
  createdAt: Timestamp | null;
  updatedAt: Timestamp | null;
}

export interface CreateSupportTicketInput {
  name: string;
  email: string;
  productId: string;
  productName: string;
  message: string;
}

function generateSafeTicketId(): string {
  const bytes = new Uint8Array(6);
  crypto.getRandomValues(bytes);
  const hex = Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
  return `tkt_${Date.now().toString(36)}_${hex}`;
}

export async function createSupportTicket(
  user: User,
  rawInput: CreateSupportTicketInput
): Promise<SupportTicketDocument> {
  const id = generateSafeTicketId();
  const cleanName = rawInput.name.trim().slice(0, 80);
  const cleanEmail = rawInput.email.trim().toLowerCase().slice(0, 160);
  const cleanProductId = (rawInput.productId || 'general')
    .trim()
    .replace(/[^a-zA-Z0-9_\-]/g, '')
    .slice(0, 128) || 'general';
  const cleanProductName = rawInput.productName.trim().slice(0, 80) || 'General';
  const cleanMessage = rawInput.message.trim().slice(0, 2000);

  if (cleanName.length < 2) {
    throw new Error('INVALID_NAME');
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
    throw new Error('INVALID_EMAIL');
  }
  if (cleanMessage.length < 5) {
    throw new Error('INVALID_MESSAGE');
  }

  const now = serverTimestamp();
  const payload = {
    id,
    uid: user.uid,
    name: cleanName,
    email: cleanEmail,
    productId: cleanProductId,
    productName: cleanProductName,
    message: cleanMessage,
    status: 'open' as const,
    createdAt: now,
    updatedAt: now,
  };

  try {
    await setDoc(doc(db, 'tickets', id), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `tickets/${id}`);
  }

  return {
    ...payload,
    createdAt: null,
    updatedAt: null,
  };
}

export async function fetchMySupportTickets(
  uid: string
): Promise<SupportTicketDocument[]> {
  const path = 'tickets';
  try {
    const q = query(collection(db, path), where('uid', '==', uid), limit(10));
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => d.data() as SupportTicketDocument)
      .sort((a, b) => {
        const aMs = a.createdAt ? a.createdAt.toMillis() : 0;
        const bMs = b.createdAt ? b.createdAt.toMillis() : 0;
        return bMs - aMs;
      });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}
