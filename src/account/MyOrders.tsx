import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "../lib/supabase";
import { ORDER_STATUS } from "../admin/Orders";

export default function MyOrders() {
  const { data, isLoading, error } = useQuery({ queryKey: ["my-orders"], queryFn: async () => {
    const { data, error } = await supabase.from("orders").select("id,number,status,total,created_at").order("created_at", { ascending: false });
    if (error) throw error; return data;
  } });
  if (isLoading) return <p className="text-sm">Завантаження…</p>;
  if (error) return <p className="text-sm text-red-400">Не вдалося завантажити замовлення.</p>;
  if (!data?.length) return <p className="text-graphite/70">Замовлень поки немає. <Link className="text-sage underline" to="/catalog">До каталогу</Link></p>;
  return (
    <ul className="divide-y divide-graphite/10 border-y border-graphite/10">
      {data.map((o) => (
        <li key={o.id}><Link to={`/account/orders/${o.id}`} className="flex flex-wrap items-center justify-between gap-3 py-4 transition hover:bg-beige">
          <div><p className="font-medium">{o.number}</p><p className="text-sm text-graphite/60">{new Date(o.created_at).toLocaleDateString("uk-UA")}</p></div>
          <p className="text-sm">{o.total != null ? `${o.total} ₴` : "Суму буде уточнено"}</p>
          <span className="rounded-full border border-sage/50 px-3 py-1 text-xs text-sage">{ORDER_STATUS[o.status] ?? o.status}</span>
        </Link></li>))}
    </ul>
  );
}
