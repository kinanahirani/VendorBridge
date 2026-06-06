import { NavLink } from 'react-router-dom';
import styles from './Sidebar.module.css';

const navItems = [
  { path: '/', label: 'Dashboard' },
  { path: '/vendors', label: 'Vendors' },
  { path: '/rfqs', label: "RFQ's" },
  { path: '/quotations', label: 'Quotations' },
  { path: '/approvals', label: 'Approvals' },
  { path: '/purchase-orders', label: 'Purchase orders' },
  { path: '/invoices', label: 'Invoices' },
  { path: '/reports', label: 'Reports' },
  { path: '/activity', label: 'Activity' },
];

const Sidebar = () => {
  return (
    <aside className={styles.sidebar}>
      <nav className={styles.nav}>
        {navItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            className={({ isActive }) => 
              `${styles.navItem} ${isActive ? styles.active : ''}`
            }
          >
            - {item.label}
          </NavLink>
        ))}
      </nav>
    </aside>
  );
};

export default Sidebar;
