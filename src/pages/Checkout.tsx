import { FormEvent, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useCart } from "../lib/cart";
import { functionsUrl } from "../lib/supabase";
import { useSeo } from "../lib/seo";

const ERR: Record<string, string> = {
  rate_limited: "Забагато спроб. Зачекайте кілька хвилин.",
  demo_product: "У кошику є демонстраційний товар, його замовити не можна. Видаліть його й повторіть.",
  product_unavailable: "Один із товарів більше недоступний. Оновіть кошик.",
  validation: "Перевірте правильність телефону й інших полів.",
};

export default function Checkout() {
  useSeo({ title: "Оформлення замовлення", noindex: true });
  const { items, clear } = useCart(); const nav = useNavigate();
  const [method, setMethod] = useState("pickup");
  const [busy, setBusy] = useState(false); const [err, setErr] = useState("");
  if (!items.length) return <div className="mx-auto max-w-xl px-5 py-20">Кошик порожній. <Link className="underline" to="/catalog">До каталогу</Link></div>;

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
      setErr(ERR[j.error] ?? "Не вдалося оформити замовлення. Спробуйте ще раз.");
    } catch { setErr("Немає зв’язку із сервером. Спробуйте ще раз."); }
    setBusy(false);
  }

  return (
    <form onSubmit={submit} className="mx-auto max-w-xl space-y-4 px-5 py-12">
      <h1 className="text-3xl font-semibold">Оформлення замовлення</h1>
      <input className="field" name="name" placeholder="Ім’я" required minLength={2} autoComplete="name" />
      <input className="field" name="phone" placeholder="Телефон" required autoComplete="tel" pattern="\+?[0-9\s()\-]{7,20}" />
      <input className="field" name="email" type="email" placeholder="Email (необов’язково)" autoComplete="email" />
      <select className="field" value={method} onChange={(e) => setMethod(e.target.value)} aria-label="Спосіб доставки">
        <option value="pickup">Самовивіз</option><option value="courier">Кур’єр</option><option value="carrier">Транспортна компанія</option>
      </select>
      {method !== "pickup" && <input className="field" name="address" placeholder="Адреса доставки" required maxLength={300} />}
      <textarea className="field" name="comment" rows={3} placeholder="Коментар до замовлення" maxLength={1000} />
      <input name="website" className="hidden" tabIndex={-1} autoComplete="off" />
      {err && <p role="alert" className="text-sm text-red-400">{err}</p>}
      <button className="btn btn-dark" disabled={busy}>{busy ? "Надсилання…" : "Надіслати замовлення"}</button>
      <p className="text-xs text-graphite/60">Онлайн-оплата не потрібна. Майстер зв’яжеться з вами для погодження замовлення.</p>
    </form>
  );
}
