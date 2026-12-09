import { FormEvent, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "../lib/supabase";
import { errText } from "../lib/errors";

const FIELDS: [string, string][] = [
  ["company_name", "Назва майстерні"], ["company_description", "Опис"], ["company_phone", "Телефон"],
  ["company_email", "Email"], ["company_address", "Адреса"], ["company_hours", "Графік роботи"], ["company_telegram", "Telegram (посилання або @ім’я)"],
  ["company_legal", "Юридична інформація (для КП)"], ["company_requisites", "Реквізити (для КП)"],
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
      if (error) return setMsg("Не вдалося зберегти: " + errText(error));
    }
    qc.invalidateQueries({ queryKey: ["settings"] }); qc.invalidateQueries({ queryKey: ["admin-settings"] });
    setMsg("Збережено.");
  }
  if (!data) return <p className="text-sm">Завантаження…</p>;
  return (
    <form onSubmit={save} className="max-w-xl space-y-3 text-sm">
      <h1 className="text-2xl font-semibold">Налаштування компанії</h1>
      <p className="text-graphite/70">Порожні поля на сайті не показуються.</p>
      {FIELDS.map(([k, label]) => (
        <label key={k} className="block"><span className="text-graphite/70">{label}</span>
          {k === "company_description" || k === "company_requisites" || k === "company_legal"
            ? <textarea className="field mt-1" name={k} rows={3} defaultValue={data[k] ?? ""} />
            : <input className="field mt-1" name={k} defaultValue={data[k] ?? ""} />}
        </label>))}
      {msg && <p role="status">{msg}</p>}
      <button className="btn btn-dark">Зберегти</button>
    </form>
  );
}
