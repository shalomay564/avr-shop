import { useEffect, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase, functionsUrl } from "../lib/supabase";
import { useAuth } from "../lib/auth";

type Item = { name: string; description: string; qty: string; unit: string; price: string };
const EMPTY_ITEM: Item = { name: "", description: "", qty: "1", unit: "шт.", price: "" };
const ERR: Record<string, string> = {
  font_unavailable: "Не удалось загрузить шрифт для PDF. Проверьте доступ функции к интернету или задайте секреты FONT_REGULAR_URL и FONT_BOLD_URL.",
  no_items: "Добавьте хотя бы одну позицию.", forbidden: "Нет прав.", unauthorized: "Войдите заново.",
};
const num = (s: string) => Number(String(s).replace(",", ".")) || 0;
const money = (n: number) => n.toLocaleString("ru-RU", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

export default function Quotes() {
  const { session } = useAuth(); const qc = useQueryClient();
  const [editing, setEditing] = useState<string | "new" | null>(null);
  const { data: list } = useQuery({ queryKey: ["admin-quotes"], queryFn: async () =>
    (await supabase.from("quotes").select("id,number,total,valid_until,pdf_path,created_at,client_snapshot").order("created_at", { ascending: false }).limit(100)).data ?? [] });
  const { data: clients } = useQuery({ queryKey: ["quote-clients"], queryFn: async () =>
    (await supabase.from("clients").select("id,name,phone,email,company").is("archived_at", null).order("name").limit(300)).data ?? [] });

  const [clientId, setClientId] = useState(""); const [cl, setCl] = useState({ name: "", phone: "", email: "", company: "" });
  const [items, setItems] = useState<Item[]>([{ ...EMPTY_ITEM }]); const [terms, setTerms] = useState(""); const [valid, setValid] = useState("");
  const [msg, setMsg] = useState(""); const [busy, setBusy] = useState(false); const [pdfUrl, setPdfUrl] = useState("");

  useEffect(() => {
    setMsg(""); setPdfUrl("");
    if (!editing) return;
    if (editing === "new") { setClientId(""); setCl({ name: "", phone: "", email: "", company: "" }); setItems([{ ...EMPTY_ITEM }]); setTerms(""); setValid(""); return; }
    (async () => {
      const { data: q } = await supabase.from("quotes").select("*").eq("id", editing).maybeSingle();
      const { data: it } = await supabase.from("quote_items").select("*").eq("quote_id", editing).order("sort");
      if (!q) return;
      setClientId(q.client_id ?? ""); const s = q.client_snapshot ?? {};
      setCl({ name: s.name ?? "", phone: s.phone ?? "", email: s.email ?? "", company: s.company ?? "" });
      setTerms(q.terms ?? ""); setValid(q.valid_until ?? "");
      setItems((it ?? []).length ? it!.map((r: any) => ({ name: r.name, description: r.description ?? "", qty: String(r.qty), unit: r.unit ?? "шт.", price: String(r.price) })) : [{ ...EMPTY_ITEM }]);
    })();
  }, [editing]);

  const total = items.reduce((s, i) => s + num(i.qty) * num(i.price), 0);
  const setItem = (n: number, k: keyof Item, v: string) => setItems((c) => c.map((x, i) => (i === n ? { ...x, [k]: v } : x)));
  function pickClient(id: string) {
    setClientId(id); const c = clients?.find((x: any) => x.id === id);
    if (c) setCl({ name: c.name ?? "", phone: c.phone ?? "", email: c.email ?? "", company: c.company ?? "" });
  }

  // Возвращает id сохранённого КП
  async function save(): Promise<string | null> {
    const clean = items.filter((i) => i.name.trim());
    if (!clean.length) { setMsg("Добавьте хотя бы одну позицию."); return null; }
    if (clean.some((i) => num(i.qty) <= 0 || num(i.price) < 0)) { setMsg("Проверьте количество и цены."); return null; }
    const row = { client_id: clientId || null, client_snapshot: cl, terms: terms.trim() || null, valid_until: valid || null, total };
    let id = editing as string;
    if (editing === "new") {
      const { data, error } = await supabase.from("quotes").insert({ ...row, created_by: session!.user.id }).select("id").single();
      if (error) { setMsg("Не удалось сохранить: " + error.message); return null; } id = data.id;
    } else {
      const { error } = await supabase.from("quotes").update(row).eq("id", id);
      if (error) { setMsg("Не удалось сохранить: " + error.message); return null; }
      await supabase.from("quote_items").delete().eq("quote_id", id);
    }
    const { error } = await supabase.from("quote_items").insert(clean.map((i, n) => ({ quote_id: id, name: i.name.trim(), description: i.description.trim() || null, qty: num(i.qty), unit: i.unit.trim() || null, price: num(i.price), sort: n })));
    if (error) { setMsg("Позиции не сохранились: " + error.message); return null; }
    qc.invalidateQueries({ queryKey: ["admin-quotes"] }); setEditing(id); return id;
  }

  async function makePdf() {
    setBusy(true); setMsg(""); setPdfUrl("");
    const id = await save();
    if (id) {
      try {
        const { data: s } = await supabase.auth.getSession();
        const r = await fetch(`${functionsUrl}/generate-quote-pdf`, { method: "POST",
          headers: { "Content-Type": "application/json", apikey: import.meta.env.VITE_SUPABASE_ANON_KEY, Authorization: `Bearer ${s.session?.access_token}` },
          body: JSON.stringify({ quote_id: id }) });
        const j = await r.json().catch(() => ({}));
        if (r.ok && j.url) { setPdfUrl(j.url); setMsg("PDF готов."); qc.invalidateQueries({ queryKey: ["admin-quotes"] }); }
        else setMsg(ERR[j.error] ?? "Не удалось создать PDF.");
      } catch { setMsg("Нет связи с сервером."); }
    }
    setBusy(false);
  }

  if (editing) return (
    <div className="max-w-3xl space-y-4 text-sm">
      <button className="text-sage" onClick={() => setEditing(null)}>← К списку</button>
      <h1 className="text-2xl font-semibold">{editing === "new" ? "Новое предложение" : "Коммерческое предложение"}</h1>
      <p className="text-graphite/60">Все поля можно менять до создания PDF. Реквизиты вашей мастерской берутся из «Настроек».</p>
      <select className="field" value={clientId} onChange={(e) => pickClient(e.target.value)} aria-label="Клиент из базы">
        <option value="">Клиент не выбран (впишите данные ниже)</option>{clients?.map((c: any) => <option key={c.id} value={c.id}>{c.name} {c.phone ?? ""}</option>)}</select>
      <div className="grid gap-3 sm:grid-cols-2">
        {([["name", "Имя клиента"], ["company", "Организация"], ["phone", "Телефон"], ["email", "Email"]] as const).map(([k, p]) => <input key={k} className="field" placeholder={p} value={cl[k]} onChange={(e) => setCl({ ...cl, [k]: e.target.value })} />)}</div>
      <div className="space-y-3">
        {items.map((it, n) => (
          <div key={n} className="rounded-lg border border-graphite/10 bg-beige p-3">
            <input className="field" placeholder="Наименование (изделие или работа)" value={it.name} onChange={(e) => setItem(n, "name", e.target.value)} />
            <input className="field mt-2" placeholder="Описание (необязательно)" value={it.description} onChange={(e) => setItem(n, "description", e.target.value)} />
            <div className="mt-2 flex flex-wrap items-center gap-2">
              <input className="field !w-24" placeholder="Кол-во" value={it.qty} onChange={(e) => setItem(n, "qty", e.target.value)} />
              <input className="field !w-24" placeholder="Ед." value={it.unit} onChange={(e) => setItem(n, "unit", e.target.value)} />
              <input className="field !w-32" placeholder="Цена" value={it.price} onChange={(e) => setItem(n, "price", e.target.value)} />
              <span className="ml-auto">{money(num(it.qty) * num(it.price))}</span>
              {items.length > 1 && <button type="button" className="underline" onClick={() => setItems((c) => c.filter((_, i) => i !== n))}>Удалить</button>}
            </div></div>))}
        <button type="button" className="btn btn-line !py-2" onClick={() => setItems((c) => [...c, { ...EMPTY_ITEM }])}>Добавить позицию</button>
      </div>
      <p className="text-lg font-semibold">Итого: {money(total)}</p>
      <textarea className="field" rows={4} placeholder="Условия изготовления (сроки, предоплата, гарантия: пишете вы)" value={terms} onChange={(e) => setTerms(e.target.value)} />
      <label className="flex items-center gap-3">Действительно до <input type="date" className="field !w-auto" value={valid} onChange={(e) => setValid(e.target.value)} /></label>
      {msg && <p role="status" className={pdfUrl ? "" : "text-red-400"}>{msg}</p>}
      {pdfUrl && <a className="btn btn-dark" href={pdfUrl} target="_blank" rel="noreferrer">Открыть PDF</a>}
      <div className="flex gap-3"><button className="btn btn-line" disabled={busy} onClick={async () => { setBusy(true); const id = await save(); if (id) setMsg("Сохранено."); setBusy(false); }}>Сохранить</button>
        <button className="btn btn-dark" disabled={busy} onClick={makePdf}>{busy ? "Подождите…" : "Сохранить и создать PDF"}</button></div>
    </div>
  );

  return (
    <div className="text-sm">
      <div className="flex items-center justify-between"><h1 className="text-2xl font-semibold">Коммерческие предложения</h1><button className="btn btn-dark !py-2" onClick={() => setEditing("new")}>Новое КП</button></div>
      {!list?.length && <p className="mt-4 text-graphite/70">Предложений пока нет.</p>}
      <ul className="mt-6 divide-y divide-graphite/10 border-y border-graphite/10">
        {list?.map((q: any) => <li key={q.id}><button className="flex w-full flex-wrap justify-between gap-2 py-3 text-left transition hover:bg-beige" onClick={() => setEditing(q.id)}>
          <span className="font-medium">{q.number} · {q.client_snapshot?.name || "без клиента"}</span>
          <span className="text-graphite/70">{q.total != null ? money(Number(q.total)) : ""} · {new Date(q.created_at).toLocaleDateString("ru-RU")}{q.pdf_path ? " · PDF создан" : ""}</span></button></li>)}
      </ul>
    </div>
  );
}
