import { FormEvent, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "../lib/supabase";
import Photos from "./Photos";
import ProductDocs from "./ProductDocs";
import { errText } from "../lib/errors";

const slugify = (s: string) => s.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

export default function Products() {
  const qc = useQueryClient();
  const [editing, setEditing] = useState<any | null>(null);
  const [err, setErr] = useState("");
  const { data: cats } = useQuery({ queryKey: ["admin-cats"], queryFn: async () => (await supabase.from("categories").select("id,name").order("sort")).data ?? [] });
  const { data, isLoading } = useQuery({ queryKey: ["admin-products"], queryFn: async () => {
    const { data, error } = await supabase.from("products").select("*").order("created_at", { ascending: false });
    if (error) throw error; return data as any[];
  } });

  async function save(e: FormEvent<HTMLFormElement>) {
    e.preventDefault(); setErr("");
    const f = new FormData(e.currentTarget);
    const onRequest = f.get("price_on_request") === "on";
    const row = {
      name: String(f.get("name")), slug: slugify(String(f.get("slug") || f.get("name"))),
      category_id: String(f.get("category_id")),
      short_description: String(f.get("short_description") || "") || null, purpose: String(f.get("purpose") || "") || null,
      price: onRequest ? null : Number(f.get("price")), price_on_request: onRequest,
      is_demo: f.get("is_demo") === "on", is_active: f.get("is_active") === "on", is_popular: f.get("is_popular") === "on",
    };
    if (!row.slug) return setErr("Вкажіть адресу (slug) латиницею.");
    if (!onRequest && !(row.price! >= 0)) return setErr("Вкажіть ціну або позначте «Ціна за запитом».");
    const q = editing.id ? supabase.from("products").update(row).eq("id", editing.id) : supabase.from("products").insert(row);
    const { error } = await q;
    if (error) return setErr("Не вдалося зберегти: " + errText(error));
    setEditing(null); qc.invalidateQueries({ queryKey: ["admin-products"] });
  }

  async function archive(p: any) {
    if (!confirm(`Приховати «${p.name}» з каталогу?`)) return;
    await supabase.from("products").update({ is_active: false, archived_at: new Date().toISOString() }).eq("id", p.id);
    qc.invalidateQueries({ queryKey: ["admin-products"] });
  }

  if (editing) return (
    <form onSubmit={save} className="max-w-xl space-y-3 text-sm">
      <h1 className="text-2xl font-semibold">{editing.id ? "Редагування товару" : "Новий товар"}</h1>
      <select className="field" name="category_id" defaultValue={editing.category_id ?? ""} required>
        <option value="" disabled>Категорія</option>{cats?.map((c: any) => <option key={c.id} value={c.id}>{c.name}</option>)}
      </select>
      <input className="field" name="name" placeholder="Назва" defaultValue={editing.name} required />
      <input className="field" name="slug" placeholder="Адреса латиницею, наприклад avr-1f" defaultValue={editing.slug} />
      <textarea className="field" name="short_description" rows={2} placeholder="Короткий опис" defaultValue={editing.short_description ?? ""} />
      <textarea className="field" name="purpose" rows={2} placeholder="Призначення" defaultValue={editing.purpose ?? ""} />
      <input className="field" name="price" type="number" min={0} step="0.01" placeholder="Ціна" defaultValue={editing.price ?? ""} />
      {[["price_on_request", "Ціна за запитом"], ["is_demo", "Демо (замовити не можна)"], ["is_active", "Показувати в каталозі"], ["is_popular", "Популярний (на головній)"]]
        .map(([k, l]) => <label key={k} className="flex items-center gap-2"><input type="checkbox" name={k} defaultChecked={editing[k] ?? (k === "is_active" || k === "is_demo")} /> {l}</label>)}
      {err && <p role="alert" className="text-red-400">{err}</p>}
      {editing.id ? <Photos productId={editing.id} /> : <p className="text-graphite/60">Фото й документи можна додати після першого збереження товару.</p>}
      {editing.id && <ProductDocs productId={editing.id} />}
      <div className="flex gap-3"><button className="btn btn-dark">Зберегти</button><button type="button" className="btn btn-line" onClick={() => setEditing(null)}>Скасувати</button></div>
    </form>
  );

  return (
    <div>
      <div className="flex items-center justify-between"><h1 className="text-2xl font-semibold">Товари</h1>
        <button className="btn btn-dark !py-2" onClick={() => setEditing({})}>Додати товар</button></div>
      {isLoading && <p className="mt-4 text-sm">Завантаження…</p>}
      <ul className="mt-6 divide-y divide-graphite/10 border-y border-graphite/10 text-sm">
        {data?.filter((p) => !p.archived_at).map((p) => (
          <li key={p.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
            <div><b>{p.name}</b> {p.is_demo && <span className="ml-1 rounded bg-sage px-1.5 py-0.5 text-xs text-milk">Демо</span>}
              {!p.is_active && <span className="ml-1 text-xs text-graphite/60">прихований</span>}
              <p className="text-graphite/70">{p.price_on_request ? "Ціна за запитом" : p.price}</p></div>
            <div className="flex gap-4"><button className="underline" onClick={() => setEditing(p)}>Змінити</button><button className="underline" onClick={() => archive(p)}>Приховати</button></div>
          </li>))}
      </ul>
    </div>
  );
}
