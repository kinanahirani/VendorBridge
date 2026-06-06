import React, { useState } from 'react';
import styles from './AddVendorModal.module.css';
import { addVendor } from '../services/vendorService';

interface AddVendorModalProps {
  onClose: () => void;
  onVendorAdded: () => void;
}

const AddVendorModal: React.FC<AddVendorModalProps> = ({ onClose, onVendorAdded }) => {
  const [formData, setFormData] = useState({
    name: '',
    category: '',
    gstNumber: '',
    contactNumber: '',
    contactEmail: ''
  });
  const [loading, setLoading] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await addVendor({
        ...formData,
        status: 'Pending'
      });
      onVendorAdded();
      onClose();
    } catch (error) {
      console.error('Error adding vendor:', error);
      alert('Failed to add vendor. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={styles.backdrop}>
      <div className={styles.modal}>
        <div className={styles.header}>
          <h2 className={styles.title}>Add New Vendor</h2>
          <button className={styles.closeButton} onClick={onClose}>&times;</button>
        </div>
        
        <form className={styles.form} onSubmit={handleSubmit}>
          <div className={styles.inputGroup}>
            <label className={styles.label}>Vendor Name *</label>
            <input required type="text" name="name" value={formData.name} onChange={handleChange} className={styles.input} placeholder="e.g. Infra Supplies Pvt Ltd" />
          </div>
          
          <div className={styles.inputGroup}>
            <label className={styles.label}>Category *</label>
            <input required type="text" name="category" value={formData.category} onChange={handleChange} className={styles.input} placeholder="e.g. Constructions" />
          </div>

          <div className={styles.inputGroup}>
            <label className={styles.label}>GST Number *</label>
            <input required type="text" name="gstNumber" value={formData.gstNumber} onChange={handleChange} className={styles.input} placeholder="e.g. 27AABCS1429B2Z0" />
          </div>

          <div className={styles.inputGroup}>
            <label className={styles.label}>Contact Number *</label>
            <input required type="text" name="contactNumber" value={formData.contactNumber} onChange={handleChange} className={styles.input} placeholder="e.g. +91 9876543210" />
          </div>

          <div className={styles.inputGroup}>
            <label className={styles.label}>Contact Email</label>
            <input type="email" name="contactEmail" value={formData.contactEmail} onChange={handleChange} className={styles.input} placeholder="vendor@example.com" />
          </div>

          <div className={styles.actions}>
            <button type="button" className={styles.cancelButton} onClick={onClose} disabled={loading}>
              Cancel
            </button>
            <button type="submit" className={styles.submitButton} disabled={loading}>
              {loading ? 'Adding...' : 'Add Vendor'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddVendorModal;
