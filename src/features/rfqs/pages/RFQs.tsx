import { useState, useEffect } from 'react';
import styles from './RFQs.module.css';
import { createRFQ, getRFQs, type RFQ, type LineItem } from '../services/rfqService';
import { getVendors, type Vendor } from '../../vendors/services/vendorService';
import { useAuth } from '../../auth/contexts/AuthContext';

const RFQs = () => {
  const { user } = useAuth();
  const [isCreating, setIsCreating] = useState(false);
  const [rfqs, setRfqs] = useState<RFQ[]>([]);
  const [vendors, setVendors] = useState<Vendor[]>([]);
  const [loading, setLoading] = useState(true);

  // Form State
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('');
  const [deadline, setDeadline] = useState('');
  const [description, setDescription] = useState('');
  const [lineItems, setLineItems] = useState<LineItem[]>([{ id: Date.now().toString(), item: '', qty: 1, unit: 'NOS' }]);
  const [selectedVendors, setSelectedVendors] = useState<string[]>([]);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [fetchedRfqs, fetchedVendors] = await Promise.all([getRFQs(), getVendors()]);
      setRfqs(fetchedRfqs);
      setVendors(fetchedVendors.filter(v => v.status === 'Active'));
    } catch (err) {
      console.error('Error fetching data', err);
    } finally {
      setLoading(false);
    }
  };

  const handleAddLineItem = () => {
    setLineItems([...lineItems, { id: Date.now().toString(), item: '', qty: 1, unit: 'NOS' }]);
  };

  const handleLineItemChange = (id: string, field: keyof LineItem, value: string | number) => {
    setLineItems(lineItems.map(li => li.id === id ? { ...li, [field]: value } : li));
  };

  const handleVendorToggle = (vendorId: string) => {
    setSelectedVendors(prev => 
      prev.includes(vendorId) ? prev.filter(id => id !== vendorId) : [...prev, vendorId]
    );
  };

  const handleSave = async (status: 'Draft' | 'Published') => {
    if (!title || !deadline || lineItems.length === 0) {
      alert("Please fill in the required fields.");
      return;
    }
    
    setLoading(true);
    try {
      await createRFQ({
        title,
        category,
        deadline,
        description,
        lineItems,
        assignedVendors: selectedVendors,
        status,
        createdBy: user?.uid || 'unknown'
      });
      alert(`RFQ ${status === 'Draft' ? 'saved as Draft' : 'Published and sent to vendors'}!`);
      setIsCreating(false);
      fetchData();
      // Reset form
      setTitle(''); setCategory(''); setDeadline(''); setDescription('');
      setLineItems([{ id: Date.now().toString(), item: '', qty: 1, unit: 'NOS' }]);
      setSelectedVendors([]);
    } catch (error) {
      console.error("Error creating RFQ", error);
      alert("Failed to create RFQ.");
    } finally {
      setLoading(false);
    }
  };

  if (!isCreating) {
    return (
      <div className={styles.container}>
        <div className={styles.header}>
          <div>
            <h1 className={styles.title}>RFQs</h1>
            <p className={styles.subtitle}>Manage Requests for Quotation</p>
          </div>
          {(user?.role === 'Admin' || user?.role === 'Procurement Officer') && (
            <button className={styles.addButton} onClick={() => setIsCreating(true)}>
              + New RFQ
            </button>
          )}
        </div>

        <div className={styles.formSection}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>Title</th>
                <th>Deadline</th>
                <th>Status</th>
                <th>Vendors Invited</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={4}>Loading...</td></tr>
              ) : rfqs.length === 0 ? (
                <tr><td colSpan={4}>No RFQs found.</td></tr>
              ) : (
                rfqs.map(rfq => (
                  <tr key={rfq.id}>
                    <td>{rfq.title}</td>
                    <td>{rfq.deadline}</td>
                    <td>{rfq.status}</td>
                    <td>{rfq.assignedVendors.length}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <div>
          <h1 className={styles.title}>Create RFQ</h1>
          <p className={styles.subtitle}>new request for quotation</p>
        </div>
        <button className={styles.secondaryButton} onClick={() => setIsCreating(false)}>
          Cancel
        </button>
      </div>

      <div className={styles.stepper}>
        <div className={`${styles.stepCircle} ${styles.active}`}>1</div>
        <div className={styles.stepLine}></div>
        <div className={styles.stepCircle}>2</div>
        <div className={styles.stepLine}></div>
        <div className={styles.stepCircle}>3</div>
      </div>

      <div className={styles.formSection}>
        <div style={{ display: 'flex', gap: '48px' }}>
          {/* Left Column */}
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div className={styles.inputGroup}>
              <label className={styles.label}>RFQ's title*</label>
              <input required type="text" className={styles.input} value={title} onChange={e => setTitle(e.target.value)} placeholder="Office Furniture procurement Q2" />
            </div>
            <div className={styles.inputGroup}>
              <label className={styles.label}>Category</label>
              <input type="text" className={styles.input} value={category} onChange={e => setCategory(e.target.value)} placeholder="Furniture" />
            </div>
            <div className={styles.inputGroup}>
              <label className={styles.label}>Deadline*</label>
              <input required type="date" className={styles.input} value={deadline} onChange={e => setDeadline(e.target.value)} />
            </div>
            <div className={styles.inputGroup}>
              <label className={styles.label}>Description</label>
              <textarea className={styles.textarea} value={description} onChange={e => setDescription(e.target.value)} placeholder="Ergonomic chairs and standing desks for 3rd floor"></textarea>
            </div>
          </div>

          {/* Right Column */}
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '24px' }}>
            <div className={styles.inputGroup}>
              <label className={styles.label}>Line items</label>
              <table className={styles.table}>
                <thead>
                  <tr>
                    <th>item</th>
                    <th>qty</th>
                    <th>Unit</th>
                  </tr>
                </thead>
                <tbody>
                  {lineItems.map(li => (
                    <tr key={li.id}>
                      <td><input type="text" value={li.item} onChange={e => handleLineItemChange(li.id, 'item', e.target.value)} placeholder="Item name" /></td>
                      <td><input type="number" min="1" value={li.qty} onChange={e => handleLineItemChange(li.id, 'qty', parseInt(e.target.value))} /></td>
                      <td><input type="text" value={li.unit} onChange={e => handleLineItemChange(li.id, 'unit', e.target.value)} placeholder="NOS" /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <div>
                <button type="button" className={styles.actionButton} onClick={handleAddLineItem}>+ add line item</button>
              </div>
            </div>

            <div className={styles.inputGroup}>
              <label className={styles.label}>ASSIGN VENDORS</label>
              <div className={styles.vendorList}>
                {vendors.map(v => (
                  <div key={v.id} className={styles.vendorItem}>
                    <label>
                      <input 
                        type="checkbox" 
                        checked={selectedVendors.includes(v.id)}
                        onChange={() => handleVendorToggle(v.id)}
                      />
                      {v.name}
                    </label>
                  </div>
                ))}
                {vendors.length === 0 && <span style={{color: 'var(--text-muted)'}}>No active vendors found.</span>}
              </div>
            </div>
          </div>
        </div>

        <div className={styles.footerActions}>
          <button className={styles.secondaryButton} onClick={() => handleSave('Draft')} disabled={loading}>
            {loading ? 'Saving...' : 'Save as Draft'}
          </button>
          <button className={styles.primaryButton} onClick={() => handleSave('Published')} disabled={loading}>
            {loading ? 'Saving...' : 'Save & Send to Vendors'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default RFQs;
