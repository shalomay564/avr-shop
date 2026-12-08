import { FormEvent, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { functionsUrl } from "../lib/supabase";

export default function CustomOrder() {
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

  if (state === "done") return <p className="mx-auto max-w-xl px-5 py-20 text-lg">Заявка принята. Мастер свяжется с вами.</p>;
  return (
    <form onSubmit={submit} className="mx-auto max-w-xl space-y-4 px-5 py-12">
      <h1 className="text-3xl font-semibold">Заказать изготовление</h1>
      <p className="text-sm text-graphite/70">Опишите задачу. Технические решения определяет и проверяет специалист.</p>
      <input className="field" name="name" placeholder="Имя" required minLength={2} />
      <input className="field" name="phone" placeholder="Телефон" required />
      <input className="field" name="email" type="email" placeholder="Email (необязательно)" />
      <input className="field" name="panel_type" placeholder="Тип щита (например, АВР)" />
      <textarea className="field" name="description" rows={4} placeholder="Описание задачи (от 10 символов)" required minLength={10} />
      <textarea className="field" name="params" rows={2} placeholder="Известные параметры (необязательно)" />
      <input className="field" name="files" type="file" multiple accept=".pdf,.jpg,.jpeg,.png,.webp" />
      <input name="website" className="hidden" tabIndex={-1} autoComplete="off" />
      {state === "error" && <p className="text-sm text-red-400">Не удалось отправить. Проверьте данные и попробуйте ещё раз.</p>}
      <button className="btn btn-dark" disabled={state === "sending"}>{state === "sending" ? "Отправка…" : "Отправить заявку"}</button>
    </form>
  );
}
