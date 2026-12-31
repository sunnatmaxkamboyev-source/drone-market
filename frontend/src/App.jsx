import {
  BrowserRouter,
  Routes,
  Route,
  Outlet,
} from "react-router-dom";

// Store components
import Navbar from "./components/Navbar/Navbar";
import Footer from "./components/Footer/Footer";

// Store pages
import Home from "./pages/Home";
import Catalog from "./pages/Catalog";
import ProductDetails from "./pages/ProductDetails";
import Cart from "./pages/Cart";
import Checkout from "./pages/Checkout";
import Profile from "./pages/Profile";

// Customer authentication
import Login from "./pages/auth/Login";
import Register from "./pages/auth/Register";
import VerifyEmail from "./pages/auth/VerifyEmail";
import CustomerProtectedRoute from "./pages/auth/CustomerProtectedRoute";

// Admin authentication
import AdminLogin from "./pages/admin/AdminLogin";
import AdminLayout from "./pages/admin/AdminLayout";
import ProtectedRoute from "./pages/admin/ProtectedRoute";

// Admin pages
import AdminDashboard from "./pages/admin/AdminDashboard";
import AdminProducts from "./pages/admin/AdminProducts";
import AdminCategories from "./pages/admin/AdminCategories";
import AdminOrders from "./pages/admin/AdminOrders";
import AdminCustomers from "./pages/admin/AdminCustomers";
import AdminSettings from "./pages/admin/AdminSettings";

// Context providers
import { CartProvider } from "./context/CartContext";
import { AdminProvider } from "./context/AdminContext";
import { CustomerProvider } from "./context/CustomerContext";

// Global styles
import "./App.css";

// STORE LAYOUT
function StoreLayout() {
  return (
    <>
      <Navbar />

      <main>
        <Outlet />
      </main>

      <Footer />
    </>
  );
}

// MAIN APP
function App() {
  return (
    <AdminProvider>
      <CustomerProvider>
        <CartProvider>
          <BrowserRouter>
            <Routes>

              {/* STORE ROUTES */}
              <Route element={<StoreLayout />}>
                <Route path="/" element={<Home />} />
                <Route path="/catalog" element={<Catalog />} />
                <Route path="/product/:id" element={<ProductDetails />} />
                <Route path="/cart" element={<Cart />} />
                <Route path="/checkout" element={<Checkout />} />

                {/* CUSTOMER PROFILE */}
                <Route element={<CustomerProtectedRoute />}>
                  <Route path="/profile" element={<Profile />} />
                </Route>
              </Route>

              {/* CUSTOMER AUTH ROUTES */}
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
              <Route path="/verify-email" element={<VerifyEmail />} />

              {/* ADMIN LOGIN */}
              <Route
                path="/admin/login"
                element={<AdminLogin />}
              />

              {/* ADMIN PROTECTED ROUTES */}
              <Route element={<ProtectedRoute />}>
                <Route path="/admin" element={<AdminLayout />}>

                  <Route
                    path="dashboard"
                    element={<AdminDashboard />}
                  />

                  <Route
                    path="products"
                    element={<AdminProducts />}
                  />

                  <Route
                    path="categories"
                    element={<AdminCategories />}
                  />

                  <Route
                    path="orders"
                    element={<AdminOrders />}
                  />

                  <Route
                    path="customers"
                    element={<AdminCustomers />}
                  />

                  <Route
                    path="settings"
                    element={<AdminSettings />}
                  />

                </Route>
              </Route>

            </Routes>
          </BrowserRouter>
        </CartProvider>
      </CustomerProvider>
    </AdminProvider>
  );
}

export default App;
