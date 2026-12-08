import { useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import ProductCard from "../components/ProductCard";
import { useCategories, useProducts } from "../lib/api";

export default function Catalog() {
  const [sp, setSp] = useSearchParams();
  const q = sp.get("q") ?? "", cat = sp.get("cat") ?? "";
  const [sort, setSort] = useState("default"); const [realOnly, setRealOnly] = useState(false);
  const { data, isLoading, error } = useProducts({ q });
  const { data: cats } = useCategories();
  const top = (cats ?? []).filter((c) => !c.parent_id);
  const set = (k: string, v: string) => { const n = new URLSearchParams(sp); v ? n.set(k, v) : n.delete(k); setSp(n, { replace: true }); };

  const list = useMemo(() => {
    let l = (data ?? []).filter((p) => !cat || p.categories?.slug === cat || (cat === "avr" && p.categories?.slug.startsWith("avr")));
    if (realOnly) l = l.filter((p) => !p.is_demo);
    const pr = (p: any) => (p.price_on_request || p.price == null ? Infinity : p.price);
    if (sort === "asc") l = [...l].sort((a, b) => pr(a) - pr(b));
    if (sort === "desc") l = [...l].sort((a, b) => (pr(b) === Infinity ? -1 : pr(b)) - (pr(a) === Infinity ? -1 : pr(a)));
    if (sort === "name") l = [...l].sort((a, b) => a.name.localeCompare(b.name, "ru"));
    return l;
  }, [data, cat, sort, realOnly]);

  const chip = (active: boolean) => `rounded-full border px-4 py-1.5 text-sm transition ${active ? "border-sage bg-sage text-milk" : "border-graphite/20 hover:border-sage hover:text-sage"}`;
  return (
    <div className="mx-auto max-w-6xl px-5 py-12">
      <h1 className="text-3xl font-semibold">Каталог</h1>
      <div className="mt-6 flex flex-wrap gap-2">
        <button className={chip(!cat)} onClick={() => set("cat", "")}>Все</button>
        {top.map((c) => <button key={c.id} className={chip(cat === c.slug)} onClick={() => set("cat", c.slug)}>{c.name}</button>)}
      </div>
      <div className="mt-4 flex flex-wrap items-center gap-3">
        <input className="field max-w-xs" placeholder="Поиск по названию" aria-label="Поиск" value={q} onChange={(e) => set("q", e.target.value)} />
        <select className="field !w-auto" value={sort} onChange={(e) => setSort(e.target.value)} aria-label="Сортировка">
          <option value="default">По умолчанию</option><option value="asc">Цена: по возрастанию</option>
          <option value="desc">Цена: по убыванию</option><option value="name">По названию</option>
        </select>
        <label className="flex cursor-pointer items-center gap-2 text-sm"><input type="checkbox" checked={realOnly} onChange={(e) => setRealOnly(e.target.checked)} className="accent-[#F5A524]" /> Скрыть демо</label>
        <span className="ml-auto text-sm text-graphite/60">Найдено: {list.length}</span>
      </div>
      {error && <p className="mt-8 text-sm text-red-400">Не удалось загрузить каталог.</p>}
      {isLoading && <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{[0, 1, 2].map((i) => <div key={i} className="skeleton h-72" />)}</div>}
      {!isLoading && !list.length && <p className="mt-8 text-sm text-graphite/70">Ничего не найдено. Измените фильтры или <a className="text-sage underline" href="/custom-order">опишите задачу</a>: мастер изготовит щит под заказ.</p>}
      <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{list.map((p) => <ProductCard key={p.id} p={p} />)}</div>
    </div>
  );
}
