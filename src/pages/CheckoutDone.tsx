import { Link, useSearchParams } from "react-router-dom";
export default function CheckoutDone() {
  const n = useSearchParams()[0].get("n");
  return (
    <div className="mx-auto max-w-xl px-5 py-20">
      <h1 className="text-3xl font-semibold">Заказ принят</h1>
      {n && <p className="mt-4 text-lg">Номер заказа: <b>{n}</b></p>}
      <p className="mt-3 text-graphite/75">Мастер свяжется с вами, чтобы согласовать детали. Сохраните номер заказа.</p>
      <Link to="/catalog" className="btn btn-line mt-8">Вернуться в каталог</Link>
    </div>
  );
}
