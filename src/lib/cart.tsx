import { createContext, ReactNode, useContext, useEffect, useMemo, useState } from "react";
import type { Product } from "./api";

// Корзина — только интерфейсное состояние. Цены и состав заказа сервер перепроверяет по БД.
export type CartItem = { id: string; slug: string; name: string; price: number | null; qty: number };
type Ctx = {
  items: CartItem[]; count: number; total: number | null;
  add: (p: Product) => void; setQty: (id: string, qty: number) => void;
  remove: (id: string) => void; clear: () => void;
};
const KEY = "avr_cart_v1";
const C = createContext<Ctx>(null as unknown as Ctx);
export const useCart = () => useContext(C);

function load(): CartItem[] {
  try { const v = JSON.parse(localStorage.getItem(KEY) ?? "[]"); return Array.isArray(v) ? v : []; }
  catch { return []; }
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>(load);
  useEffect(() => { try { localStorage.setItem(KEY, JSON.stringify(items)); } catch { /* ignore */ } }, [items]);

  const value = useMemo<Ctx>(() => ({
    items,
    count: items.reduce((s, i) => s + i.qty, 0),
    total: items.some((i) => i.price == null) ? null : items.reduce((s, i) => s + (i.price ?? 0) * i.qty, 0),
    add: (p) => setItems((cur) => {
      const ex = cur.find((i) => i.id === p.id);
      if (ex) return cur.map((i) => i.id === p.id ? { ...i, qty: Math.min(100, i.qty + 1) } : i);
      return [...cur, { id: p.id, slug: p.slug, name: p.name, price: p.price_on_request ? null : p.price, qty: 1 }];
    }),
    setQty: (id, qty) => setItems((cur) => cur.map((i) => i.id === id ? { ...i, qty: Math.max(1, Math.min(100, qty || 1)) } : i)),
    remove: (id) => setItems((cur) => cur.filter((i) => i.id !== id)),
    clear: () => setItems([]),
  }), [items]);

  return <C.Provider value={value}>{children}</C.Provider>;
}
