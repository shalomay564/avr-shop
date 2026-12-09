import { Navigate, Route, Routes } from "react-router-dom";
import Login from "./pages/Login";
import AdminLayout from "./admin/AdminLayout";
import Orders from "./admin/Orders";
import Requests from "./admin/Requests";
import Products from "./admin/Products";
import Settings from "./admin/Settings";
import Clients from "./admin/Clients";
import ClientCard from "./admin/ClientCard";
import Tasks from "./admin/Tasks";
import Leads from "./admin/Leads";
import Quotes from "./admin/Quotes";
import Layout from "./components/Layout";
import Home from "./pages/Home";
import Catalog from "./pages/Catalog";
import Product from "./pages/Product";
import CustomOrder from "./pages/CustomOrder";
import Cart from "./pages/Cart";
import Library from "./pages/Library";
import Documents from "./admin/Documents";
import AccountLayout from "./account/AccountLayout";
import MyOrders from "./account/MyOrders";
import MyOrder from "./account/MyOrder";
import Profile from "./account/Profile";
import Configurator from "./pages/Configurator";
import Checkout from "./pages/Checkout";
import CheckoutDone from "./pages/CheckoutDone";

export default function App() {
  return (
    <Routes>
      <Route path="admin" element={<AdminLayout />}>
        <Route index element={<Navigate to="orders" replace />} />
        <Route path="orders" element={<Orders />} />
        <Route path="requests" element={<Requests />} />
        <Route path="products" element={<Products />} />
        <Route path="clients" element={<Clients />} />
        <Route path="clients/:id" element={<ClientCard />} />
        <Route path="tasks" element={<Tasks />} />
        <Route path="leads" element={<Leads />} />
        <Route path="quotes" element={<Quotes />} />
        <Route path="documents" element={<Documents />} />
        <Route path="settings" element={<Settings />} />
      </Route>
      <Route element={<Layout />}>
        <Route path="login" element={<Login />} />
        <Route path="account" element={<AccountLayout />}>
          <Route index element={<Navigate to="orders" replace />} />
          <Route path="orders" element={<MyOrders />} />
          <Route path="orders/:id" element={<MyOrder />} />
          <Route path="profile" element={<Profile />} />
        </Route>
        <Route index element={<Home />} />
        <Route path="catalog" element={<Catalog />} />
        <Route path="product/:slug" element={<Product />} />
        <Route path="custom-order" element={<CustomOrder />} />
        <Route path="cart" element={<Cart />} />
        <Route path="library" element={<Library />} />
        <Route path="configurator" element={<Configurator />} />
        <Route path="checkout" element={<Checkout />} />
        <Route path="checkout/done" element={<CheckoutDone />} />
        <Route path="*" element={<p className="p-10">Сторінку не знайдено.</p>} />
      </Route>
    </Routes>
  );
}
