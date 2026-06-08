import { useState, useEffect } from 'react';
import styles from '../../../styles/SharedList.module.css';
import { useAuth } from '../../auth/contexts/AuthContext';
import { getPOs, type PurchaseOrder, updatePOStatus } from '../services/poService';
import { getVendors } from '../../vendors/services/vendorService';
import DocumentViewerModal from '../../shared/components/DocumentViewerModal';

const PurchaseOrders = () => {
  const { user } = useAuth();
  const [pos, setPos] = useState<PurchaseOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [viewingDoc, setViewingDoc] = useState<PurchaseOrder | null>(null);

  const fetchPOs = async () => {
    setLoading(true);
    try {
      const data = await getPOs();
      
      if (user?.role === 'Vendor') {
        const vendors = await getVendors();
        const me = vendors.find(v => v.contactEmail === user.email);
        if (me) {
          setPos(data.filter(po => po.vendorId === me.id));
        } else {
          setPos([]);
        }
      } else {
        setPos(data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPOs();
  }, []);

  const handleUpdateStatus = async (id: string, status: any) => {
    try {
      await updatePOStatus(id, status);
      fetchPOs();
    } catch (err) {
      console.error(err);
      alert('Failed to update status');
    }
  };

  const getStatusClass = (status: string) => {
    switch (status) {
      case 'Issued': return styles.statusIssued;
      case 'Acknowledged': return styles.statusPending;
      case 'Fulfilled': return styles.statusFulfilled;
      default: return '';
    }
  };

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <div>
          <h1 className={styles.title}>Purchase Orders</h1>
          <p className={styles.subtitle}>Manage your purchase orders</p>
        </div>
      </div>

      <div className={styles.section}>
        <table className={styles.table}>
          <thead>
            <tr>
              <th>PO Number</th>
              <th>Date Issued</th>
              <th>Total Amount</th>
              <th>Status</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={5}>Loading...</td></tr>
            ) : pos.length === 0 ? (
              <tr><td colSpan={5}>No Purchase Orders found.</td></tr>
            ) : (
              pos.map(po => (
                <tr key={po.id}>
                  <td>{po.poNumber}</td>
                  <td>{new Date(po.issuedAt).toLocaleDateString()}</td>
                  <td>₹{po.totalAmount.toFixed(2)}</td>
                  <td><span className={`${styles.statusBadge} ${getStatusClass(po.status)}`}>{po.status}</span></td>
                  <td>
                    {user?.role === 'Vendor' && po.status === 'Issued' && (
                      <button className={styles.actionButton} onClick={() => handleUpdateStatus(po.id, 'Acknowledged')}>Acknowledge</button>
                    )}
                    {user?.role === 'Vendor' && po.status === 'Acknowledged' && (
                      <button className={styles.actionButton} onClick={() => handleUpdateStatus(po.id, 'Fulfilled')}>Mark Fulfilled</button>
                    )}
                    <button className={styles.actionButton} onClick={() => setViewingDoc(po)}>View / Print PDF</button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
      {viewingDoc && (
        <DocumentViewerModal 
          type="Purchase Order" 
          data={viewingDoc} 
          onClose={() => setViewingDoc(null)} 
        />
      )}
    </div>
  );
};

export default PurchaseOrders;
