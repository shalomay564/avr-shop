import { useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "../lib/supabase";

export const ORDER_STATUS: Record<string, string> = {
  new: "Новый", negotiation: "Согласование", awaiting_confirmation: "Ожидает подтверждения",
  queued: "В очереди", in_progress: "В работе", ready: "Готов", shipped: "Отгружен",
  completed: "Выполнен", cancelled: "Отменён",
};

export default function Orders() {
  const qc = useQueryClient();
  const { data, isLoading, error } = useQuery({ queryKey: ["admin-orders"], queryFn: async () => {
    const { data, error } = await supabase.from("orders")
      .select("id,number,status,total,created_at,delivery_method,delivery_address,comment,clients(name,phone,email),order_items(name_snapshot,qty,price_snapshot)")
      .order("created_at", { ascending: false }).limit(100);
    if (error) throw error; return data as any[];
  } });

  async function setStatus(id: string, status: string) {
    const { error } = await supabase.from("orders").update({ status }).eq("id", id);
    if (error) alert("Не удалось изменить статус: " + error.message);
    qc.invalidateQueries({ queryKey: ["admin-orders"] });
  }

  return (
    <div>
      <h1 className="text-2xl font-semibold">Заказы</h1>
      {isLoading && <p className="mt-4 text-sm">Загрузка…</p>}
      {error && <p className="mt-4 text-sm text-red-700">Ошибка загрузки (нет прав или нет связи).</p>}
      {data?.length === 0 && <p className="mt-4 text-sm text-graphite/70">Заказов пока нет.</p>}
      <div className="mt-6 space-y-4">
        {data?.map((o) => (
          <div key={o.id} className="rounded-lg border border-graphite/10 bg-white/60 p-4 text-sm">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p><b>{o.number}</b> · {new Date(o.created_at).toLocaleString("ru-RU")}</p>
              <select className="field !w-auto" value={o.status} onChange={(e) => setStatus(o.id, e.target.value)}>
                {Object.entries(ORDER_STATUS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
              </select>
            </div>
            <p className="mt-2">{o.clients?.name} · {o.clients?.phone}{o.clients?.email ? ` · ${o.clients.email}` : ""}</p>
            <ul className="mt-2 list-disc pl-5">{o.order_items?.map((i: any, n: number) => <li key={n}>{i.name_snapshot} × {i.qty} {i.price_snapshot != null ? `· ${i.price_snapshot}` : "· цена по запросу"}</li>)}</ul>
            <p className="mt-2 text-graphite/70">Сумма: {o.total ?? "уточняется"} · Доставка: {o.delivery_method}{o.delivery_address ? `, ${o.delivery_address}` : ""}</p>
            {o.comment && <p className="mt-1 text-graphite/70">Комментарий: {o.comment}</p>}
          </div>))}
      </div>
    </div>
  );
}
