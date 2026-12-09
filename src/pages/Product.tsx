import { Link, useParams } from "react-router-dom";
import PanelArt from "../components/PanelArt";
import { docUrl, mainImage, price, useProduct } from "../lib/api";
import { useCart } from "../lib/cart";
import { useState } from "react";
import { useSeo } from "../lib/seo";

export default function Product() {
  const { slug = "" } = useParams();
  const { data: p, isLoading } = useProduct(slug);
  const { add } = useCart(); const [added, setAdded] = useState(false);
  useSeo(p ? {
    title: p.name, description: p.short_description ?? p.purpose ?? undefined, image: mainImage(p), noindex: p.is_demo,
    jsonLd: p.is_demo ? null : { "@context": "https://schema.org", "@type": "Product", name: p.name,
      ...(p.short_description && { description: p.short_description }), ...(mainImage(p) && { image: [mainImage(p)] }),
      ...(!p.price_on_request && p.price != null && { offers: { "@type": "Offer", priceCurrency: "UAH", price: p.price } }) },
  } : { title: "Товар", noindex: true });
  if (isLoading) return <p className="p-10 text-sm">Завантаження…</p>;
  if (!p) return <p className="p-10">Товар не знайдено. <Link className="underline" to="/catalog">До каталогу</Link></p>;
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
        {p.purpose && <><h2 className="mt-6 font-medium">Призначення</h2><p className="text-sm text-graphite/75">{p.purpose}</p></>}
        {p.is_demo && <p className="mt-6 rounded-md bg-beige p-3 text-sm">Демонстраційна картка: дані не підтверджено й не є пропозицією до продажу. Замовити її не можна.</p>}
        {(() => { const docs = (p.product_documents ?? []).map((x) => x.documents).filter((d) => d && d.is_public); return docs.length ? (
          <div className="mt-6"><h2 className="font-medium">Документи</h2><ul className="mt-1 space-y-1 text-sm">
            {docs.map((d) => <li key={d!.id}><a className="text-sage underline" href={docUrl(d!.storage_path)} target="_blank" rel="noreferrer">{d!.title}</a></li>)}</ul></div>) : null; })()}
        <div className="mt-8 flex flex-wrap gap-3">
          {!p.is_demo && <button className="btn btn-dark" onClick={() => { add(p); setAdded(true); }}>До кошика</button>}
          <Link to={`/custom-order?product=${p.slug}`} className="btn btn-line">Замовити консультацію</Link>
        </div>
        {added && <p className="mt-4 text-sm">Додано. <Link className="underline" to="/cart">Перейти до кошика</Link></p>}
      </div>
    </div>
  );
}
