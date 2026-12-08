import { FormEvent, useState } from "react";
import { Link } from "react-router-dom";
import { functionsUrl } from "../lib/supabase";

const PURPOSE = ["Частный дом", "Квартира", "Офис или магазин", "Производство или мастерская", "Насосная, котельная", "Другое"];
const SOURCES = ["Городская сеть", "Генератор", "Второй ввод от сети", "ИБП или аккумуляторы", "Солнечная станция", "Не знаю"];
const CONTROL = ["Полностью автоматическое", "Автоматическое с ручным режимом", "С дистанционным управлением или сигнализацией", "Пока не знаю"];
const STEPS = ["Назначение", "Источники", "Тип источников", "Параметры", "Управление", "Требования", "Контакты", "Комментарий", "Отправка"];
const OPTIONAL = new Set([3, 4, 5, 7]);

type D = { purpose: string; sources_count: string; sources_type: string[]; known_params: string; control_method: string;
  extra_requirements: string; name: string; phone: string; email: string; comment: string; website: string };
const EMPTY: D = { purpose: "", sources_count: "", sources_type: [], known_params: "", control_method: "", extra_requirements: "", name: "", phone: "", email: "", comment: "", website: "" };

export default function Configurator() {
  const [step, setStep] = useState(0); const [d, setD] = useState<D>(EMPTY);
  const [files, setFiles] = useState<File[]>([]); const [err, setErr] = useState("");
  const [state, setState] = useState<"idle" | "sending" | "done">("idle");
  const set = (k: keyof D, v: string | string[]) => setD((c) => ({ ...c, [k]: v }));
  const toggle = (v: string) => set("sources_type", d.sources_type.includes(v) ? d.sources_type.filter((x) => x !== v) : [...d.sources_type, v]);

  const chip = (on: boolean) => `rounded-full border px-4 py-2 text-sm transition ${on ? "border-sage bg-sage text-milk" : "border-graphite/25 hover:border-sage"}`;
  function check(): string {
    if (step === 0 && !d.purpose.trim()) return "Выберите или напишите назначение щита.";
    if (step === 1 && !(Number(d.sources_count) >= 1 && Number(d.sources_count) <= 10)) return "Укажите число источников от 1 до 10 (если не знаете, поставьте 2).";
    if (step === 6) {
      if (d.name.trim().length < 2) return "Укажите имя.";
      if (!/^\+?[0-9\s()\-]{7,20}$/.test(d.phone.trim())) return "Проверьте телефон.";
      if (d.email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(d.email.trim())) return "Проверьте email или оставьте поле пустым.";
    }
    return "";
  }
  const next = () => { const e = check(); setErr(e); if (!e) setStep(step + 1); };

  async function send(e: FormEvent) {
    e.preventDefault(); setState("sending"); setErr("");
    const data: Record<string, unknown> = {};
    const put = (k: string, v: string) => { if (v.trim()) data[k] = v.trim(); };
    put("purpose", d.purpose); put("sources_type", d.sources_type.join(", ")); put("known_params", d.known_params);
    put("control_method", d.control_method); put("extra_requirements", d.extra_requirements); put("comment", d.comment);
    if (d.sources_count) data.sources_count = Number(d.sources_count);
    const body = new FormData();
    body.set("data", JSON.stringify({ kind: "configurator", website: d.website || undefined,
      contact: { name: d.name.trim(), phone: d.phone.trim(), email: d.email.trim() || undefined }, data }));
    files.slice(0, 5).forEach((f) => body.append("files", f));
    try {
      const r = await fetch(`${functionsUrl}/submit-request`, { method: "POST", body, headers: { apikey: import.meta.env.VITE_SUPABASE_ANON_KEY } });
      if (r.ok) return setState("done");
      if (r.status === 400) {
        const j = await r.json().catch(() => ({}));
        const f = Object.keys(j?.issues?.fieldErrors ?? {});
        setErr(f.includes("contact") ? "Проверьте контакты: телефон и email (email можно оставить пустым)." : "Проверьте ответы: какое-то поле заполнено неверно или слишком длинное.");
        setState("idle"); return;
      }
      setErr(r.status === 429 ? "Слишком много попыток. Подождите несколько минут." : "Не удалось отправить. Проверьте данные и файлы (до 5 файлов, PDF или изображения, до 10 МБ).");
    } catch { setErr("Нет связи с сервером. Попробуйте ещё раз."); }
    setState("idle");
  }

  if (state === "done") return (
    <div className="mx-auto max-w-xl px-5 py-20"><h1 className="text-3xl font-semibold">Заявка принята</h1>
      <p className="mt-3 text-graphite/75">Мастер изучит ваши ответы и свяжется с вами, чтобы уточнить детали.</p>
      <Link to="/" className="btn btn-line mt-8">На главную</Link></div>);

  return (
    <form onSubmit={send} className="mx-auto max-w-2xl px-5 py-12">
      <h1 className="text-3xl font-semibold">Конфигуратор АВР</h1>
      <p className="mt-3 rounded-md border border-graphite/15 bg-beige p-3 text-sm text-graphite/80">
        Конфигуратор собирает исходные требования и не выполняет автоматическое проектирование. Итоговые технические решения, подбор оборудования и параметры защиты определяются и проверяются специалистом.</p>
      <div className="mt-6" aria-label={`Шаг ${step + 1} из ${STEPS.length}`}>
        <div className="h-1.5 w-full rounded bg-stone"><div className="h-1.5 rounded bg-sage transition-all" style={{ width: `${((step + 1) / STEPS.length) * 100}%` }} /></div>
        <p className="mt-2 text-sm text-graphite/60">Шаг {step + 1} из {STEPS.length}: {STEPS[step]}</p>
      </div>

      <div className="mt-6 space-y-4">
        {step === 0 && <><h2 className="text-xl font-medium">Для чего нужен щит?</h2>
          <div className="flex flex-wrap gap-2">{PURPOSE.map((p) => <button type="button" key={p} className={chip(d.purpose === p)} onClick={() => set("purpose", p)}>{p}</button>)}</div>
          <input className="field" placeholder="Или опишите своими словами" maxLength={500} value={PURPOSE.includes(d.purpose) ? "" : d.purpose} onChange={(e) => set("purpose", e.target.value)} /></>}
        {step === 1 && <><h2 className="text-xl font-medium">Сколько источников питания?</h2>
          <div className="flex flex-wrap gap-2">{["2", "3", "4"].map((n) => <button type="button" key={n} className={chip(d.sources_count === n)} onClick={() => set("sources_count", n)}>{n}</button>)}</div>
          <input className="field max-w-[10rem]" type="number" min={1} max={10} placeholder="Другое число" value={d.sources_count} onChange={(e) => set("sources_count", e.target.value)} /></>}
        {step === 2 && <><h2 className="text-xl font-medium">Какие это источники?</h2><p className="text-sm text-graphite/60">Можно выбрать несколько или пропустить.</p>
          <div className="flex flex-wrap gap-2">{SOURCES.map((s) => <button type="button" key={s} className={chip(d.sources_type.includes(s))} onClick={() => toggle(s)}>{s}</button>)}</div></>}
        {step === 3 && <><h2 className="text-xl font-medium">Что известно о сети или мощности?</h2><p className="text-sm text-graphite/60">Любые данные, которые у вас есть. Можно пропустить, мастер уточнит сам.</p>
          <textarea className="field" rows={4} maxLength={2000} value={d.known_params} onChange={(e) => set("known_params", e.target.value)} placeholder="Например: однофазная или трёхфазная сеть, примерная мощность, что нужно запитать" /></>}
        {step === 4 && <><h2 className="text-xl font-medium">Как должен управляться щит?</h2>
          <div className="flex flex-wrap gap-2">{CONTROL.map((c) => <button type="button" key={c} className={chip(d.control_method === c)} onClick={() => set("control_method", c)}>{c}</button>)}</div></>}
        {step === 5 && <><h2 className="text-xl font-medium">Дополнительные требования</h2>
          <textarea className="field" rows={4} maxLength={2000} value={d.extra_requirements} onChange={(e) => set("extra_requirements", e.target.value)} placeholder="Место установки, размеры, особые условия. Можно пропустить." /></>}
        {step === 6 && <><h2 className="text-xl font-medium">Как с вами связаться?</h2>
          <input className="field" placeholder="Имя" autoComplete="name" value={d.name} onChange={(e) => set("name", e.target.value)} />
          <input className="field" placeholder="Телефон" autoComplete="tel" value={d.phone} onChange={(e) => set("phone", e.target.value)} />
          <input className="field" type="email" placeholder="Email (необязательно)" autoComplete="email" value={d.email} onChange={(e) => set("email", e.target.value)} />
          <input className="hidden" tabIndex={-1} autoComplete="off" value={d.website} onChange={(e) => set("website", e.target.value)} aria-hidden /></>}
        {step === 7 && <><h2 className="text-xl font-medium">Комментарий и файлы</h2><p className="text-sm text-graphite/60">Фото места, схемы, технические условия. До 5 файлов, PDF или изображения. Можно пропустить.</p>
          <textarea className="field" rows={3} maxLength={1000} value={d.comment} onChange={(e) => set("comment", e.target.value)} placeholder="Комментарий" />
          <input className="field" type="file" multiple accept=".pdf,.jpg,.jpeg,.png,.webp" onChange={(e) => setFiles(Array.from(e.target.files ?? []).slice(0, 5))} /></>}
        {step === 8 && <><h2 className="text-xl font-medium">Проверьте и отправьте</h2>
          <dl className="divide-y divide-graphite/10 rounded-md border border-graphite/10 bg-beige text-sm">
            {[["Назначение", d.purpose], ["Источников", d.sources_count], ["Тип источников", d.sources_type.join(", ")], ["Параметры", d.known_params],
              ["Управление", d.control_method], ["Требования", d.extra_requirements], ["Контакты", `${d.name}, ${d.phone}${d.email ? ", " + d.email : ""}`],
              ["Комментарий", d.comment], ["Файлы", files.map((f) => f.name).join(", ")]].map(([k, v]) => (
              <div key={k} className="flex gap-4 p-3"><dt className="w-32 flex-none text-graphite/60">{k}</dt><dd>{v || "не указано"}</dd></div>))}
          </dl></>}
      </div>

      {err && <p role="alert" className="mt-4 text-sm text-red-400">{err}</p>}
      <div className="mt-8 flex flex-wrap items-center gap-3">
        {step > 0 && <button type="button" className="btn btn-line" onClick={() => { setErr(""); setStep(step - 1); }}>Назад</button>}
        {step < 8 && <button type="button" className="btn btn-dark" onClick={next}>Далее</button>}
        {step < 8 && OPTIONAL.has(step) && <button type="button" className="text-sm underline" onClick={() => { setErr(""); setStep(step + 1); }}>Пропустить</button>}
        {step === 8 && <button className="btn btn-dark" disabled={state === "sending"}>{state === "sending" ? "Отправка…" : "Отправить заявку"}</button>}
      </div>
    </form>
  );
}
