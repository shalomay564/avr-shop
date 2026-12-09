import { useState } from "react";
import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "../lib/supabase";

export default function Clients() {
  const [q, setQ] = useState("");
  const { data, isLoading, error } = useQuery({ queryKey: ["admin-clients"], queryFn: async () => {
    const { data, error } = await supabase.from("clients").select("id,name,phone,email,company,created_at").is("archived_at", null).order("created_at", { ascending: false }).limit(300);
    if (error) throw error; return data;
  } });
  const t = q.trim().toLowerCase();
  const list = (data ?? []).filter((c) => !t || [c.name, c.phone, c.email, c.company].some((v) => v?.toLowerCase().includes(t)));
  return (
    <div>
      <h1 className="text-2xl font-semibold">Клієнти</h1>
      <input className="field mt-4 max-w-sm" placeholder="Пошук за іменем, телефоном, email" value={q} onChange={(e) => setQ(e.target.value)} />
      {isLoading && <p className="mt-4 text-sm">Завантаження…</p>}
      {error && <p className="mt-4 text-sm text-red-400">Не вдалося завантажити клієнтів.</p>}
      {!isLoading && !list.length && <p className="mt-4 text-sm text-graphite/70">Клієнтів не знайдено.</p>}
      <ul className="mt-6 divide-y divide-graphite/10 border-y border-graphite/10 text-sm">
        {list.map((c) => (
          <li key={c.id}><Link to={`/admin/clients/${c.id}`} className="flex flex-wrap justify-between gap-2 py-3 transition hover:bg-beige">
            <span className="font-medium">{c.name}{c.company ? ` · ${c.company}` : ""}</span>
            <span className="text-graphite/70">{c.phone} {c.email}</span></Link></li>))}
      </ul>
    </div>
  );
}
