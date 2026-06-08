import React, { useState } from 'react';
import styles from './ViewVendorModal.module.css';
import { type Vendor, updateVendorStatus, type VendorStatus } from '../services/vendorService';

interface ViewVendorModalProps {
  vendor: Vendor;
  onClose: () => void;
  onVendorUpdated: () => void;
}

const ViewVendorModal: React.FC<ViewVendorModalProps> = ({ vendor, onClose, onVendorUpdated }) => {
  const [loading, setLoading] = useState(false);

  const handleStatusChange = async (newStatus: VendorStatus) => {
    setLoading(true);
    try {
      await updateVendorStatus(vendor.id, newStatus);
      onVendorUpdated();
      onClose();
    } catch (error) {
      console.error('Failed to update status', error);
      alert('Failed to update vendor status.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={styles.backdrop}>
      <div className={styles.modal}>
        <div className={styles.header}>
          <div>
            <h2 className={styles.title}>{vendor.name}</h2>
            <p className={styles.subtitle}>Current Status: {vendor.status}</p>
          </div>
          <button className={styles.closeButton} onClick={onClose}>&times;</button>
        </div>
        
        <div className={styles.details}>
          <div className={styles.detailRow}>
            <span className={styles.label}>Category:</span>
            <span className={styles.value}>{vendor.category}</span>
          </div>
          <div className={styles.detailRow}>
            <span className={styles.label}>GST Number:</span>
            <span className={styles.value}>{vendor.gstNumber}</span>
          </div>
          <div className={styles.detailRow}>
            <span className={styles.label}>Contact Number:</span>
            <span className={styles.value}>{vendor.contactNumber}</span>
          </div>
          <div className={styles.detailRow}>
            <span className={styles.label}>Contact Email:</span>
            <span className={styles.value}>{vendor.contactEmail || 'N/A'}</span>
          </div>
          <div className={styles.detailRow}>
            <span className={styles.label}>Date Added:</span>
            <span className={styles.value}>{new Date(vendor.createdAt).toLocaleDateString()}</span>
          </div>
        </div>

        <div className={styles.actions}>
          <div className={styles.statusButtons}>
            {vendor.status !== 'Active' && (
              <button 
                className={styles.approveButton} 
                onClick={() => handleStatusChange('Active')}
                disabled={loading}
              >
                Approve
              </button>
            )}
            {vendor.status !== 'Blocked' && (
              <button 
                className={styles.blockButton} 
                onClick={() => handleStatusChange('Blocked')}
                disabled={loading}
              >
                Block
              </button>
            )}
          </div>
          <button className={styles.closeActionButton} onClick={onClose} disabled={loading}>
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

export default ViewVendorModal;
