import { useQuery } from "@tanstack/react-query";
import { supabase } from "./supabase";

export type Product = {
  id: string; name: string; slug: string; short_description: string | null; purpose: string | null;
  price: number | null; price_on_request: boolean; is_demo: boolean; is_popular: boolean;
  categories: { name: string; slug: string } | null;
  product_images?: { storage_path: string; is_main: boolean; sort: number }[];
  product_documents?: { documents: { id: string; title: string; type: string; storage_path: string; is_public: boolean } | null }[];
};
const COLS = "id,name,slug,short_description,purpose,price,price_on_request,is_demo,is_popular,categories(name,slug),product_images(storage_path,is_main,sort)";

export const useProducts = (opts: { popular?: boolean; q?: string } = {}) =>
  useQuery({ queryKey: ["products", opts], queryFn: async () => {
    let q = supabase.from("products").select(COLS).order("sort");
    if (opts.popular) q = q.eq("is_popular", true);
    if (opts.q) q = q.ilike("name", `%${opts.q}%`);
    const { data, error } = await q; if (error) throw error; return data as unknown as Product[];
  } });

export const useProduct = (slug: string) =>
  useQuery({ queryKey: ["product", slug], queryFn: async () => {
    const { data, error } = await supabase.from("products").select(COLS + ",product_documents(documents(id,title,type,storage_path,is_public))").eq("slug", slug).maybeSingle();
    if (error) throw error; return data as unknown as Product | null;
  } });

export const useCategories = () =>
  useQuery({ queryKey: ["categories"], queryFn: async () => {
    const { data, error } = await supabase.from("categories").select("id,name,slug,description,parent_id").order("sort");
    if (error) throw error; return data;
  } });

// Публичные настройки: пустые значения => блок скрывается
export const useSettings = () =>
  useQuery({ queryKey: ["settings"], queryFn: async () => {
    const { data, error } = await supabase.from("site_settings").select("key,value").eq("is_public", true);
    if (error) throw error;
    return Object.fromEntries((data ?? []).map((r) => [r.key, r.value])) as Record<string, any>;
  } });

export const price = (p: Product, cur = "UAH") =>
  p.price_on_request || p.price == null ? "Ціна за запитом"
    : new Intl.NumberFormat("uk-UA", { style: "currency", currency: cur, maximumFractionDigits: 0 }).format(p.price);

export const imgUrl = (path: string) => supabase.storage.from("product-images").getPublicUrl(path).data.publicUrl;
export const mainImage = (p: Product): string | null => {
  const im = [...(p.product_images ?? [])].sort((a, b) => Number(b.is_main) - Number(a.is_main) || a.sort - b.sort)[0];
  return im ? imgUrl(im.storage_path) : null;
};

export const docUrl = (path: string) => supabase.storage.from("documents-public").getPublicUrl(path).data.publicUrl;
