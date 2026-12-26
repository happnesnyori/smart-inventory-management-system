
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
  Outlet,
} from 'react-router-dom';

import Sidebar from './components/Sidebar';
import Navbar from './components/Navbar';
import ProtectedRoute from './components/ProtectedRoute';

import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import Products from './pages/Products';
import ProductForm from './pages/ProductForm';
import Categories from './pages/Categories';
import CategoryForm from './pages/CategoryForm';
import CategoryDetail from './pages/CategoryDetail';
import StockManagement from './pages/StockManagement';
import StockAdjustmentForm from './pages/StockAdjustmentForm';
import Suppliers from './pages/Suppliers';
import SupplierForm from './pages/SupplierForm';
import Sales from './pages/Sales';
import SaleForm from './pages/SaleForm';
import Purchases from './pages/Purchases';
import PurchaseForm from './pages/PurchaseForm';
import Reports from './pages/Reports';
import Settings from './pages/Settings';

// Main inventory layout
function MainLayout() {
  return (
    <div className="app-layout">

      <Sidebar />

      <div className="app-main">

        <Navbar />

        <main className="page-content">
          <Outlet />
        </main>

      </div>

    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>

      <Routes>

        {/* Authentication pages */}

        <Route path="/login" element={<Login />} />

        <Route path="/register" element={<Register />} />


        {/* Protected inventory pages */}

        <Route
          element={
            <ProtectedRoute>
              <MainLayout />
            </ProtectedRoute>
          }
        >

          <Route path="/" element={<Dashboard />} />

          <Route path="/products" element={<Products />} />
          <Route path="/products/add" element={<ProductForm />} />
          <Route path="/products/:id/edit" element={<ProductForm />} />

          <Route path="/categories" element={<Categories />} />
          <Route path="/categories/add" element={<CategoryForm />} />
          <Route path="/categories/:id" element={<CategoryDetail />} />
          <Route path="/categories/:id/edit" element={<CategoryForm />} />

          <Route path="/stock" element={<StockManagement />} />
          <Route path="/stock/adjust" element={<StockAdjustmentForm />} />
          <Route path="/stock/adjust/:type" element={<StockAdjustmentForm />} />

          <Route path="/suppliers" element={<Suppliers />} />
          <Route path="/suppliers/add" element={<SupplierForm />} />
          <Route path="/suppliers/:id/edit" element={<SupplierForm />} />

          <Route path="/purchases" element={<Purchases />} />
          <Route path="/purchases/add" element={<PurchaseForm />} />
          <Route path="/purchases/:id/edit" element={<PurchaseForm />} />

          <Route path="/sales" element={<Sales />} />
          <Route path="/sales/add" element={<SaleForm />} />
          <Route path="/sales/:id/edit" element={<SaleForm />} />

          <Route path="/reports" element={<Reports />} />

          <Route path="/settings" element={<Settings />} />

        </Route>

        {/* Unknown routes */}

        <Route path="*" element={<Navigate to="/login" replace />} />

      </Routes>

    </BrowserRouter>
  );
}
