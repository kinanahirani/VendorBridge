import { NavLink } from "react-router-dom";
import styles from "./Sidebar.module.css";
import { useAuth } from "../../auth/contexts/AuthContext";

const allNavItems = [
  {
    path: "/",
    label: "Dashboard",
    roles: ["Admin", "Manager", "Procurement Officer", "Vendor", "Finance"],
  },
  {
    path: "/vendors",
    label: "Vendors",
    roles: ["Admin", "Manager", "Procurement Officer"],
  },
  {
    path: "/rfqs",
    label: "RFQ's",
    roles: ["Admin", "Manager", "Procurement Officer", "Vendor"],
  },
  {
    path: "/quotations",
    label: "Quotations",
    roles: ["Admin", "Manager", "Procurement Officer", "Vendor"],
  },
  {
    path: "/approvals",
    label: "Approvals",
    roles: ["Admin", "Manager", "Procurement Officer"],
  },
  {
    path: "/purchase-orders",
    label: "Purchase orders",
    roles: ["Admin", "Manager", "Procurement Officer", "Vendor", "Finance"],
  },
  {
    path: "/invoices",
    label: "Invoices",
    roles: ["Admin", "Manager", "Procurement Officer", "Vendor", "Finance"],
  },
  {
    path: "/reports",
    label: "Reports",
    roles: ["Admin", "Manager", "Finance"],
  },
  {
    path: "/activity",
    label: "Activity",
    roles: ["Admin", "Manager", "Procurement Officer"],
  },
];

const Sidebar = () => {
  const { user } = useAuth();

  const visibleNavItems = allNavItems.filter(
    (item) => !user || item.roles.includes(user.role),
  );

  return (
    <aside className={styles.sidebar}>
      <nav className={styles.nav}>
        {visibleNavItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            className={({ isActive }) =>
              `${styles.navItem} ${isActive ? styles.active : ""}`
            }
          >
            {item.label}
          </NavLink>
        ))}
      </nav>
    </aside>
  );
};

export default Sidebar;
