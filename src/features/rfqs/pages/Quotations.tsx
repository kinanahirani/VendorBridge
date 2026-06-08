import { useState, useEffect } from 'react';
import styles from './Quotations.module.css';
import { useAuth } from '../../auth/contexts/AuthContext';
import { getRFQs, getRFQsForVendor, getQuotationsForRFQ, submitQuotation, updateQuotationStatus, type RFQ, type Quotation, type QuotationLineItem } from '../services/rfqService';
import { getVendors, type Vendor } from '../../vendors/services/vendorService';

const Quotations = () => {
  const { user } = useAuth();
  const [rfqs, setRfqs] = useState<RFQ[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedRfq, setSelectedRfq] = useState<RFQ | null>(null);

  // Vendor state
  const [myVendorId, setMyVendorId] = useState<string | null>(null);
  const [quotationItems, setQuotationItems] = useState<QuotationLineItem[]>([]);
  const [taxPercentage, setTaxPercentage] = useState<number>(18);
  const [paymentTerms, setPaymentTerms] = useState('');
  const [deliveryDays, setDeliveryDays] = useState<number>(7);

  // Procurement state
  const [rfqQuotations, setRfqQuotations] = useState<Quotation[]>([]);
  const [vendorsMap, setVendorsMap] = useState<Record<string, Vendor>>({});

  useEffect(() => {
    const init = async () => {
      setLoading(true);
      try {
        if (user?.role === 'Vendor') {
          // Find vendor ID by email
          const allVendors = await getVendors();
          const me = allVendors.find(v => v.contactEmail === user.email);
          if (me) {
            setMyVendorId(me.id);
            const myRfqs = await getRFQsForVendor(me.id);
            setRfqs(myRfqs);
          } else {
            // Not linked yet
            setRfqs([]);
          }
        } else {
          // Procurement / Admin sees all published/closed RFQs
          const allRfqs = await getRFQs();
          setRfqs(allRfqs.filter(r => r.status !== 'Draft'));
          
          const allVendors = await getVendors();
          const vMap: Record<string, Vendor> = {};
          allVendors.forEach(v => vMap[v.id] = v);
          setVendorsMap(vMap);
        }
      } catch (err) {
        console.error('Error fetching data', err);
      } finally {
        setLoading(false);
      }
    };
    if (user) init();
  }, [user]);

  const handleSelectRfq = async (rfq: RFQ) => {
    setSelectedRfq(rfq);
    if (user?.role === 'Vendor') {
      // Initialize quotation items
      setQuotationItems(rfq.lineItems.map(li => ({ itemId: li.id, unitPrice: 0, total: 0 })));
    } else {
      // Procurement: fetch quotations for this RFQ
      setLoading(true);
      const quotes = await getQuotationsForRFQ(rfq.id);
      setRfqQuotations(quotes);
      setLoading(false);
    }
  };

  // Vendor Functions
  const handlePriceChange = (itemId: string, price: number) => {
    setQuotationItems(prev => prev.map(qi => {
      if (qi.itemId === itemId) {
        const lineItem = selectedRfq?.lineItems.find(li => li.id === itemId);
        return { ...qi, unitPrice: price, total: price * (lineItem?.qty || 1) };
      }
      return qi;
    }));
  };

  const subtotal = quotationItems.reduce((acc, curr) => acc + curr.total, 0);
  const gstAmount = subtotal * (taxPercentage / 100);
  const grandTotal = subtotal + gstAmount;

  const handleSubmitQuotation = async (status: 'Draft' | 'Submitted') => {
    if (!selectedRfq || !myVendorId) return;
    try {
      await submitQuotation({
        rfqId: selectedRfq.id,
        vendorId: myVendorId,
        items: quotationItems,
        deliveryDays,
        taxPercentage,
        paymentTerms,
        subtotal,
        gstAmount,
        grandTotal,
        status
      });
      alert(`Quotation ${status === 'Draft' ? 'saved as Draft' : 'Submitted'}!`);
      setSelectedRfq(null);
    } catch (err) {
      console.error(err);
      alert('Failed to submit quotation');
    }
  };

  const handleApproveQuote = async (quotationId: string) => {
    if (!window.confirm('Are you sure you want to select and approve this quotation?')) return;
    try {
      await updateQuotationStatus(quotationId, 'Selected');
      alert('Quotation Selected successfully! It will now appear in Approvals.');
      // Refresh quotations
      if (selectedRfq) {
        setLoading(true);
        const quotes = await getQuotationsForRFQ(selectedRfq.id);
        setRfqQuotations(quotes);
        setLoading(false);
      }
    } catch (err) {
      console.error(err);
      alert('Failed to approve quotation.');
    }
  };

  // Render List
  if (!selectedRfq) {
    return (
      <div className={styles.container}>
        <div className={styles.header}>
          <div>
            <h1 className={styles.title}>Quotations</h1>
            <p className={styles.subtitle}>{user?.role === 'Vendor' ? 'Submit quotations for your assigned RFQs' : 'Review and compare vendor quotations'}</p>
          </div>
        </div>
        <div className={styles.section}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>RFQ Title</th>
                <th>Deadline</th>
                <th>Status</th>
                <th>Action</th>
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
                    <td>
                      <button className={styles.viewButton} onClick={() => handleSelectRfq(rfq)}>
                        {user?.role === 'Vendor' ? 'Submit Quote' : 'View Quotes'}
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    );
  }

  // Render Vendor Submission
  if (user?.role === 'Vendor') {
    return (
      <div className={styles.container}>
        <div className={styles.header}>
          <div>
            <h1 className={styles.title}>Submit Quotations</h1>
            <p className={styles.subtitle}>RFQ: {selectedRfq.title} - Deadline: {selectedRfq.deadline}</p>
          </div>
          <button className={styles.secondaryButton} onClick={() => setSelectedRfq(null)}>Back</button>
        </div>

        <div className={styles.rfqSummary}>
          <strong>RFQ Summary:</strong> {selectedRfq.description}
        </div>

        <div className={styles.section}>
          <h3 style={{marginTop: 0}}>Your Quotation</h3>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>Item</th>
                <th>Qty</th>
                <th>Unit price</th>
                <th>Total</th>
              </tr>
            </thead>
            <tbody>
              {selectedRfq.lineItems.map(li => {
                const qi = quotationItems.find(q => q.itemId === li.id);
                return (
                  <tr key={li.id}>
                    <td>{li.item}</td>
                    <td>{li.qty}</td>
                    <td>
                      <input 
                        type="number" 
                        value={qi?.unitPrice || ''} 
                        onChange={e => handlePriceChange(li.id, parseFloat(e.target.value) || 0)} 
                        placeholder="₹0.00"
                      />
                    </td>
                    <td>₹{qi?.total || 0}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>

          <div style={{ display: 'flex', gap: '24px', marginTop: '16px' }}>
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div className={styles.inputGroup}>
                <label className={styles.label}>Tax / GST %</label>
                <input type="number" className={styles.input} value={taxPercentage} onChange={e => setTaxPercentage(parseFloat(e.target.value) || 0)} />
              </div>
              <div className={styles.inputGroup}>
                <label className={styles.label}>Delivery (days)</label>
                <input type="number" className={styles.input} value={deliveryDays} onChange={e => setDeliveryDays(parseInt(e.target.value) || 0)} />
              </div>
              <div className={styles.inputGroup}>
                <label className={styles.label}>Note / Terms</label>
                <textarea className={styles.textarea} value={paymentTerms} onChange={e => setPaymentTerms(e.target.value)} placeholder="Payment Terms: 20 days net..."></textarea>
              </div>
            </div>

            <div style={{ flex: 1 }}>
              <div className={styles.totalsBox}>
                <div className={styles.totalsRow}>
                  <span>Subtotal</span>
                  <span>₹{subtotal.toFixed(2)}</span>
                </div>
                <div className={styles.totalsRow}>
                  <span>GST ({taxPercentage}%)</span>
                  <span>₹{gstAmount.toFixed(2)}</span>
                </div>
                <div className={`${styles.totalsRow} ${styles.grandTotal}`}>
                  <span>Grand total</span>
                  <span>₹{grandTotal.toFixed(2)}</span>
                </div>
              </div>
            </div>
          </div>

          <div className={styles.footerActions}>
            <button className={styles.primaryButton} onClick={() => handleSubmitQuotation('Submitted')}>Submit Quotation</button>
            <button className={styles.secondaryButton} onClick={() => handleSubmitQuotation('Draft')}>Save Draft</button>
          </div>
        </div>
      </div>
    );
  }

  // Render Procurement Comparison
  // Find lowest grand total
  let lowestTotal = Infinity;
  rfqQuotations.forEach(q => {
    if (q.grandTotal < lowestTotal) lowestTotal = q.grandTotal;
  });

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <div>
          <h1 className={styles.title}>Quotation Comparison</h1>
          <p className={styles.subtitle}>RFQ: {selectedRfq.title} - {rfqQuotations.length} quotations received</p>
        </div>
        <button className={styles.secondaryButton} onClick={() => setSelectedRfq(null)}>Back</button>
      </div>

      <div className={styles.section} style={{ overflowX: 'auto' }}>
        {loading ? (
          <p>Loading quotations...</p>
        ) : rfqQuotations.length === 0 ? (
          <p>No quotations submitted yet.</p>
        ) : (
          <table className={styles.comparisonTable}>
            <thead>
              <tr>
                <th>Criteria</th>
                {rfqQuotations.map(q => {
                  const isLowest = q.grandTotal === lowestTotal;
                  return (
                    <th key={q.id} className={isLowest ? styles.lowestCell : ''}>
                      {vendorsMap[q.vendorId]?.name || 'Unknown Vendor'} {isLowest ? '(Lowest)' : ''}
                    </th>
                  );
                })}
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Grand Total</td>
                {rfqQuotations.map(q => (
                  <td key={q.id} className={q.grandTotal === lowestTotal ? styles.lowestCell : ''}>
                    ₹{q.grandTotal.toFixed(2)}
                  </td>
                ))}
              </tr>
              <tr>
                <td>GST %</td>
                {rfqQuotations.map(q => <td key={q.id}>{q.taxPercentage}%</td>)}
              </tr>
              <tr>
                <td>Delivery (days)</td>
                {rfqQuotations.map(q => <td key={q.id}>{q.deliveryDays}</td>)}
              </tr>
              <tr>
                <td>Payment Terms</td>
                {rfqQuotations.map(q => <td key={q.id}>{q.paymentTerms}</td>)}
              </tr>
              <tr>
                <td>Action</td>
                {rfqQuotations.map(q => {
                  const isSelectedOrAwarded = q.status === 'Selected' || q.status === 'Awarded';
                  const isAwarded = q.status === 'Awarded';
                  return (
                    <td key={q.id} className={q.grandTotal === lowestTotal ? styles.lowestCell : ''}>
                      <button 
                        className={q.grandTotal === lowestTotal ? styles.selectApproveButton : styles.selectButton}
                        onClick={() => handleApproveQuote(q.id)}
                        disabled={isSelectedOrAwarded}
                      >
                        {isAwarded ? 'PO Generated' : (q.status === 'Selected' ? 'Pending Final Approval' : (q.grandTotal === lowestTotal ? 'Select & Approve' : 'Select'))}
                      </button>
                    </td>
                  );
                })}
              </tr>
            </tbody>
          </table>
        )}
        {rfqQuotations.length > 0 && (
          <p style={{ fontSize: '12px', color: 'var(--accent-red)', marginTop: '8px' }}>
            * Green = lowest price, selecting vendor initiates the approval workflow.
          </p>
        )}
      </div>
    </div>
  );
};

export default Quotations;
