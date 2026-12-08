import { Link, NavLink, Outlet } from "react-router-dom";
import { useSettings } from "../lib/api";
import { useCart } from "../lib/cart";

export default function Layout() {
  const { data: s } = useSettings();
  const { count } = useCart();
  const name = s?.company_name || "Мастерская электрощитов";
  return (
    <div className="flex min-h-screen flex-col">
      <header className="border-b border-graphite/10">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-4">
          <Link to="/" className="font-semibold tracking-tight">{name}</Link>
          <nav className="flex items-center gap-6 text-sm">
            <NavLink to="/catalog" className="hover:text-sage">Каталог</NavLink>
            <NavLink to="/cart" className="hover:text-sage">Корзина{count > 0 && ` (${count})`}</NavLink>
            <Link to="/custom-order" className="btn btn-dark !py-2">Заказать изготовление</Link>
          </nav>
        </div>
      </header>
      <main className="flex-1"><Outlet /></main>
      <footer className="border-t border-graphite/10 py-8 text-center text-xs text-graphite/60">
        © {new Date().getFullYear()} {name} · <Link to="/login" className="underline">Вход</Link>
      </footer>
    </div>
  );
}
