import { Link } from "react-router-dom";
import { useCart } from "../lib/cart";

export const money = (n: number) =>
  new Intl.NumberFormat("ru-RU", { style: "currency", currency: "UAH", maximumFractionDigits: 0 }).format(n);

export default function Cart() {
  const { items, total, setQty, remove } = useCart();
  if (!items.length) return (
    <div className="mx-auto max-w-3xl px-5 py-20"><h1 className="text-3xl font-semibold">Корзина пуста</h1>
      <Link to="/catalog" className="btn btn-dark mt-6">В каталог</Link></div>);
  return (
    <div className="mx-auto max-w-3xl px-5 py-12">
      <h1 className="text-3xl font-semibold">Корзина</h1>
      <ul className="mt-6 divide-y divide-graphite/10 border-y border-graphite/10">
        {items.map((i) => (
          <li key={i.id} className="flex flex-wrap items-center justify-between gap-4 py-4">
            <div><Link to={`/product/${i.slug}`} className="font-medium hover:text-sage">{i.name}</Link>
              <p className="text-sm text-graphite/70">{i.price == null ? "Цена по запросу" : money(i.price)}</p></div>
            <div className="flex items-center gap-3">
              <label className="sr-only" htmlFor={`q${i.id}`}>Количество</label>
              <input id={`q${i.id}`} type="number" min={1} max={100} value={i.qty} className="field !w-20"
                onChange={(e) => setQty(i.id, Number(e.target.value))} />
              <button className="text-sm underline" onClick={() => remove(i.id)}>Удалить</button>
            </div>
          </li>))}
      </ul>
      <p className="mt-6 text-lg">Итого: {total == null ? "уточняется менеджером" : money(total)}</p>
      <p className="mt-1 text-sm text-graphite/70">Оплата на сайте не принимается. Заказ передаётся мастеру для согласования.</p>
      <Link to="/checkout" className="btn btn-dark mt-6">Оформить заказ</Link>
    </div>
  );
}
