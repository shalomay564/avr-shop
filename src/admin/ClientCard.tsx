import { FormEvent, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "../lib/supabase";
import { useAuth } from "../lib/auth";
import { ORDER_STATUS } from "./Orders";
import { errText } from "../lib/errors";

const CH: Record<string, string> = { call: "Дзвінок", telegram: "Telegram", email: "Email", meeting: "Зустріч", other: "Інше" };
const fmt = (s: string) => new Date(s).toLocaleString("uk-UA");

export default function ClientCard() {
  const { id = "" } = useParams(); const { session } = useAuth(); const qc = useQueryClient(); const [msg, setMsg] = useState("");
  const { data: c } = useQuery({ queryKey: ["client", id], queryFn: async () => (await supabase.from("clients").select("*").eq("id", id).maybeSingle()).data });
  const { data: orders } = useQuery({ queryKey: ["client-orders", id], queryFn: async () => (await supabase.from("orders").select("id,number,status,total,created_at").eq("client_id", id).order("created_at", { ascending: false })).data ?? [] });
  const { data: reqs } = useQuery({ queryKey: ["client-reqs", id], queryFn: async () => {
    const [a, b] = await Promise.all([
      supabase.from("custom_requests").select("id,kind,description,status,created_at").eq("client_id", id),
      supabase.from("configurator_submissions").select("id,purpose,status,created_at").eq("client_id", id)]);
    return [...(a.data ?? []).map((r: any) => ({ ...r, label: r.kind === "consultation" ? "Консультація" : "Виготовлення", text: r.description })),
            ...(b.data ?? []).map((r: any) => ({ ...r, label: "Конфігуратор", text: r.purpose }))].sort((x, y) => +new Date(y.created_at) - +new Date(x.created_at));
  } });
  const { data: comments } = useQuery({ queryKey: ["client-comments", id], queryFn: async () => (await supabase.from("comments").select("id,body,created_at").eq("related_type", "client").eq("related_id", id).order("created_at", { ascending: false })).data ?? [] });
  const { data: inter } = useQuery({ queryKey: ["client-inter", id], queryFn: async () => (await supabase.from("interactions").select("id,channel,summary,created_at").eq("client_id", id).order("created_at", { ascending: false })).data ?? [] });
  const { data: tasks } = useQuery({ queryKey: ["client-tasks", id], queryFn: async () => (await supabase.from("tasks").select("id,title,due_at,done_at").eq("related_type", "client").eq("related_id", id).order("created_at", { ascending: false })).data ?? [] });
  const refresh = (k: string) => qc.invalidateQueries({ queryKey: [k, id] });

  async function saveClient(e: FormEvent<HTMLFormElement>) {
    e.preventDefault(); const f = new FormData(e.currentTarget); const v = (k: string) => String(f.get(k) ?? "").trim() || null;
    const { error } = await supabase.from("clients").update({ name: v("name") ?? c!.name, phone: v("phone"), email: v("email"), company: v("company"), notes: v("notes") }).eq("id", id);
    setMsg(error ? "Не вдалося зберегти: " + errText(error) : "Збережено."); refresh("client");
  }
  async function addComment(e: FormEvent<HTMLFormElement>) {
    e.preventDefault(); const form = e.currentTarget; const body = String(new FormData(form).get("body") ?? "").trim(); if (!body) return;
    await supabase.from("comments").insert({ related_type: "client", related_id: id, author_id: session!.user.id, body }); form.reset(); refresh("client-comments");
  }
  async function addInter(e: FormEvent<HTMLFormElement>) {
    e.preventDefault(); const form = e.currentTarget; const f = new FormData(form); const summary = String(f.get("summary") ?? "").trim(); if (!summary) return;
    await supabase.from("interactions").insert({ client_id: id, author_id: session!.user.id, channel: String(f.get("channel")), summary }); form.reset(); refresh("client-inter");
  }
  async function addTask(e: FormEvent<HTMLFormElement>) {
    e.preventDefault(); const form = e.currentTarget; const f = new FormData(form); const title = String(f.get("title") ?? "").trim(); if (!title) return;
    const due = String(f.get("due") ?? "");
    await supabase.from("tasks").insert({ related_type: "client", related_id: id, assigned_to: session!.user.id, title, due_at: due ? new Date(due + "T09:00:00").toISOString() : null });
    form.reset(); refresh("client-tasks");
  }
  async function toggleTask(t: any) { await supabase.from("tasks").update({ done_at: t.done_at ? null : new Date().toISOString() }).eq("id", t.id); refresh("client-tasks"); }

  if (!c) return <p className="text-sm">Завантаження…</p>;
  return (
    <div className="space-y-8 text-sm">
      <Link to="/admin/clients" className="text-sage">← Клієнти</Link>
      <form onSubmit={saveClient} className="grid max-w-xl gap-3">
        <h1 className="text-2xl font-semibold">{c.name}</h1>
        <input className="field" name="name" defaultValue={c.name} placeholder="Ім’я" required />
        <input className="field" name="phone" defaultValue={c.phone ?? ""} placeholder="Телефон" />
        <input className="field" name="email" defaultValue={c.email ?? ""} placeholder="Email" />
        <input className="field" name="company" defaultValue={c.company ?? ""} placeholder="Організація (якщо є)" />
        <textarea className="field" name="notes" rows={3} defaultValue={c.notes ?? ""} placeholder="Нотатки про клієнта" />
        <div className="flex items-center gap-3"><button className="btn btn-dark !py-2">Зберегти</button>{msg && <span role="status">{msg}</span>}</div>
      </form>

      <section><h2 className="text-lg font-semibold">Завдання</h2>
        <form onSubmit={addTask} className="mt-2 flex flex-wrap gap-2"><input className="field max-w-xs" name="title" placeholder="Наприклад: передзвонити" /><input className="field !w-auto" type="date" name="due" aria-label="Термін" /><button className="btn btn-line !py-2">Додати</button></form>
        <ul className="mt-3 space-y-1">{tasks?.map((t: any) => <li key={t.id} className="flex items-center gap-2"><input type="checkbox" checked={!!t.done_at} onChange={() => toggleTask(t)} className="accent-[#F5A524]" /><span className={t.done_at ? "line-through text-graphite/50" : ""}>{t.title}{t.due_at ? ` · до ${new Date(t.due_at).toLocaleDateString("uk-UA")}` : ""}</span></li>)}</ul></section>

      <section><h2 className="text-lg font-semibold">Замовлення</h2>
        {!orders?.length ? <p className="mt-2 text-graphite/60">Замовлень немає.</p> : <ul className="mt-2 space-y-1">{orders.map((o: any) => <li key={o.id}>{o.number} · {ORDER_STATUS[o.status]} · {o.total ?? "сума уточнюється"} · {fmt(o.created_at)}</li>)}</ul>}</section>

      <section><h2 className="text-lg font-semibold">Заявки</h2>
        {!reqs?.length ? <p className="mt-2 text-graphite/60">Заявок немає.</p> : <ul className="mt-2 space-y-1">{reqs.map((r: any) => <li key={r.id}><b>{r.label}</b> · {fmt(r.created_at)}{r.text ? ` · ${String(r.text).slice(0, 90)}` : ""}</li>)}</ul>}</section>

      <section><h2 className="text-lg font-semibold">Історія контактів</h2>
        <form onSubmit={addInter} className="mt-2 flex flex-wrap gap-2"><select className="field !w-auto" name="channel">{Object.entries(CH).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select><input className="field max-w-md" name="summary" placeholder="Що обговорили" /><button className="btn btn-line !py-2">Записати</button></form>
        <ul className="mt-3 space-y-1">{inter?.map((i: any) => <li key={i.id}><span className="text-graphite/60">{fmt(i.created_at)} · {CH[i.channel]}</span> — {i.summary}</li>)}</ul></section>

      <section><h2 className="text-lg font-semibold">Коментарі</h2>
        <form onSubmit={addComment} className="mt-2 flex gap-2"><input className="field max-w-md" name="body" placeholder="Внутрішній коментар (клієнт його не бачить)" /><button className="btn btn-line !py-2">Додати</button></form>
        <ul className="mt-3 space-y-1">{comments?.map((m: any) => <li key={m.id}><span className="text-graphite/60">{fmt(m.created_at)}</span> — {m.body}</li>)}</ul></section>
    </div>
  );
}
