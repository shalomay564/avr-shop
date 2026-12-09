import { FormEvent, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "../lib/supabase";
import { useAuth } from "../lib/auth";

export default function Tasks() {
  const { session } = useAuth(); const qc = useQueryClient(); const [all, setAll] = useState(false);
  const { data, isLoading } = useQuery({ queryKey: ["admin-tasks"], queryFn: async () => {
    const { data, error } = await supabase.from("tasks").select("id,title,due_at,done_at,related_type,related_id").order("due_at", { ascending: true, nullsFirst: false }).limit(300);
    if (error) throw error; return data;
  } });
  const now = Date.now();
  const list = (data ?? []).filter((t) => all || !t.done_at);
  const refresh = () => qc.invalidateQueries({ queryKey: ["admin-tasks"] });

  async function add(e: FormEvent<HTMLFormElement>) {
    e.preventDefault(); const form = e.currentTarget; const f = new FormData(form); const title = String(f.get("title") ?? "").trim(); if (!title) return;
    const due = String(f.get("due") ?? "");
    await supabase.from("tasks").insert({ title, assigned_to: session!.user.id, due_at: due ? new Date(due + "T09:00:00").toISOString() : null });
    form.reset(); refresh();
  }
  async function toggle(t: any) { await supabase.from("tasks").update({ done_at: t.done_at ? null : new Date().toISOString() }).eq("id", t.id); refresh(); }

  return (
    <div className="text-sm">
      <h1 className="text-2xl font-semibold">Завдання</h1>
      <form onSubmit={add} className="mt-4 flex flex-wrap gap-2"><input className="field max-w-sm" name="title" placeholder="Нове завдання" /><input className="field !w-auto" type="date" name="due" aria-label="Термін" /><button className="btn btn-dark !py-2">Додати</button></form>
      <label className="mt-4 flex items-center gap-2"><input type="checkbox" checked={all} onChange={(e) => setAll(e.target.checked)} className="accent-[#F5A524]" /> Показувати виконані</label>
      {isLoading && <p className="mt-4">Завантаження…</p>}
      {!isLoading && !list.length && <p className="mt-4 text-graphite/70">Відкритих завдань немає.</p>}
      <ul className="mt-4 divide-y divide-graphite/10 border-y border-graphite/10">
        {list.map((t) => {
          const overdue = !t.done_at && t.due_at && new Date(t.due_at).getTime() < now;
          return <li key={t.id} className="flex items-center gap-3 py-3">
            <input type="checkbox" checked={!!t.done_at} onChange={() => toggle(t)} className="accent-[#F5A524]" aria-label="Виконано" />
            <span className={t.done_at ? "line-through text-graphite/50" : ""}>{t.title}</span>
            {t.due_at && <span className={`ml-auto ${overdue ? "font-medium text-red-400" : "text-graphite/60"}`}>{overdue ? "Прострочено · " : ""}{new Date(t.due_at).toLocaleDateString("uk-UA")}</span>}
          </li>;
        })}
      </ul>
    </div>
  );
}
