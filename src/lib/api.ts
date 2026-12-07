import { useQuery } from "@tanstack/react-query";
import { supabase } from "./supabase";

export type Product = {
  id: string; name: string; slug: string; short_description: string | null; purpose: string | null;
  price: number | null; price_on_request: boolean; is_demo: boolean; is_popular: boolean;
  categories: { name: string; slug: string } | null;
};
const COLS = "id,name,slug,short_description,purpose,price,price_on_request,is_demo,is_popular,categories(name,slug)";

export const useProducts = (opts: { popular?: boolean; q?: string } = {}) =>
  useQuery({ queryKey: ["products", opts], queryFn: async () => {
    let q = supabase.from("products").select(COLS).order("sort");
    if (opts.popular) q = q.eq("is_popular", true);
    if (opts.q) q = q.ilike("name", `%${opts.q}%`);
    const { data, error } = await q; if (error) throw error; return data as unknown as Product[];
  } });

export const useProduct = (slug: string) =>
  useQuery({ queryKey: ["product", slug], queryFn: async () => {
    const { data, error } = await supabase.from("products").select(COLS).eq("slug", slug).maybeSingle();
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
  p.price_on_request || p.price == null ? "Цена по запросу"
    : new Intl.NumberFormat("ru-RU", { style: "currency", currency: cur, maximumFractionDigits: 0 }).format(p.price);
