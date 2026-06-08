import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Layout from './features/shared/components/Layout';
import Dashboard from './features/dashboard/Dashboard';
import Vendors from './features/vendors/pages/Vendors';
import RFQs from './features/rfqs/pages/RFQs';
import Quotations from './features/rfqs/pages/Quotations';
import Approvals from './features/procurement/pages/Approvals';
import PurchaseOrders from './features/procurement/pages/PurchaseOrders';
import Invoices from './features/procurement/pages/Invoices';
import Reports from './features/reports/Reports';
import Activity from './features/activity/Activity';
import Login from './features/auth/login/Login';
import Register from './features/auth/register/Register';
import { AuthProvider } from './features/auth/contexts/AuthContext';
import ProtectedRoute from './features/auth/components/ProtectedRoute';

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          
          <Route path="/" element={
            <ProtectedRoute>
              <Layout />
            </ProtectedRoute>
          }>
            <Route index element={<Dashboard />} />
            <Route path="vendors" element={<Vendors />} />
            <Route path="rfqs" element={<RFQs />} />
            <Route path="quotations" element={<Quotations />} />
            <Route path="approvals" element={<Approvals />} />
            <Route path="purchase-orders" element={<PurchaseOrders />} />
            <Route path="invoices" element={<Invoices />} />
            <Route path="reports" element={<Reports />} />
            <Route path="activity" element={<Activity />} />
          </Route>
          
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
