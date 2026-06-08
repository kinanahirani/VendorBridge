import { collection, addDoc, getDocs, doc, updateDoc, query, orderBy } from 'firebase/firestore';
import { db } from '../../../firebase';

export type POStatus = 'Issued' | 'Acknowledged' | 'Fulfilled' | 'Cancelled';

export interface PurchaseOrder {
  id: string;
  rfqId: string;
  quotationId: string;
  vendorId: string;
  poNumber: string;
  totalAmount: number;
  status: POStatus;
  issuedAt: string;
  issuedBy: string;
}

export type InvoiceStatus = 'Pending' | 'Approved' | 'Paid' | 'Rejected';

export interface Invoice {
  id: string;
  poId: string;
  vendorId: string;
  invoiceNumber: string;
  amount: number;
  status: InvoiceStatus;
  submittedAt: string;
}

const poCollection = collection(db, 'purchaseOrders');
const invoiceCollection = collection(db, 'invoices');

// --- PO Methods ---

export const createPO = async (poData: Omit<PurchaseOrder, 'id' | 'issuedAt'>): Promise<string> => {
  const newPO = {
    ...poData,
    issuedAt: new Date().toISOString()
  };
  const docRef = await addDoc(poCollection, newPO);
  return docRef.id;
};

export const getPOs = async (): Promise<PurchaseOrder[]> => {
  const q = query(poCollection, orderBy('issuedAt', 'desc'));
  const snapshot = await getDocs(q);
  return snapshot.docs.map(doc => ({
    id: doc.id,
    ...doc.data()
  })) as PurchaseOrder[];
};

export const updatePOStatus = async (poId: string, status: POStatus): Promise<void> => {
  const docRef = doc(db, 'purchaseOrders', poId);
  await updateDoc(docRef, { status });
};

// --- Invoice Methods ---

export const createInvoice = async (invoiceData: Omit<Invoice, 'id' | 'submittedAt'>): Promise<string> => {
  const newInvoice = {
    ...invoiceData,
    submittedAt: new Date().toISOString()
  };
  const docRef = await addDoc(invoiceCollection, newInvoice);
  return docRef.id;
};

export const getInvoices = async (): Promise<Invoice[]> => {
  const q = query(invoiceCollection, orderBy('submittedAt', 'desc'));
  const snapshot = await getDocs(q);
  return snapshot.docs.map(doc => ({
    id: doc.id,
    ...doc.data()
  })) as Invoice[];
};

export const updateInvoiceStatus = async (invoiceId: string, status: InvoiceStatus): Promise<void> => {
  const docRef = doc(db, 'invoices', invoiceId);
  await updateDoc(docRef, { status });
};
