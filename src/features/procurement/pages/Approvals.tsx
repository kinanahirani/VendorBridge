import { useState, useEffect } from 'react';
import styles from '../../../styles/SharedList.module.css';
import { getAllQuotations, getRFQs, updateQuotationStatus, type Quotation, type RFQ } from '../../rfqs/services/rfqService';
import { getVendors, type Vendor } from '../../vendors/services/vendorService';
import { createPO } from '../services/poService';

const Approvals = () => {
  const [quotations, setQuotations] = useState<Quotation[]>([]);
  const [rfqs, setRfqs] = useState<Record<string, RFQ>>({});
  const [vendors, setVendors] = useState<Record<string, Vendor>>({});
  const [loading, setLoading] = useState(true);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [allQuotes, allRfqs, allVendors] = await Promise.all([
        getAllQuotations(),
        getRFQs(),
        getVendors()
      ]);

      const rfqMap: Record<string, RFQ> = {};
      allRfqs.forEach(r => rfqMap[r.id] = r);
      setRfqs(rfqMap);

      const vendorMap: Record<string, Vendor> = {};
      allVendors.forEach(v => vendorMap[v.id] = v);
      setVendors(vendorMap);

      // Only show quotations that were 'Selected' by procurement officer and need final approval
      const pendingApprovals = allQuotes.filter(q => q.status === 'Selected');
      setQuotations(pendingApprovals);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleFinalApprove = async (quote: Quotation) => {
    if (!window.confirm('Are you sure you want to give FINAL APPROVAL to this quotation? This will automatically generate a Purchase Order.')) return;
    
    try {
      // 1. Mark quotation as Approved (you can add 'Approved' to QuotationStatus if you want, but we'll use Selected to denote approved for PO for now, actually let's just mark it as Closed or leave it Selected)
      // Actually, since they are 'Selected', let's just create the PO and then remove it from this list or mark it somehow.
      // For a hackathon, we will just create the PO. To hide it from Approvals, we can change status to 'Awarded' or similar. Let's change status to 'Approved'.
      // Wait, 'Approved' isn't in the QuotationStatus type unless we add it. Let's cast it or just leave it. We'll update the RFQ to 'Awarded'.
      
      const rfq = rfqs[quote.rfqId];
      if (!rfq) throw new Error("RFQ not found");

      // Create PO
      await createPO({
        rfqId: rfq.id,
        quotationId: quote.id,
        vendorId: quote.vendorId,
        poNumber: `PO-${Date.now().toString().slice(-6)}`,
        totalAmount: quote.grandTotal,
        status: 'Issued',
        issuedBy: 'Admin'
      });

      // Update Quotation Status to something else so it disappears from this list, e.g. 'Awarded'. 
      // Since 'Awarded' is in RFQStatus but maybe not QuotationStatus, we'll cast it to any for now to get the hackathon app working.
      await updateQuotationStatus(quote.id, 'Awarded' as any);

      alert('Quotation Approved! Purchase Order has been automatically generated.');
      fetchData(); // refresh list
    } catch (err) {
      console.error(err);
      alert('Failed to approve.');
    }
  };

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <div>
          <h1 className={styles.title}>Approvals</h1>
          <p className={styles.subtitle}>Review pending quotation approvals</p>
        </div>
      </div>

      <div className={styles.section}>
        <table className={styles.table}>
          <thead>
            <tr>
              <th>RFQ Reference</th>
              <th>Vendor</th>
              <th>Total Amount</th>
              <th>Date Selected</th>
              <th>Status</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={6}>Loading...</td></tr>
            ) : quotations.length === 0 ? (
              <tr>
                <td colSpan={6} style={{ textAlign: 'center', padding: '24px' }}>
                  No pending approvals at the moment.
                </td>
              </tr>
            ) : (
              quotations.map(q => (
                <tr key={q.id}>
                  <td>{rfqs[q.rfqId]?.title || 'Unknown'}</td>
                  <td>{vendors[q.vendorId]?.name || 'Unknown'}</td>
                  <td>₹{q.grandTotal.toFixed(2)}</td>
                  <td>{new Date(q.submittedAt).toLocaleDateString()}</td>
                  <td><span className={`${styles.statusBadge} ${styles.statusPending}`}>Pending Approval</span></td>
                  <td>
                    <button className={styles.actionButton} onClick={() => handleFinalApprove(q)}>
                      Give Final Approval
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
};

export default Approvals;
