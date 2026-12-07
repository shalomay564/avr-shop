import { Route, Routes } from "react-router-dom";
import Layout from "./components/Layout";
import Home from "./pages/Home";
import Catalog from "./pages/Catalog";
import Product from "./pages/Product";
import CustomOrder from "./pages/CustomOrder";
import Cart from "./pages/Cart";
import Checkout from "./pages/Checkout";
import CheckoutDone from "./pages/CheckoutDone";

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Home />} />
        <Route path="catalog" element={<Catalog />} />
        <Route path="product/:slug" element={<Product />} />
        <Route path="custom-order" element={<CustomOrder />} />
        <Route path="cart" element={<Cart />} />
        <Route path="checkout" element={<Checkout />} />
        <Route path="checkout/done" element={<CheckoutDone />} />
        <Route path="*" element={<p className="p-10">Страница не найдена.</p>} />
      </Route>
    </Routes>
  );
}
