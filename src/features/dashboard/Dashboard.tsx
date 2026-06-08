import { useState, useEffect } from 'react';
import { useAuth } from '../auth/contexts/AuthContext';
import { getVendors } from '../vendors/services/vendorService';
import { getRFQs, getAllQuotations } from '../rfqs/services/rfqService';
import { getPOs, getInvoices } from '../procurement/services/poService';
import styles from '../../styles/SharedList.module.css'; 

const Dashboard = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState({
    vendors: 0,
    activeRfqs: 0,
    pendingApprovals: 0,
    totalPOs: 0,
    pendingInvoices: 0
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const [vendors, rfqs, quotations, pos, invoices] = await Promise.all([
          getVendors(),
          getRFQs(),
          getAllQuotations(),
          getPOs(),
          getInvoices()
        ]);

        let vendorCount = vendors.length;
        let activeRfqs = rfqs.filter(r => r.status === 'Published').length;
        let pendingApprovals = quotations.filter(q => q.status === 'Selected').length;
        let totalPOs = pos.length;
        let pendingInvoices = invoices.filter(i => i.status === 'Pending').length;

        if (user?.role === 'Vendor') {
          const me = vendors.find(v => v.contactEmail === user.email);
          if (me) {
            activeRfqs = rfqs.filter(r => r.assignedVendors.includes(me.id) && r.status === 'Published').length;
            totalPOs = pos.filter(p => p.vendorId === me.id).length;
            pendingInvoices = invoices.filter(i => i.vendorId === me.id && i.status === 'Pending').length;
          }
        }

        setStats({
          vendors: vendorCount,
          activeRfqs,
          pendingApprovals,
          totalPOs,
          pendingInvoices
        });
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    if (user) {
      fetchStats();
    }
  }, [user]);

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <div>
          <h1 className={styles.title}>Dashboard</h1>
          <p className={styles.subtitle}>Welcome back, {user?.role} - Today's Overview</p>
        </div>
      </div>

      {loading ? (
        <div style={{ padding: '40px', textAlign: 'center', color: 'var(--text-muted)' }}>Loading metrics...</div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '24px', marginTop: '24px' }}>
          
          {(user?.role === 'Admin' || user?.role === 'Procurement Officer') && (
            <div style={{ background: 'var(--bg-secondary)', padding: '24px', borderRadius: '8px', border: '1px solid var(--border-color)', boxShadow: '0 4px 6px rgba(0,0,0,0.1)' }}>
              <h3 style={{ margin: '0 0 8px 0', color: 'var(--text-muted)', fontSize: '14px', textTransform: 'uppercase' }}>Total Vendors</h3>
              <p style={{ margin: 0, fontSize: '32px', fontWeight: 'bold', color: 'var(--accent-green)' }}>{stats.vendors}</p>
            </div>
          )}

          <div style={{ background: 'var(--bg-secondary)', padding: '24px', borderRadius: '8px', border: '1px solid var(--border-color)', boxShadow: '0 4px 6px rgba(0,0,0,0.1)' }}>
            <h3 style={{ margin: '0 0 8px 0', color: 'var(--text-muted)', fontSize: '14px', textTransform: 'uppercase' }}>Active RFQs</h3>
            <p style={{ margin: 0, fontSize: '32px', fontWeight: 'bold', color: 'var(--text-primary)' }}>{stats.activeRfqs}</p>
          </div>

          {(user?.role === 'Admin' || user?.role === 'Procurement Officer') && (
            <div style={{ background: 'var(--bg-secondary)', padding: '24px', borderRadius: '8px', border: '1px solid var(--border-color)', boxShadow: '0 4px 6px rgba(0,0,0,0.1)' }}>
              <h3 style={{ margin: '0 0 8px 0', color: 'var(--text-muted)', fontSize: '14px', textTransform: 'uppercase' }}>Pending Approvals</h3>
              <p style={{ margin: 0, fontSize: '32px', fontWeight: 'bold', color: 'var(--accent-red)' }}>{stats.pendingApprovals}</p>
            </div>
          )}

          <div style={{ background: 'var(--bg-secondary)', padding: '24px', borderRadius: '8px', border: '1px solid var(--border-color)', boxShadow: '0 4px 6px rgba(0,0,0,0.1)' }}>
            <h3 style={{ margin: '0 0 8px 0', color: 'var(--text-muted)', fontSize: '14px', textTransform: 'uppercase' }}>Total POs</h3>
            <p style={{ margin: 0, fontSize: '32px', fontWeight: 'bold', color: '#3b82f6' }}>{stats.totalPOs}</p>
          </div>

          <div style={{ background: 'var(--bg-secondary)', padding: '24px', borderRadius: '8px', border: '1px solid var(--border-color)', boxShadow: '0 4px 6px rgba(0,0,0,0.1)' }}>
            <h3 style={{ margin: '0 0 8px 0', color: 'var(--text-muted)', fontSize: '14px', textTransform: 'uppercase' }}>Pending Invoices</h3>
            <p style={{ margin: 0, fontSize: '32px', fontWeight: 'bold', color: '#f59e0b' }}>{stats.pendingInvoices}</p>
          </div>

        </div>
      )}

      <div style={{ marginTop: '40px' }}>
        <h2 style={{ fontSize: '18px', marginBottom: '16px', color: 'var(--text-primary)' }}>System Notice</h2>
        <div style={{ background: 'rgba(59, 130, 246, 0.1)', borderLeft: '4px solid #3b82f6', padding: '16px', borderRadius: '4px' }}>
          <p style={{ margin: 0, color: '#bfdbfe', lineHeight: '1.5' }}>
            Welcome to the VendorBridge System. All modules are currently operational. <br/>
            {user?.role === 'Vendor' 
              ? "Please ensure you review and submit quotations for any newly assigned RFQs before the deadline." 
              : "Remember to review pending quotations in the Approvals tab and verify submitted invoices promptly to maintain a smooth procurement pipeline."}
          </p>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
