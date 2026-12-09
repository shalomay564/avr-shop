import { Link, NavLink, Outlet, useLocation } from "react-router-dom";
import { useSettings } from "../lib/api";
import { useCart } from "../lib/cart";
import { useAuth } from "../lib/auth";

export default function Layout() {
  const { data: s } = useSettings();
  const { count } = useCart();
  const { session, signOut } = useAuth();
  const { pathname } = useLocation();
  const name = s?.company_name || "Майстерня електрощитів";
  return (
    <div className="flex min-h-screen flex-col">
      <header className="sticky top-0 z-20 border-b border-graphite/10 bg-milk/80 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-4">
          <Link to="/" className="flex items-center gap-2 font-semibold tracking-tight">
            <span className="inline-block h-2.5 w-2.5 rounded-full bg-sage shadow-[0_0_10px_2px_rgba(245,165,36,.7)]" />{name}
          </Link>
          <nav className="flex items-center gap-5 text-sm">
            <NavLink to="/catalog" className="transition hover:text-sage">Каталог</NavLink>
            <NavLink to="/configurator" className="transition hover:text-sage">Конфігуратор</NavLink>
            {session && <NavLink to="/account" className="transition hover:text-sage">Кабінет</NavLink>}
            <NavLink to="/cart" className="transition hover:text-sage">Кошик{count > 0 && <span className="ml-1.5 rounded-full bg-sage px-2 py-0.5 text-xs font-semibold text-milk">{count}</span>}</NavLink>
            <Link to="/custom-order" className="btn btn-dark !py-2">Замовити виготовлення</Link>
          </nav>
        </div>
      </header>
      <main key={pathname} className="fade-in flex-1"><Outlet /></main>
      <footer className="border-t border-graphite/10 py-8 text-center text-xs text-graphite/60">
        © {new Date().getFullYear()} {name} · <Link to="/library" className="underline">Документація</Link> · {session ? <button className="underline" onClick={signOut}>Вийти</button> : <Link to="/login" className="underline">Вхід</Link>}
      </footer>
    </div>
  );
}
