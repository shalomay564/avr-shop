import { FormEvent, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "../lib/supabase";

const FIELDS: [string, string][] = [
  ["company_name", "Название мастерской"], ["company_description", "Описание"], ["company_phone", "Телефон"],
  ["company_email", "Email"], ["company_address", "Адрес"], ["company_hours", "График работы"], ["company_telegram", "Telegram (ссылка или @имя)"],
  ["company_legal", "Юридическая информация (для КП)"], ["company_requisites", "Реквизиты (для КП)"],
];

export default function Settings() {
  const qc = useQueryClient(); const [msg, setMsg] = useState("");
  const { data } = useQuery({ queryKey: ["admin-settings"], queryFn: async () => {
    const { data, error } = await supabase.from("site_settings").select("key,value"); if (error) throw error;
    return Object.fromEntries((data ?? []).map((r) => [r.key, r.value])) as Record<string, any>;
  } });

  async function save(e: FormEvent<HTMLFormElement>) {
    e.preventDefault(); setMsg("");
    const f = new FormData(e.currentTarget);
    for (const [k] of FIELDS) {
      const v = String(f.get(k) ?? "").trim();
      const { error } = await supabase.from("site_settings").update({ value: v || null }).eq("key", k);
      if (error) return setMsg("Не удалось сохранить: " + error.message);
    }
    qc.invalidateQueries({ queryKey: ["settings"] }); qc.invalidateQueries({ queryKey: ["admin-settings"] });
    setMsg("Сохранено.");
  }
  if (!data) return <p className="text-sm">Загрузка…</p>;
  return (
    <form onSubmit={save} className="max-w-xl space-y-3 text-sm">
      <h1 className="text-2xl font-semibold">Настройки компании</h1>
      <p className="text-graphite/70">Пустые поля на сайте не показываются.</p>
      {FIELDS.map(([k, label]) => (
        <label key={k} className="block"><span className="text-graphite/70">{label}</span>
          {k === "company_description" || k === "company_requisites" || k === "company_legal"
            ? <textarea className="field mt-1" name={k} rows={3} defaultValue={data[k] ?? ""} />
            : <input className="field mt-1" name={k} defaultValue={data[k] ?? ""} />}
        </label>))}
      {msg && <p role="status">{msg}</p>}
      <button className="btn btn-dark">Сохранить</button>
    </form>
  );
}
