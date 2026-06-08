import { collection, addDoc, getDocs, doc, updateDoc, query, orderBy } from 'firebase/firestore';
import { db } from '../../../firebase';

export type VendorStatus = 'Active' | 'Pending' | 'Blocked';

export interface Vendor {
  id: string;
  name: string;
  category: string;
  gstNumber: string;
  contactNumber: string;
  contactEmail?: string;
  status: VendorStatus;
  createdAt: string;
}

const vendorsCollection = collection(db, 'vendors');

export const getVendors = async (): Promise<Vendor[]> => {
  const q = query(vendorsCollection, orderBy('createdAt', 'desc'));
  const snapshot = await getDocs(q);
  return snapshot.docs.map(doc => ({
    id: doc.id,
    ...doc.data()
  })) as Vendor[];
};

export const addVendor = async (vendorData: Omit<Vendor, 'id' | 'createdAt'>): Promise<string> => {
  const newVendor = {
    ...vendorData,
    createdAt: new Date().toISOString()
  };
  const docRef = await addDoc(vendorsCollection, newVendor);
  return docRef.id;
};

export const updateVendorStatus = async (vendorId: string, status: VendorStatus): Promise<void> => {
  const vendorRef = doc(db, 'vendors', vendorId);
  await updateDoc(vendorRef, { status });
};
