import { useState, useRef, useEffect } from 'react';
import { Outlet, useNavigate } from 'react-router-dom';
import { signOut } from 'firebase/auth';
import { auth } from '../../../firebase';
import { useAuth } from '../../auth/contexts/AuthContext';
import Sidebar from './Sidebar';
import styles from './Layout.module.css';

const Layout = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const handleLogout = async () => {
    try {
      await signOut(auth);
      navigate('/login');
    } catch (err) {
      console.error('Failed to log out', err);
    }
  };

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <div className={styles.layout}>
      <Sidebar />
      <div className={styles.mainContent}>
        <header className={styles.topHeader}>
          <div className={styles.brand}>VendorBridge</div>
          <div ref={dropdownRef} style={{ position: 'relative' }}>
            <div 
              className={styles.profileCircle} 
              onClick={() => setDropdownOpen(!dropdownOpen)}
              style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundColor: '#333', color: '#fff', fontWeight: 'bold' }}
            >
              {user?.email?.charAt(0).toUpperCase() || 'U'}
            </div>
            {dropdownOpen && (
              <div style={{
                position: 'absolute', top: '48px', right: '0', 
                backgroundColor: 'var(--bg-secondary)', border: '1px solid var(--border-color)',
                borderRadius: '8px', padding: '16px', minWidth: '200px',
                boxShadow: '0 4px 12px rgba(0,0,0,0.5)', zIndex: 100
              }}>
                <p style={{ margin: '0 0 4px 0', fontWeight: 'bold', color: 'var(--text-primary)' }}>{user?.email}</p>
                <p style={{ margin: '0 0 16px 0', fontSize: '12px', color: 'var(--accent-green)' }}>Role: {user?.role}</p>
                <button 
                  onClick={handleLogout}
                  style={{
                    width: '100%', padding: '8px', backgroundColor: 'var(--accent-red)',
                    color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer'
                  }}
                >
                  Logout
                </button>
              </div>
            )}
          </div>
        </header>
        <main className={styles.contentArea}>
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default Layout;
