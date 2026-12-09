import { useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "../lib/supabase";
import { errText } from "../lib/errors";

export const ORDER_STATUS: Record<string, string> = {
  new: "Новий", negotiation: "Погодження", awaiting_confirmation: "Очікує підтвердження",
  queued: "У черзі", in_progress: "В роботі", ready: "Готовий", shipped: "Відвантажено",
  completed: "Виконано", cancelled: "Скасовано",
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
    if (error) alert("Не вдалося змінити статус: " + errText(error));
    qc.invalidateQueries({ queryKey: ["admin-orders"] });
  }

  return (
    <div>
      <h1 className="text-2xl font-semibold">Замовлення</h1>
      {isLoading && <p className="mt-4 text-sm">Завантаження…</p>}
      {error && <p className="mt-4 text-sm text-red-400">Помилка завантаження (немає прав або немає зв’язку).</p>}
      {data?.length === 0 && <p className="mt-4 text-sm text-graphite/70">Замовлень поки немає.</p>}
      <div className="mt-6 space-y-4">
        {data?.map((o) => (
          <div key={o.id} className="rounded-lg border border-graphite/10 bg-beige p-4 text-sm">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p><b>{o.number}</b> · {new Date(o.created_at).toLocaleString("uk-UA")}</p>
              <select className="field !w-auto" value={o.status} onChange={(e) => setStatus(o.id, e.target.value)}>
                {Object.entries(ORDER_STATUS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
              </select>
            </div>
            <p className="mt-2">{o.clients?.name} · {o.clients?.phone}{o.clients?.email ? ` · ${o.clients.email}` : ""}</p>
            <ul className="mt-2 list-disc pl-5">{o.order_items?.map((i: any, n: number) => <li key={n}>{i.name_snapshot} × {i.qty} {i.price_snapshot != null ? `· ${i.price_snapshot}` : "· ціна за запитом"}</li>)}</ul>
            <p className="mt-2 text-graphite/70">Сума: {o.total ?? "уточнюється"} · Доставка: {o.delivery_method}{o.delivery_address ? `, ${o.delivery_address}` : ""}</p>
            {o.comment && <p className="mt-1 text-graphite/70">Коментар: {o.comment}</p>}
          </div>))}
      </div>
    </div>
  );
}
