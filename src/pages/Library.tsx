import { useQuery } from "@tanstack/react-query";
import { supabase } from "../lib/supabase";
import { docUrl } from "../lib/api";
import { useSeo } from "../lib/seo";

export const DOC_TYPES: Record<string, string> = { passport: "Паспорти", manual: "Інструкції", description: "Технічні описи", certificate: "Сертифікати", scheme: "Схеми" };

export default function Library() {
  useSeo({ title: "Технічна бібліотека", description: "Паспорти, інструкції, технічні описи та інші документи на електричні щити." });
  const { data, isLoading, error } = useQuery({ queryKey: ["library"], queryFn: async () => {
    const { data, error } = await supabase.from("documents").select("id,title,type,storage_path").eq("is_public", true).is("archived_at", null).order("title");
    if (error) throw error; return data;
  } });
  return (
    <div className="mx-auto max-w-4xl px-5 py-12">
      <h1 className="text-3xl font-semibold">Технічна бібліотека</h1>
      <p className="mt-2 text-sm text-graphite/70">Документи додає майстерня. Якщо розділ порожній, значить, документи ще не завантажено.</p>
      {isLoading && <p className="mt-6 text-sm">Завантаження…</p>}
      {error && <p className="mt-6 text-sm text-red-400">Не вдалося завантажити документи.</p>}
      {!isLoading && !data?.length && <p className="mt-6 text-graphite/70">Поки тут нічого немає.</p>}
      {Object.entries(DOC_TYPES).map(([k, label]) => {
        const docs = (data ?? []).filter((d) => d.type === k); if (!docs.length) return null;
        return (
          <section key={k} className="mt-8"><h2 className="text-lg font-semibold">{label}</h2>
            <ul className="mt-2 divide-y divide-graphite/10 border-y border-graphite/10">
              {docs.map((d) => <li key={d.id}><a href={docUrl(d.storage_path)} target="_blank" rel="noreferrer" className="flex justify-between gap-3 py-3 transition hover:text-sage"><span>{d.title}</span><span className="text-sage">Відкрити →</span></a></li>)}
            </ul></section>);
      })}
    </div>
  );
}
