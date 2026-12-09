import { Link, useSearchParams } from "react-router-dom";
import { useSeo } from "../lib/seo";
export default function CheckoutDone() {
  useSeo({ title: "Замовлення прийнято", noindex: true });
  const n = useSearchParams()[0].get("n");
  return (
    <div className="mx-auto max-w-xl px-5 py-20">
      <h1 className="text-3xl font-semibold">Замовлення прийнято</h1>
      {n && <p className="mt-4 text-lg">Номер замовлення: <b>{n}</b></p>}
      <p className="mt-3 text-graphite/75">Майстер зв’яжеться з вами, щоб погодити деталі. Збережіть номер замовлення.</p>
      <Link to="/catalog" className="btn btn-line mt-8">Повернутися до каталогу</Link>
    </div>
  );
}
