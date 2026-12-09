import { Link, NavLink, Navigate, Outlet } from "react-router-dom";
import { isStaff, isWorkshop, useAuth } from "../lib/auth";
import { useSeo } from "../lib/seo";

export default function AdminLayout() {
  useSeo({ title: "Адмінка", noindex: true });
  const { session, role, loading, signOut } = useAuth();
  if (loading) return <p className="p-10 text-sm">Завантаження…</p>;
  if (!session) return <Navigate to="/login" replace />;
  if (!isStaff(role)) return <p className="p-10">Немає доступу. <Link className="underline" to="/">На головну</Link> · <button className="underline" onClick={signOut}>Вийти</button></p>;
  const cls = ({ isActive }: { isActive: boolean }) => (isActive ? "font-semibold" : "text-graphite/70 hover:text-graphite");
  return (
    <div className="min-h-screen bg-milk">
      <header className="border-b border-graphite/10 bg-beige">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-5 py-3 text-sm">
          <nav className="flex gap-5">
            <NavLink to="/admin/orders" className={cls}>Замовлення</NavLink>
            <NavLink to="/admin/requests" className={cls}>Заявки</NavLink>
            <NavLink to="/admin/leads" className={cls}>Ліди</NavLink>
            <NavLink to="/admin/clients" className={cls}>Клієнти</NavLink>
            <NavLink to="/admin/tasks" className={cls}>Завдання</NavLink>
            {isWorkshop(role) && <NavLink to="/admin/products" className={cls}>Товари</NavLink>}
            {isWorkshop(role) && <NavLink to="/admin/quotes" className={cls}>КП</NavLink>}
            {isWorkshop(role) && <NavLink to="/admin/documents" className={cls}>Документи</NavLink>}
            {role === "admin" && <NavLink to="/admin/settings" className={cls}>Налаштування</NavLink>}
            <Link to="/" className="text-graphite/70">На сайт</Link>
          </nav>
          <button className="underline" onClick={signOut}>Вийти</button>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-5 py-8"><Outlet /></main>
    </div>
  );
}
