import { useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "../lib/supabase";

export default function ProductDocs({ productId }: { productId: string }) {
  const qc = useQueryClient();
  const { data: docs } = useQuery({ queryKey: ["admin-docs"], queryFn: async () =>
    (await supabase.from("documents").select("id,title,is_public").is("archived_at", null).order("title")).data ?? [] });
  const { data: linked } = useQuery({ queryKey: ["pdocs", productId], queryFn: async () =>
    new Set((await supabase.from("product_documents").select("document_id").eq("product_id", productId)).data?.map((r: any) => r.document_id) ?? []) });
  async function toggle(id: string) {
    if (linked?.has(id)) await supabase.from("product_documents").delete().eq("product_id", productId).eq("document_id", id);
    else await supabase.from("product_documents").insert({ product_id: productId, document_id: id });
    qc.invalidateQueries({ queryKey: ["pdocs", productId] });
  }
  return (
    <div className="rounded-lg border border-graphite/10 p-3">
      <p className="font-medium">Документи товару</p>
      {!docs?.length && <p className="mt-2 text-graphite/60">Спочатку завантажте документи в розділі «Документи».</p>}
      <ul className="mt-2 space-y-1">{docs?.map((d: any) => (
        <li key={d.id}><label className="flex items-center gap-2"><input type="checkbox" className="accent-[#F5A524]" checked={!!linked?.has(d.id)} onChange={() => toggle(d.id)} />
          {d.title} {!d.is_public && <span className="text-graphite/50">(закритий, на сайті не видно)</span>}</label></li>))}</ul>
    </div>
  );
}
