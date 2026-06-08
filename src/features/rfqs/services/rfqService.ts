import { collection, addDoc, getDocs, doc, updateDoc, query, orderBy, where } from 'firebase/firestore';
import { db } from '../../../firebase';

export type RFQStatus = 'Draft' | 'Published' | 'Closed' | 'Awarded';

export interface LineItem {
  id: string;
  item: string;
  qty: number;
  unit: string;
}

export interface RFQ {
  id: string;
  title: string;
  category: string;
  deadline: string;
  description: string;
  lineItems: LineItem[];
  assignedVendors: string[]; // Vendor IDs
  status: RFQStatus;
  createdBy: string; // User ID
  createdAt: string;
}

export type QuotationStatus = 'Draft' | 'Submitted' | 'Selected' | 'Rejected';

export interface QuotationLineItem {
  itemId: string;
  unitPrice: number;
  total: number;
}

export interface Quotation {
  id: string;
  rfqId: string;
  vendorId: string;
  items: QuotationLineItem[];
  deliveryDays: number;
  taxPercentage: number;
  paymentTerms: string;
  subtotal: number;
  gstAmount: number;
  grandTotal: number;
  status: QuotationStatus;
  submittedAt: string;
}

const rfqsCollection = collection(db, 'rfqs');
const quotationsCollection = collection(db, 'quotations');

// --- RFQ Methods ---

export const createRFQ = async (rfqData: Omit<RFQ, 'id' | 'createdAt'>): Promise<string> => {
  const newRFQ = {
    ...rfqData,
    createdAt: new Date().toISOString()
  };
  const docRef = await addDoc(rfqsCollection, newRFQ);
  return docRef.id;
};

export const getRFQs = async (): Promise<RFQ[]> => {
  const q = query(rfqsCollection, orderBy('createdAt', 'desc'));
  const snapshot = await getDocs(q);
  return snapshot.docs.map(doc => ({
    id: doc.id,
    ...doc.data()
  })) as RFQ[];
};

export const getRFQsForVendor = async (vendorId: string): Promise<RFQ[]> => {
  const q = query(rfqsCollection, where('assignedVendors', 'array-contains', vendorId));
  const snapshot = await getDocs(q);
  const rfqs = snapshot.docs.map(doc => ({
    id: doc.id,
    ...doc.data()
  })) as RFQ[];
  
  return rfqs
    .filter(rfq => rfq.status === 'Published')
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
};

// --- Quotation Methods ---

export const submitQuotation = async (quotationData: Omit<Quotation, 'id' | 'submittedAt'>): Promise<string> => {
  const newQuotation = {
    ...quotationData,
    submittedAt: new Date().toISOString()
  };
  const docRef = await addDoc(quotationsCollection, newQuotation);
  return docRef.id;
};

export const getQuotationsForRFQ = async (rfqId: string): Promise<Quotation[]> => {
  const q = query(quotationsCollection, where('rfqId', '==', rfqId));
  const snapshot = await getDocs(q);
  return snapshot.docs.map(doc => ({
    id: doc.id,
    ...doc.data()
  })) as Quotation[];
};

export const getAllQuotations = async (): Promise<Quotation[]> => {
  const snapshot = await getDocs(quotationsCollection);
  return snapshot.docs.map(doc => ({
    id: doc.id,
    ...doc.data()
  })) as Quotation[];
};

export const updateQuotationStatus = async (quotationId: string, status: QuotationStatus): Promise<void> => {
  const docRef = doc(db, 'quotations', quotationId);
  await updateDoc(docRef, { status });
};
