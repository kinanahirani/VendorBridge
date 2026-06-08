import React, { useState } from 'react';
import styles from '../../vendors/components/AddVendorModal.module.css'; // Reusing this for styling
import { createInvoice } from '../services/poService';

interface SubmitInvoiceModalProps {
  onClose: () => void;
  onInvoiceSubmitted: () => void;
  vendorId: string;
}

const SubmitInvoiceModal: React.FC<SubmitInvoiceModalProps> = ({ onClose, onInvoiceSubmitted, vendorId }) => {
  const [formData, setFormData] = useState({
    poId: '',
    invoiceNumber: `INV-${Date.now().toString().slice(-5)}`,
    amount: ''
  });
  const [loading, setLoading] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await createInvoice({
        poId: formData.poId,
        vendorId,
        invoiceNumber: formData.invoiceNumber,
        amount: parseFloat(formData.amount) || 0,
        status: 'Pending'
      });
      onInvoiceSubmitted();
      onClose();
    } catch (error) {
      console.error('Error adding invoice:', error);
      alert('Failed to submit invoice.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={styles.backdrop}>
      <div className={styles.modal}>
        <div className={styles.header}>
          <h2 className={styles.title}>Submit Invoice</h2>
          <button className={styles.closeButton} onClick={onClose}>&times;</button>
        </div>
        
        <form className={styles.form} onSubmit={handleSubmit}>
          <div className={styles.inputGroup}>
            <label className={styles.label}>PO Reference (ID or Number) *</label>
            <input required type="text" name="poId" value={formData.poId} onChange={handleChange} className={styles.input} placeholder="e.g. PO-123456" />
          </div>
          
          <div className={styles.inputGroup}>
            <label className={styles.label}>Invoice Number *</label>
            <input required type="text" name="invoiceNumber" value={formData.invoiceNumber} onChange={handleChange} className={styles.input} />
          </div>

          <div className={styles.inputGroup}>
            <label className={styles.label}>Amount (₹) *</label>
            <input required type="number" name="amount" value={formData.amount} onChange={handleChange} className={styles.input} placeholder="0.00" />
          </div>

          <div className={styles.actions}>
            <button type="button" className={styles.cancelButton} onClick={onClose} disabled={loading}>
              Cancel
            </button>
            <button type="submit" className={styles.submitButton} disabled={loading}>
              {loading ? 'Submitting...' : 'Submit Invoice'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default SubmitInvoiceModal;
