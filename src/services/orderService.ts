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
import { auth, db } from '../lib/firebase';
import { handleFirestoreError, OperationType } from '../lib/firestoreError';
import type { Product } from '../types/product';

export type PaymentMethod = 'khqr' | 'aba_payway';
export type OrderStatus = 'pending' | 'paid' | 'failed' | 'cancelled' | 'refunded';
export type LicenseStatus = 'active' | 'revoked';

export interface OrderDocument {
  id: string;
  uid: string;
  softwareId: string;
  softwareName: string;
  amount: number;
  currency: 'USD' | 'KHR';
  amountKhr: number;
  paymentMethod: PaymentMethod;
  status: OrderStatus;
  tranId: string;
  licenseId: string;
  createdAt: Timestamp | null;
  updatedAt: Timestamp | null;
}

export interface LicenseDocument {
  id: string;
  uid: string;
  softwareId: string;
  softwareName: string;
  orderId: string;
  licenseKey: string;
  status: LicenseStatus;
  issuedBy: string;
  createdAt: Timestamp | null;
  updatedAt: Timestamp | null;
}

export interface PayWayCheckoutSession {
  orderId: string;
  tranId: string;
  paymentMethod: PaymentMethod;
  amountUsd: number;
  amountKhr: number;
  merchantName: string;
  khqrPayload: string;
  configured: boolean;
  checkoutUrl?: string;
  reqTime?: string;
  merchantId?: string;
  hash?: string;
}

const KHR_EXCHANGE_RATE = 4100;

function generateSafeOrderId(): string {
  const bytes = new Uint8Array(6);
  crypto.getRandomValues(bytes);
  const hex = Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
  return `ord_${Date.now().toString(36)}_${hex}`;
}

function generateTranId(): string {
  const bytes = new Uint8Array(4);
  crypto.getRandomValues(bytes);
  const hex = Array.from(bytes, (b) => b.toString(16).padStart(2, '0'))
    .join('')
    .toUpperCase();
  return `VSW${Date.now().toString().slice(-8)}${hex}`.slice(0, 20);
}

/**
 * Creates a pending software order in Firestore `orders/{orderId}` and requests
 * server-side ABA PayWay / KHQR checkout metadata (HMAC signing runs exclusively on the server).
 */
export async function createSoftwareOrder(
  user: User,
  product: Product,
  paymentMethod: PaymentMethod
): Promise<{ order: OrderDocument; session: PayWayCheckoutSession }> {
  const orderId = generateSafeOrderId();
  const tranId = generateTranId();
  const amountUsd = Number(Math.max(0.01, product.price ?? 0).toFixed(2));
  const amountKhr = Math.round(amountUsd * KHR_EXCHANGE_RATE);
  const softwareName = product.name.trim().slice(0, 80);

  const now = serverTimestamp();
  const payload = {
    id: orderId,
    uid: user.uid,
    softwareId: product.id,
    softwareName,
    amount: amountUsd,
    currency: 'USD' as const,
    amountKhr,
    paymentMethod,
    status: 'pending' as const,
    tranId,
    licenseId: '',
    createdAt: now,
    updatedAt: now,
  };

  try {
    await setDoc(doc(db, 'orders', orderId), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `orders/${orderId}`);
  }

  const token = await auth.currentUser?.getIdToken();
  const res = await fetch('/api/payments/aba-payway/checkout', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { 'X-Firebase-Auth': token } : {}),
    },
    body: JSON.stringify({
      orderId,
      tranId,
      softwareId: product.id,
      softwareName,
      amountUsd,
      paymentMethod,
    }),
  });

  if (!res.ok) {
    throw new Error('CHECKOUT_SESSION_FAILED');
  }

  const session = (await res.json()) as PayWayCheckoutSession;
  return {
    order: {
      ...payload,
      createdAt: null,
      updatedAt: null,
    },
    session,
  };
}

/**
 * Fetches an active license key for a specific software owned by the signed-in user.
 */
export async function fetchUserLicenseForSoftware(
  uid: string,
  softwareId: string
): Promise<LicenseDocument | null> {
  const path = 'licenses';
  try {
    const q = query(
      collection(db, path),
      where('uid', '==', uid),
      where('softwareId', '==', softwareId),
      limit(5)
    );
    const snap = await getDocs(q);
    const active = snap.docs
      .map((d) => d.data() as LicenseDocument)
      .find((lic) => lic.status === 'active');
    return active ?? null;
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

/**
 * Fetches the signed-in user's recent orders (bounded to 20).
 */
export async function fetchUserOrders(uid: string): Promise<OrderDocument[]> {
  const path = 'orders';
  try {
    const q = query(collection(db, path), where('uid', '==', uid), limit(20));
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => d.data() as OrderDocument)
      .sort((a, b) => {
        const aMs = a.createdAt ? a.createdAt.toMillis() : 0;
        const bMs = b.createdAt ? b.createdAt.toMillis() : 0;
        return bMs - aMs;
      });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}
