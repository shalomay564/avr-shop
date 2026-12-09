import { Link } from "react-router-dom";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "../lib/supabase";
import { errText } from "../lib/errors";

const SRC: Record<string, string> = { order: "Замовлення", custom: "Виготовлення", configurator: "Конфігуратор", consultation: "Консультація" };

export default function Leads() {
  const qc = useQueryClient();
  const { data: stages } = useQuery({ queryKey: ["lead-stages"], queryFn: async () => (await supabase.from("pipeline_stages").select("id,name,sort").eq("entity", "lead").order("sort")).data ?? [] });
  const { data, isLoading, error } = useQuery({ queryKey: ["admin-leads"], queryFn: async () => {
    const { data, error } = await supabase.from("leads").select("id,title,source,stage_id,created_at,clients(id,name,phone)").is("archived_at", null).order("created_at", { ascending: false }).limit(200);
    if (error) throw error; return data as any[];
  } });
  async function setStage(id: string, stage_id: string) {
    const { error } = await supabase.from("leads").update({ stage_id }).eq("id", id);
    if (error) alert("Не вдалося змінити етап: " + errText(error));
    qc.invalidateQueries({ queryKey: ["admin-leads"] });
  }
  return (
    <div className="text-sm">
      <h1 className="text-2xl font-semibold">Ліди</h1>
      <p className="mt-1 text-graphite/70">Кожна заявка й кожне замовлення створюють лід. Рухайте його за етапами обробки.</p>
      {isLoading && <p className="mt-4">Завантаження…</p>}
      {error && <p className="mt-4 text-red-400">Не вдалося завантажити ліди.</p>}
      <div className="mt-6 space-y-3">
        {data?.map((l) => (
          <div key={l.id} className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-graphite/10 bg-beige p-4">
            <div><p className="font-medium">{l.title ?? SRC[l.source]} <span className="text-graphite/60">· {SRC[l.source]}</span></p>
              <p className="text-graphite/70">{l.clients ? <Link className="hover:text-sage" to={`/admin/clients/${l.clients.id}`}>{l.clients.name}</Link> : "—"} · {l.clients?.phone} · {new Date(l.created_at).toLocaleDateString("uk-UA")}</p></div>
            <select className="field !w-auto" value={l.stage_id ?? ""} onChange={(e) => setStage(l.id, e.target.value)} aria-label="Етап">
              {stages?.map((s: any) => <option key={s.id} value={s.id}>{s.name}</option>)}</select>
          </div>))}
        {data?.length === 0 && <p className="text-graphite/70">Лідів поки немає.</p>}
      </div>
    </div>
  );
}
