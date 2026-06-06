import React, { useState, useEffect } from 'react';
import styles from './Vendors.module.css';
import AddVendorModal from '../components/AddVendorModal';
import ViewVendorModal from '../components/ViewVendorModal';
import { getVendors, type Vendor } from '../services/vendorService';

const Vendors = () => {
  const [vendors, setVendors] = useState<Vendor[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedVendor, setSelectedVendor] = useState<Vendor | null>(null);
  const [activeTab, setActiveTab] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');

  const fetchVendors = async () => {
    setLoading(true);
    try {
      const data = await getVendors();
      setVendors(data);
    } catch (error) {
      console.error('Failed to fetch vendors:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchVendors();
  }, []);

  const handleVendorAdded = () => {
    fetchVendors();
  };

  const filteredVendors = vendors.filter(vendor => {
    const matchesTab = activeTab === 'All' || vendor.status === activeTab;
    const searchLower = searchQuery.toLowerCase();
    const matchesSearch = vendor.name.toLowerCase().includes(searchLower) || 
                          vendor.gstNumber.toLowerCase().includes(searchLower) ||
                          vendor.category.toLowerCase().includes(searchLower);
    return matchesTab && matchesSearch;
  });

  const getStatusClass = (status: string) => {
    switch(status) {
      case 'Active': return styles.statusActive;
      case 'Pending': return styles.statusPending;
      case 'Blocked': return styles.statusBlocked;
      default: return '';
    }
  };

  const getTabLabel = (tabName: string) => {
    if (tabName === 'All') return `All (${vendors.length})`;
    const count = vendors.filter(v => v.status === tabName).length;
    return `${tabName} (${count})`;
  };

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <div>
          <h1 className={styles.title}>Vendors</h1>
          <p className={styles.subtitle}>Manage supplier profiles and registrations</p>
        </div>
        <button className={styles.addButton} onClick={() => setIsModalOpen(true)}>
          + Add Vendor
        </button>
      </div>

      <div className={styles.searchContainer}>
        <input 
          type="text" 
          placeholder="Search bar ...... search by name, gst number, category..." 
          className={styles.searchInput}
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
        />
      </div>

      <div>
        <div className={styles.tabs}>
          {['All', 'Active', 'Pending', 'Blocked'].map(tab => (
            <button 
              key={tab}
              className={`${styles.tab} ${activeTab === tab ? styles.active : ''}`}
              onClick={() => setActiveTab(tab)}
            >
              {getTabLabel(tab)}
            </button>
          ))}
        </div>

        <div className={styles.tableContainer}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>Vendor Name</th>
                <th>Category</th>
                <th>GST no.</th>
                <th>Contact no.</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={6} style={{textAlign: 'center'}}>Loading...</td></tr>
              ) : filteredVendors.length === 0 ? (
                <tr><td colSpan={6} style={{textAlign: 'center'}}>No vendors found.</td></tr>
              ) : (
                filteredVendors.map(vendor => (
                  <tr key={vendor.id}>
                    <td>{vendor.name}</td>
                    <td>{vendor.category}</td>
                    <td>{vendor.gstNumber}</td>
                    <td>{vendor.contactNumber}</td>
                    <td className={getStatusClass(vendor.status)}>{vendor.status}</td>
                    <td>
                      <button className={styles.viewButton} onClick={() => setSelectedVendor(vendor)}>View</button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {isModalOpen && (
        <AddVendorModal 
          onClose={() => setIsModalOpen(false)} 
          onVendorAdded={handleVendorAdded} 
        />
      )}

      {selectedVendor && (
        <ViewVendorModal
          vendor={selectedVendor}
          onClose={() => setSelectedVendor(null)}
          onVendorUpdated={handleVendorAdded}
        />
      )}
    </div>
  );
};

export default Vendors;
