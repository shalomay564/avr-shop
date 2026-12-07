import { useSearchParams } from "react-router-dom";
import ProductCard from "../components/ProductCard";
import { useProducts } from "../lib/api";

export default function Catalog() {
  const [sp, setSp] = useSearchParams();
  const q = sp.get("q") ?? "", cat = sp.get("cat");
  const { data, isLoading, error } = useProducts({ q });
  const list = (data ?? []).filter((p) => !cat || p.categories?.slug === cat || (cat === "avr" && p.categories?.slug.startsWith("avr")));
  return (
    <div className="mx-auto max-w-6xl px-5 py-12">
      <h1 className="text-3xl font-semibold">Каталог</h1>
      <input className="field mt-6 max-w-sm" placeholder="Поиск по названию" value={q}
        onChange={(e) => { const n = new URLSearchParams(sp); e.target.value ? n.set("q", e.target.value) : n.delete("q"); setSp(n, { replace: true }); }} />
      {isLoading && <p className="mt-8 text-sm">Загрузка…</p>}
      {error && <p className="mt-8 text-sm text-red-700">Не удалось загрузить каталог.</p>}
      {!isLoading && !list.length && <p className="mt-8 text-sm text-graphite/70">Ничего не найдено.</p>}
      <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{list.map((p) => <ProductCard key={p.id} p={p} />)}</div>
    </div>
  );
}
