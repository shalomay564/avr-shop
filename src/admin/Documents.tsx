import { FormEvent, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "../lib/supabase";
import { docUrl } from "../lib/api";
import { DOC_TYPES } from "../pages/Library";
import { errText } from "../lib/errors";

const OK: Record<string, string> = { "application/pdf": "pdf", "image/jpeg": "jpg", "image/png": "png" };
const bucket = (pub: boolean) => (pub ? "documents-public" : "documents-private");

function check(f: File | null | undefined): string {
  if (!f) return "Оберіть файл.";
  if (!OK[f.type]) return "Лише PDF, JPG або PNG.";
  if (f.size > 15 * 1024 * 1024) return "Файл більший за 15 МБ.";
  return "";
}

export default function Documents() {
  const qc = useQueryClient(); const [msg, setMsg] = useState(""); const [busy, setBusy] = useState(false);
  const { data } = useQuery({ queryKey: ["admin-docs"], queryFn: async () =>
    (await supabase.from("documents").select("id,title,type,storage_path,is_public,created_at").is("archived_at", null).order("created_at", { ascending: false })).data ?? [] });
  const refresh = () => qc.invalidateQueries({ queryKey: ["admin-docs"] });

  async function add(e: FormEvent<HTMLFormElement>) {
    e.preventDefault(); setMsg(""); const form = e.currentTarget; const f = new FormData(form);
    const file = f.get("file") as File; const bad = check(file); if (bad) return setMsg(bad);
    const title = String(f.get("title") ?? "").trim(); if (!title) return setMsg("Вкажіть назву.");
    const pub = f.get("is_public") === "on"; const path = `${crypto.randomUUID()}.${OK[file.type]}`;
    setBusy(true);
    const up = await supabase.storage.from(bucket(pub)).upload(path, file, { contentType: file.type });
    if (up.error) { setBusy(false); return setMsg("Не вдалося завантажити: " + errText(up.error)); }
    const ins = await supabase.from("documents").insert({ title, type: String(f.get("type")), storage_path: path, is_public: pub });
    if (ins.error) { await supabase.storage.from(bucket(pub)).remove([path]); setMsg("Не вдалося зберегти: " + errText(ins.error)); }
    else { form.reset(); setMsg("Документ додано."); refresh(); }
    setBusy(false);
  }

  async function replace(d: any, file: File | undefined) {
    const bad = check(file); if (bad) return setMsg(bad); setMsg(""); setBusy(true);
    const path = `${crypto.randomUUID()}.${OK[file!.type]}`;
    const up = await supabase.storage.from(bucket(d.is_public)).upload(path, file!, { contentType: file!.type });
    if (up.error) { setBusy(false); return setMsg("Не вдалося завантажити: " + errText(up.error)); }
    const upd = await supabase.from("documents").update({ storage_path: path }).eq("id", d.id);
    if (upd.error) { await supabase.storage.from(bucket(d.is_public)).remove([path]); setMsg("Не вдалося замінити."); }
    else { await supabase.storage.from(bucket(d.is_public)).remove([d.storage_path]); setMsg("Файл замінено."); refresh(); }
    setBusy(false);
  }

  async function remove(d: any) {
    if (!confirm(`Видалити «${d.title}»? Документ зникне і з сайту, і з карток товарів.`)) return;
    await supabase.storage.from(bucket(d.is_public)).remove([d.storage_path]);
    const { error } = await supabase.from("documents").delete().eq("id", d.id);
    setMsg(error ? "Не вдалося видалити: " + errText(error) : "Видалено."); refresh();
  }

  async function open(d: any) {
    if (d.is_public) return window.open(docUrl(d.storage_path), "_blank");
    const { data: s } = await supabase.storage.from("documents-private").createSignedUrl(d.storage_path, 300);
    if (s?.signedUrl) window.open(s.signedUrl, "_blank");
  }

  return (
    <div className="space-y-6 text-sm">
      <h1 className="text-2xl font-semibold">Документи</h1>
      <p className="text-graphite/70">Завантажуйте лише справжні документи. Публічні показуються на сайті в технічній бібліотеці, закриті бачите лише ви.</p>
      <form onSubmit={add} className="max-w-xl space-y-3 rounded-lg border border-graphite/10 bg-beige p-4">
        <input className="field" name="title" placeholder="Назва документа" required maxLength={200} />
        <select className="field" name="type">{Object.entries(DOC_TYPES).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select>
        <input className="field" type="file" name="file" accept=".pdf,.jpg,.jpeg,.png" required />
        <label className="flex items-center gap-2"><input type="checkbox" name="is_public" className="accent-[#F5A524]" /> Показувати на сайті (публічний)</label>
        <button className="btn btn-dark !py-2" disabled={busy}>{busy ? "Завантаження…" : "Завантажити"}</button>
      </form>
      {msg && <p role="status">{msg}</p>}
      {!data?.length && <p className="text-graphite/70">Документів поки немає.</p>}
      <ul className="divide-y divide-graphite/10 border-y border-graphite/10">
        {data?.map((d: any) => (
          <li key={d.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
            <div><b>{d.title}</b> <span className="text-graphite/60">· {DOC_TYPES[d.type]} · {d.is_public ? "публічний" : "закритий"}</span></div>
            <div className="flex flex-wrap items-center gap-4">
              <button className="underline" onClick={() => open(d)}>Відкрити</button>
              <label className="cursor-pointer underline">Замінити файл<input type="file" className="hidden" accept=".pdf,.jpg,.jpeg,.png" onChange={(e) => { replace(d, e.target.files?.[0]); e.target.value = ""; }} /></label>
              <button className="underline" onClick={() => remove(d)}>Видалити</button>
            </div></li>))}
      </ul>
    </div>
  );
}
