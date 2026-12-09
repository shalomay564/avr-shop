import { FormEvent, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { functionsUrl } from "../lib/supabase";
import { useSeo } from "../lib/seo";

export default function CustomOrder() {
  useSeo({ title: "Замовити виготовлення щита", description: "Опишіть завдання, і майстер зв’яжеться з вами для уточнення деталей." });
  const [sp] = useSearchParams(); const product = sp.get("product");
  const [state, setState] = useState<"idle" | "sending" | "done" | "error">("idle");

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault(); setState("sending");
    const f = new FormData(e.currentTarget);
    const body = new FormData();
    body.set("data", JSON.stringify({
      kind: "custom", website: f.get("website") || undefined,
      contact: { name: f.get("name"), phone: f.get("phone"), email: f.get("email") || undefined },
      data: { panel_type: f.get("panel_type") || undefined, description: f.get("description"),
              params: f.get("params") || undefined, comment: product ? `Товар: ${product}` : undefined },
    }));
    (f.getAll("files") as File[]).filter((x) => x.size).forEach((x) => body.append("files", x));
    try {
      const r = await fetch(`${functionsUrl}/submit-request`, { method: "POST", body,
        headers: { apikey: import.meta.env.VITE_SUPABASE_ANON_KEY } });
      setState(r.ok ? "done" : "error");
    } catch { setState("error"); }
  }

  if (state === "done") return <p className="mx-auto max-w-xl px-5 py-20 text-lg">Заявку прийнято. Майстер зв’яжеться з вами.</p>;
  return (
    <form onSubmit={submit} className="mx-auto max-w-xl space-y-4 px-5 py-12">
      <h1 className="text-3xl font-semibold">Замовити виготовлення</h1>
      <p className="text-sm text-graphite/70">Опишіть завдання. Технічні рішення визначає й перевіряє фахівець.</p>
      <input className="field" name="name" placeholder="Ім’я" required minLength={2} />
      <input className="field" name="phone" placeholder="Телефон" required />
      <input className="field" name="email" type="email" placeholder="Email (необов’язково)" />
      <input className="field" name="panel_type" placeholder="Тип щита (наприклад, АВР)" />
      <textarea className="field" name="description" rows={4} placeholder="Опис завдання (від 10 символів)" required minLength={10} />
      <textarea className="field" name="params" rows={2} placeholder="Відомі параметри (необов’язково)" />
      <input className="field" name="files" type="file" multiple accept=".pdf,.jpg,.jpeg,.png,.webp" />
      <input name="website" className="hidden" tabIndex={-1} autoComplete="off" />
      {state === "error" && <p className="text-sm text-red-400">Не вдалося надіслати. Перевірте дані та спробуйте ще раз.</p>}
      <button className="btn btn-dark" disabled={state === "sending"}>{state === "sending" ? "Надсилання…" : "Надіслати заявку"}</button>
    </form>
  );
}
