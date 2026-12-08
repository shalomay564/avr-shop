import { Link } from "react-router-dom";
import PanelArt from "./PanelArt";
import { mainImage, price, type Product } from "../lib/api";

export default function ProductCard({ p }: { p: Product }) {
  return (
    <Link to={`/product/${p.slug}`} className="group block rounded-lg border border-graphite/10 bg-beige p-4 transition duration-300 hover:-translate-y-1 hover:border-sage hover:shadow-[0_10px_40px_-15px_rgba(245,165,36,.45)]">
      <div className="relative flex aspect-[4/3] items-center justify-center overflow-hidden rounded-md bg-stone">
        {mainImage(p) ? <img src={mainImage(p)!} alt={p.name} loading="lazy" className="h-full w-full object-cover transition duration-500 group-hover:scale-105" /> : <PanelArt className="h-3/4" />}
        {p.is_demo && <span className="absolute left-2 top-2 rounded bg-sage px-2 py-0.5 text-xs font-medium text-milk">Демо</span>}
      </div>
      <h3 className="mt-4 font-medium">{p.name}</h3>
      <p className="mt-1 line-clamp-2 text-sm text-graphite/70">{p.short_description}</p>
      <p className="mt-3 text-sm font-medium text-sage">{price(p)}</p>
    </Link>
  );
}
