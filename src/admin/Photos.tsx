import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "../lib/supabase";
import { imgUrl } from "../lib/api";
import { errText } from "../lib/errors";

const OK: Record<string, string> = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" };

export default function Photos({ productId }: { productId: string }) {
  const qc = useQueryClient(); const [msg, setMsg] = useState(""); const [busy, setBusy] = useState(false);
  const key = ["photos", productId];
  const { data } = useQuery({ queryKey: key, queryFn: async () =>
    (await supabase.from("product_images").select("id,storage_path,is_main,sort").eq("product_id", productId).order("sort")).data ?? [] });
  const refresh = () => { qc.invalidateQueries({ queryKey: key }); qc.invalidateQueries({ queryKey: ["admin-products"] }); };

  async function upload(files: FileList | null) {
    if (!files?.length) return; setBusy(true); setMsg("");
    let n = data?.length ?? 0;
    for (const f of Array.from(files)) {
      const ext = OK[f.type];
      if (!ext) { setMsg("Лише JPG, PNG або WebP."); continue; }
      if (f.size > 5 * 1024 * 1024) { setMsg("Файл більший за 5 МБ."); continue; }
      const path = `${productId}/${crypto.randomUUID()}.${ext}`;
      const up = await supabase.storage.from("product-images").upload(path, f, { contentType: f.type });
      if (up.error) { setMsg("Не вдалося завантажити фото: " + errText(up.error)); continue; }
      const ins = await supabase.from("product_images").insert({ product_id: productId, storage_path: path, sort: n, is_main: n === 0 });
      if (ins.error) setMsg("Не вдалося зберегти фото: " + errText(ins.error)); else n++;
    }
    setBusy(false); refresh();
  }
  async function makeMain(id: string) {
    await supabase.from("product_images").update({ is_main: false }).eq("product_id", productId);
    await supabase.from("product_images").update({ is_main: true }).eq("id", id); refresh();
  }
  async function remove(im: { id: string; storage_path: string }) {
    if (!confirm("Видалити фото?")) return;
    await supabase.storage.from("product-images").remove([im.storage_path]);
    await supabase.from("product_images").delete().eq("id", im.id); refresh();
  }

  return (
    <div className="rounded-lg border border-graphite/10 p-3">
      <p className="font-medium">Фотографії</p>
      <div className="mt-3 flex flex-wrap gap-3">
        {data?.map((im) => (
          <div key={im.id} className="w-28">
            <img src={imgUrl(im.storage_path)} alt="" className="h-20 w-28 rounded object-cover" />
            <div className="mt-1 flex justify-between text-xs">
              {im.is_main ? <b>Головне</b> : <button type="button" className="underline" onClick={() => makeMain(im.id)}>Зробити головним</button>}
              <button type="button" className="underline" onClick={() => remove(im)}>Видалити</button>
            </div>
          </div>))}
      </div>
      <input type="file" multiple accept="image/jpeg,image/png,image/webp" disabled={busy} className="mt-3" onChange={(e) => { upload(e.target.files); e.target.value = ""; }} />
      {msg && <p role="alert" className="mt-2 text-red-400">{msg}</p>}
    </div>
  );
}
