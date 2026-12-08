import { Link, useParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "../lib/supabase";
import { ORDER_STATUS } from "../admin/Orders";

export default function MyOrder() {
  const { id = "" } = useParams();
  const { data: o, isLoading } = useQuery({ queryKey: ["my-order", id], queryFn: async () => {
    const { data, error } = await supabase.from("orders")
      .select("id,number,status,total,currency,created_at,delivery_method,delivery_address,comment,order_items(name_snapshot,qty,price_snapshot),order_status_history(to_status,created_at)")
      .eq("id", id).maybeSingle();
    if (error) throw error; return data as any;
  } });
  if (isLoading) return <p className="text-sm">Загрузка…</p>;
  if (!o) return <p>Заказ не найден. <Link className="underline" to="/account/orders">К списку</Link></p>;
  const hist = [...(o.order_status_history ?? [])].sort((a: any, b: any) => +new Date(a.created_at) - +new Date(b.created_at));
  return (
    <div className="space-y-6 text-sm">
      <Link to="/account/orders" className="text-sage">← Все заказы</Link>
      <div><h2 className="text-2xl font-semibold">Заказ {o.number}</h2>
        <p className="mt-1 text-graphite/70">{new Date(o.created_at).toLocaleString("ru-RU")} · <span className="text-sage">{ORDER_STATUS[o.status] ?? o.status}</span></p></div>
      <ul className="divide-y divide-graphite/10 border-y border-graphite/10">
        {o.order_items?.map((i: any, n: number) => <li key={n} className="flex justify-between gap-3 py-3"><span>{i.name_snapshot} × {i.qty}</span><span>{i.price_snapshot != null ? `${i.price_snapshot * i.qty} ₴` : "цена по запросу"}</span></li>)}
      </ul>
      <p>Итого: {o.total != null ? `${o.total} ₴` : "уточняется менеджером"}</p>
      <p className="text-graphite/70">Доставка: {o.delivery_method}{o.delivery_address ? `, ${o.delivery_address}` : ""}</p>
      {o.comment && <p className="text-graphite/70">Ваш комментарий: {o.comment}</p>}
      <div><h3 className="font-medium">История статусов</h3>
        <ol className="mt-2 space-y-1 border-l border-graphite/20 pl-4">
          {hist.map((h: any, n: number) => <li key={n}><span className="text-sage">{ORDER_STATUS[h.to_status] ?? h.to_status}</span> <span className="text-graphite/60">· {new Date(h.created_at).toLocaleString("ru-RU")}</span></li>)}
        </ol></div>
    </div>
  );
}
