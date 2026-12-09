import { Navigate, NavLink, Outlet } from "react-router-dom";
import { useAuth } from "../lib/auth";
import { useSeo } from "../lib/seo";

export default function AccountLayout() {
  useSeo({ title: "Особистий кабінет", noindex: true });
  const { session, loading } = useAuth();
  if (loading) return <p className="p-10 text-sm">Завантаження…</p>;
  if (!session) return <Navigate to="/login" replace />;
  const cls = ({ isActive }: { isActive: boolean }) => `border-b-2 pb-1 ${isActive ? "border-sage" : "border-transparent text-graphite/70 hover:text-graphite"}`;
  return (
    <div className="mx-auto max-w-4xl px-5 py-12">
      <h1 className="text-3xl font-semibold">Особистий кабінет</h1>
      <nav className="mt-5 flex gap-6 text-sm"><NavLink to="/account/orders" className={cls}>Мої замовлення</NavLink><NavLink to="/account/profile" className={cls}>Профіль</NavLink></nav>
      <div className="mt-8"><Outlet /></div>
    </div>
  );
}
