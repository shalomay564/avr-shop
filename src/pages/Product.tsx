import { Link, useParams } from "react-router-dom";
import PanelArt from "../components/PanelArt";
import { mainImage, price, useProduct } from "../lib/api";
import { useCart } from "../lib/cart";
import { useState } from "react";

export default function Product() {
  const { slug = "" } = useParams();
  const { data: p, isLoading } = useProduct(slug);
  const { add } = useCart(); const [added, setAdded] = useState(false);
  if (isLoading) return <p className="p-10 text-sm">Загрузка…</p>;
  if (!p) return <p className="p-10">Товар не найден. <Link className="underline" to="/catalog">В каталог</Link></p>;
  return (
    <div className="mx-auto grid max-w-6xl gap-10 px-5 py-12 md:grid-cols-2">
      <div className="relative flex items-center justify-center overflow-hidden rounded-xl bg-stone p-10">
        {mainImage(p) ? <img src={mainImage(p)!} alt={p.name} className="max-h-[420px] w-full object-contain" /> : <PanelArt className="w-3/4" />}
        {p.is_demo && <span className="absolute left-3 top-3 rounded bg-sage px-2 py-1 text-xs font-medium text-milk">Демо</span>}
      </div>
      <div>
        <p className="text-sm text-sage">{p.categories?.name}</p>
        <h1 className="mt-2 text-3xl font-semibold">{p.name}</h1>
        <p className="mt-4 text-xl">{price(p)}</p>
        {p.short_description && <p className="mt-5 text-graphite/75">{p.short_description}</p>}
        {p.purpose && <><h2 className="mt-6 font-medium">Назначение</h2><p className="text-sm text-graphite/75">{p.purpose}</p></>}
        {p.is_demo && <p className="mt-6 rounded-md bg-beige p-3 text-sm">Демонстрационная карточка: данные не подтверждены и не являются предложением к продаже. Заказать её нельзя.</p>}
        <div className="mt-8 flex flex-wrap gap-3">
          {!p.is_demo && <button className="btn btn-dark" onClick={() => { add(p); setAdded(true); }}>В корзину</button>}
          <Link to={`/custom-order?product=${p.slug}`} className="btn btn-line">Запросить консультацию</Link>
        </div>
        {added && <p className="mt-4 text-sm">Добавлено. <Link className="underline" to="/cart">Перейти в корзину</Link></p>}
      </div>
    </div>
  );
}
