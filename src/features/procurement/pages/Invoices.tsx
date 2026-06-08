import { useState, useEffect } from 'react';
import styles from '../../../styles/SharedList.module.css';
import { useAuth } from '../../auth/contexts/AuthContext';
import { getInvoices, type Invoice, updateInvoiceStatus } from '../services/poService';
import DocumentViewerModal from '../../shared/components/DocumentViewerModal';
import SubmitInvoiceModal from '../components/SubmitInvoiceModal';
import { getVendors } from '../../vendors/services/vendorService';

const Invoices = () => {
  const { user } = useAuth();
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [loading, setLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [viewingDoc, setViewingDoc] = useState<Invoice | null>(null);
  const [myVendorId, setMyVendorId] = useState<string>('');

  const fetchInvoices = async () => {
    setLoading(true);
    try {
      const data = await getInvoices();
      if (user?.role === 'Vendor') {
        const vendors = await getVendors();
        const me = vendors.find(v => v.contactEmail === user.email);
        if (me) {
          setMyVendorId(me.id);
          setInvoices(data.filter(inv => inv.vendorId === me.id));
        } else {
          setInvoices([]);
        }
      } else {
        setInvoices(data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchInvoices();
  }, []);

  const handleUpdateStatus = async (id: string, status: any) => {
    try {
      await updateInvoiceStatus(id, status);
      fetchInvoices();
    } catch (err) {
      console.error(err);
      alert('Failed to update status');
    }
  };

  const getStatusClass = (status: string) => {
    switch (status) {
      case 'Pending': return styles.statusPending;
      case 'Approved': return styles.statusApproved;
      case 'Paid': return styles.statusPaid;
      default: return '';
    }
  };

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <div>
          <h1 className={styles.title}>Invoices</h1>
          <p className={styles.subtitle}>Manage vendor invoices</p>
        </div>
        {user?.role === 'Vendor' && (
          <button className={styles.actionButton} style={{ padding: '8px 16px' }} onClick={() => setIsSubmitting(true)}>
            + Submit Invoice
          </button>
        )}
      </div>

      <div className={styles.section}>
        <table className={styles.table}>
          <thead>
            <tr>
              <th>Invoice Number</th>
              <th>PO Number Ref</th>
              <th>Date Submitted</th>
              <th>Amount</th>
              <th>Status</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={6}>Loading...</td></tr>
            ) : invoices.length === 0 ? (
              <tr><td colSpan={6}>No Invoices found.</td></tr>
            ) : (
              invoices.map(inv => (
                <tr key={inv.id}>
                  <td>{inv.invoiceNumber}</td>
                  <td>{/* We don't have PO number directly in invoice model, but we have poId */}{inv.poId.substring(0,8)}</td>
                  <td>{new Date(inv.submittedAt).toLocaleDateString()}</td>
                  <td>₹{inv.amount.toFixed(2)}</td>
                  <td><span className={`${styles.statusBadge} ${getStatusClass(inv.status)}`}>{inv.status}</span></td>
                  <td>
                    {(user?.role === 'Admin' || user?.role === 'Procurement Officer') && inv.status === 'Pending' && (
                      <button className={styles.actionButton} onClick={() => handleUpdateStatus(inv.id, 'Approved')}>Approve</button>
                    )}
                    {(user?.role === 'Admin' || user?.role === 'Finance') && inv.status === 'Approved' && (
                      <button className={styles.actionButton} onClick={() => handleUpdateStatus(inv.id, 'Paid')}>Mark Paid</button>
                    )}
                    <button className={styles.actionButton} onClick={() => setViewingDoc(inv)}>View / Print PDF</button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
      {isSubmitting && (
        <SubmitInvoiceModal 
          vendorId={myVendorId} 
          onClose={() => setIsSubmitting(false)} 
          onInvoiceSubmitted={() => {
            fetchInvoices();
            setIsSubmitting(false);
          }} 
        />
      )}
      {viewingDoc && (
        <DocumentViewerModal 
          type="Invoice" 
          data={viewingDoc} 
          onClose={() => setViewingDoc(null)} 
        />
      )}
    </div>
  );
};

export default Invoices;
