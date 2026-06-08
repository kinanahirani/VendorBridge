import React, { useEffect, useState } from 'react';
import { getVendors, type Vendor } from '../../vendors/services/vendorService';

interface DocumentViewerModalProps {
  type: 'Invoice' | 'Purchase Order';
  data: any;
  onClose: () => void;
}

const DocumentViewerModal: React.FC<DocumentViewerModalProps> = ({ type, data, onClose }) => {
  const [vendor, setVendor] = useState<Vendor | null>(null);

  useEffect(() => {
    // Fetch vendor details to make the document look real
    const fetchVendor = async () => {
      if (data?.vendorId) {
        const allVendors = await getVendors();
        const v = allVendors.find(v => v.id === data.vendorId);
        if (v) setVendor(v);
      }
    };
    fetchVendor();
  }, [data]);

  const handlePrint = () => {
    window.print();
  };

  return (
    <>
      <style>
        {`
          @media print {
            body * {
              visibility: hidden;
            }
            #printable-document, #printable-document * {
              visibility: visible;
            }
            #printable-document {
              position: absolute;
              left: 0;
              top: 0;
              width: 100%;
              background: white;
              color: black;
            }
            .hide-on-print {
              display: none !important;
            }
          }
        `}
      </style>
      <div style={{
        position: 'fixed', top: 0, left: 0, width: '100vw', height: '100vh',
        backgroundColor: 'rgba(0,0,0,0.8)', zIndex: 9999, display: 'flex',
        justifyContent: 'center', alignItems: 'flex-start', padding: '40px 24px', overflowY: 'auto'
      }}>
        <div style={{
          background: 'white', color: 'black', width: '21cm', minHeight: '29.7cm',
          padding: '40px', borderRadius: '4px', position: 'relative',
          boxShadow: '0 0 20px rgba(0,0,0,0.5)', fontFamily: 'Helvetica, Arial, sans-serif'
        }} id="printable-document">
          
          <button className="hide-on-print" onClick={onClose} style={{
            position: 'absolute', top: '16px', right: '16px', 
            background: 'red', color: 'white', border: 'none', 
            padding: '8px 16px', cursor: 'pointer', borderRadius: '4px'
          }}>Close</button>

          <button className="hide-on-print" onClick={handlePrint} style={{
            position: 'absolute', top: '16px', right: '100px', 
            background: '#4f46e5', color: 'white', border: 'none', 
            padding: '8px 16px', cursor: 'pointer', borderRadius: '4px'
          }}>Print</button>

          <div style={{ borderBottom: '2px solid #333', paddingBottom: '20px', marginBottom: '20px', display: 'flex', justifyContent: 'space-between' }}>
            <div>
              <h1 style={{ margin: 0, color: '#333' }}>VENDOR BRIDGE ERP</h1>
              <p style={{ margin: '4px 0', color: '#666' }}>123 Corporate Tower, CityCenter</p>
              <p style={{ margin: 0, color: '#666' }}>contact@vendorbridge.com</p>
            </div>
            <div style={{ textAlign: 'right' }}>
              <h2 style={{ margin: 0, fontSize: '32px', color: '#4f46e5', textTransform: 'uppercase' }}>{type}</h2>
              <p style={{ margin: '4px 0', fontWeight: 'bold' }}>
                Ref #: {type === 'Invoice' ? data.invoiceNumber : data.poNumber}
              </p>
              <p style={{ margin: 0 }}>
                Date: {new Date(type === 'Invoice' ? data.submittedAt : data.issuedAt).toLocaleDateString()}
              </p>
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '40px' }}>
            <div>
              <h3 style={{ margin: '0 0 8px 0', color: '#666' }}>Bill To / Issued By:</h3>
              <p style={{ margin: 0, fontWeight: 'bold' }}>Vendor Bridge Corporation</p>
              <p style={{ margin: '4px 0' }}>Procurement Department</p>
            </div>
            <div style={{ textAlign: 'right' }}>
              <h3 style={{ margin: '0 0 8px 0', color: '#666' }}>{type === 'Invoice' ? 'From Vendor:' : 'To Vendor:'}</h3>
              <p style={{ margin: 0, fontWeight: 'bold' }}>{vendor?.name || 'Loading...'}</p>
              <p style={{ margin: '4px 0' }}>GSTIN: {vendor?.gstNumber || 'N/A'}</p>
              <p style={{ margin: 0 }}>Email: {vendor?.contactEmail || 'N/A'}</p>
            </div>
          </div>

          <table style={{ width: '100%', borderCollapse: 'collapse', marginBottom: '40px' }}>
            <thead>
              <tr style={{ background: '#f3f4f6', color: '#333' }}>
                <th style={{ padding: '12px', textAlign: 'left', borderBottom: '2px solid #d1d5db' }}>Description</th>
                <th style={{ padding: '12px', textAlign: 'right', borderBottom: '2px solid #d1d5db' }}>Amount</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td style={{ padding: '16px 12px', borderBottom: '1px solid #e5e7eb' }}>
                  {type === 'Invoice' ? `Billing for Purchase Order REF: ${data.poId}` : `Procurement Order against Quotation REF: ${data.quotationId}`}
                </td>
                <td style={{ padding: '16px 12px', borderBottom: '1px solid #e5e7eb', textAlign: 'right' }}>
                  ₹{(data.amount || data.totalAmount).toFixed(2)}
                </td>
              </tr>
            </tbody>
          </table>

          <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
            <div style={{ width: '300px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', fontWeight: 'bold', fontSize: '20px', borderTop: '2px solid #333' }}>
                <span>Total Due:</span>
                <span>₹{(data.amount || data.totalAmount).toFixed(2)}</span>
              </div>
            </div>
          </div>

          <div style={{ marginTop: '80px', paddingTop: '20px', borderTop: '1px solid #e5e7eb', color: '#666', fontSize: '14px', textAlign: 'center' }}>
            <p>This is a computer-generated document and requires no signature.</p>
            <p>Status: <strong>{data.status}</strong></p>
          </div>

        </div>
      </div>
    </>
  );
};

export default DocumentViewerModal;
