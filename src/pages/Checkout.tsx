import { FormEvent, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useCart } from "../lib/cart";
import { functionsUrl } from "../lib/supabase";

const ERR: Record<string, string> = {
  rate_limited: "Слишком много попыток. Подождите несколько минут.",
  demo_product: "В корзине есть демонстрационный товар, его заказать нельзя. Удалите его и повторите.",
  product_unavailable: "Один из товаров больше недоступен. Обновите корзину.",
  validation: "Проверьте правильность телефона и других полей.",
};

export default function Checkout() {
  const { items, clear } = useCart(); const nav = useNavigate();
  const [method, setMethod] = useState("pickup");
  const [busy, setBusy] = useState(false); const [err, setErr] = useState("");
  if (!items.length) return <div className="mx-auto max-w-xl px-5 py-20">Корзина пуста. <Link className="underline" to="/catalog">В каталог</Link></div>;

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault(); setBusy(true); setErr("");
    const f = new FormData(e.currentTarget);
    try {
      const r = await fetch(`${functionsUrl}/create-order`, {
        method: "POST",
        headers: { "Content-Type": "application/json", apikey: import.meta.env.VITE_SUPABASE_ANON_KEY },
        body: JSON.stringify({
          contact: { name: f.get("name"), phone: f.get("phone"), email: f.get("email") || undefined },
          delivery: { method, address: f.get("address") || undefined },
          comment: f.get("comment") || undefined, website: f.get("website") || undefined,
          items: items.map((i) => ({ product_id: i.id, qty: i.qty })),
        }),
      });
      const j = await r.json().catch(() => ({}));
      if (r.ok && j.order?.number) { clear(); nav(`/checkout/done?n=${encodeURIComponent(j.order.number)}`); return; }
      setErr(ERR[j.error] ?? "Не удалось оформить заказ. Попробуйте ещё раз.");
    } catch { setErr("Нет связи с сервером. Попробуйте ещё раз."); }
    setBusy(false);
  }

  return (
    <form onSubmit={submit} className="mx-auto max-w-xl space-y-4 px-5 py-12">
      <h1 className="text-3xl font-semibold">Оформление заказа</h1>
      <input className="field" name="name" placeholder="Имя" required minLength={2} autoComplete="name" />
      <input className="field" name="phone" placeholder="Телефон" required autoComplete="tel" pattern="\+?[0-9\s()\-]{7,20}" />
      <input className="field" name="email" type="email" placeholder="Email (необязательно)" autoComplete="email" />
      <select className="field" value={method} onChange={(e) => setMethod(e.target.value)} aria-label="Способ доставки">
        <option value="pickup">Самовывоз</option><option value="courier">Курьер</option><option value="carrier">Транспортная компания</option>
      </select>
      {method !== "pickup" && <input className="field" name="address" placeholder="Адрес доставки" required maxLength={300} />}
      <textarea className="field" name="comment" rows={3} placeholder="Комментарий к заказу" maxLength={1000} />
      <input name="website" className="hidden" tabIndex={-1} autoComplete="off" />
      {err && <p role="alert" className="text-sm text-red-700">{err}</p>}
      <button className="btn btn-dark" disabled={busy}>{busy ? "Отправка…" : "Отправить заказ"}</button>
      <p className="text-xs text-graphite/60">Оплата онлайн не требуется. Мастер свяжется с вами для согласования заказа.</p>
    </form>
  );
}
