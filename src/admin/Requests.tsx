import { useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "../lib/supabase";

const ST: Record<string, string> = { new: "Новая", in_progress: "В работе", done: "Выполнена", rejected: "Отклонена" };

export default function Requests() {
  const qc = useQueryClient();
  const { data, isLoading, error } = useQuery({ queryKey: ["admin-requests"], queryFn: async () => {
    const [a, b] = await Promise.all([
      supabase.from("custom_requests").select("id,kind,panel_type,description,params,comment,status,created_at,clients(name,phone,email)").order("created_at", { ascending: false }).limit(100),
      supabase.from("configurator_submissions").select("id,purpose,sources_count,sources_type,known_params,control_method,extra_requirements,comment,status,created_at,clients(name,phone,email)").order("created_at", { ascending: false }).limit(100),
    ]);
    if (a.error || b.error) throw a.error ?? b.error;
    return [...(a.data as any[]).map((r) => ({ ...r, table: "custom_requests" })), ...(b.data as any[]).map((r) => ({ ...r, kind: "configurator", table: "configurator_submissions" }))]
      .sort((x, y) => +new Date(y.created_at) - +new Date(x.created_at));
  } });

  async function setStatus(table: string, id: string, status: string) {
    const { error } = await supabase.from(table).update({ status }).eq("id", id);
    if (error) alert("Не удалось изменить статус: " + error.message);
    qc.invalidateQueries({ queryKey: ["admin-requests"] });
  }
  const KIND: Record<string, string> = { custom: "Изготовление", consultation: "Консультация", configurator: "Конфигуратор" };

  return (
    <div>
      <h1 className="text-2xl font-semibold">Заявки</h1>
      {isLoading && <p className="mt-4 text-sm">Загрузка…</p>}
      {error && <p className="mt-4 text-sm text-red-700">Ошибка загрузки.</p>}
      {data?.length === 0 && <p className="mt-4 text-sm text-graphite/70">Заявок пока нет.</p>}
      <div className="mt-6 space-y-4">
        {data?.map((r) => (
          <div key={r.id} className="rounded-lg border border-graphite/10 bg-white/60 p-4 text-sm">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p><b>{KIND[r.kind]}</b> · {new Date(r.created_at).toLocaleString("ru-RU")}</p>
              <select className="field !w-auto" value={r.status} onChange={(e) => setStatus(r.table, r.id, e.target.value)}>
                {Object.entries(ST).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
              </select>
            </div>
            <p className="mt-2">{r.clients?.name} · {r.clients?.phone}{r.clients?.email ? ` · ${r.clients.email}` : ""}</p>
            {[["Тип щита", r.panel_type], ["Описание", r.description], ["Параметры", r.params], ["Назначение", r.purpose],
              ["Источников", r.sources_count], ["Тип источников", r.sources_type], ["Известные параметры", r.known_params],
              ["Управление", r.control_method], ["Доп. требования", r.extra_requirements], ["Комментарий", r.comment]]
              .filter(([, v]) => v).map(([k, v]) => <p key={k as string} className="mt-1"><span className="text-graphite/60">{k}:</span> {String(v)}</p>)}
          </div>))}
      </div>
    </div>
  );
}
