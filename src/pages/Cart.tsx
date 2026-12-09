import { Link } from "react-router-dom";
import { useCart } from "../lib/cart";
import { useSeo } from "../lib/seo";

export const money = (n: number) =>
  new Intl.NumberFormat("uk-UA", { style: "currency", currency: "UAH", maximumFractionDigits: 0 }).format(n);

export default function Cart() {
  useSeo({ title: "Кошик", noindex: true });
  const { items, total, setQty, remove } = useCart();
  if (!items.length) return (
    <div className="mx-auto max-w-3xl px-5 py-20"><h1 className="text-3xl font-semibold">Кошик порожній</h1>
      <Link to="/catalog" className="btn btn-dark mt-6">До каталогу</Link></div>);
  return (
    <div className="mx-auto max-w-3xl px-5 py-12">
      <h1 className="text-3xl font-semibold">Кошик</h1>
      <ul className="mt-6 divide-y divide-graphite/10 border-y border-graphite/10">
        {items.map((i) => (
          <li key={i.id} className="flex flex-wrap items-center justify-between gap-4 py-4">
            <div><Link to={`/product/${i.slug}`} className="font-medium hover:text-sage">{i.name}</Link>
              <p className="text-sm text-graphite/70">{i.price == null ? "Ціна за запитом" : money(i.price)}</p></div>
            <div className="flex items-center gap-3">
              <label className="sr-only" htmlFor={`q${i.id}`}>Кількість</label>
              <input id={`q${i.id}`} type="number" min={1} max={100} value={i.qty} className="field !w-20"
                onChange={(e) => setQty(i.id, Number(e.target.value))} />
              <button className="text-sm underline" onClick={() => remove(i.id)}>Видалити</button>
            </div>
          </li>))}
      </ul>
      <p className="mt-6 text-lg">Разом: {total == null ? "уточнюється менеджером" : money(total)}</p>
      <p className="mt-1 text-sm text-graphite/70">Оплата на сайті не приймається. Замовлення передається майстру для погодження.</p>
      <Link to="/checkout" className="btn btn-dark mt-6">Оформити замовлення</Link>
    </div>
  );
}
