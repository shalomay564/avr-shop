import { Link } from "react-router-dom";
import ProductCard from "../components/ProductCard";
import AvrScheme from "../components/AvrScheme";
import Reveal from "../components/Reveal";
import { useCategories, useProducts, useSettings } from "../lib/api";
import { useSeo } from "../lib/seo";

const HOW = [
  ["Основний ввід у нормі", "Навантаження живиться від основного джерела, резервне чекає."],
  ["Основний ввід зник", "Автоматика фіксує відсутність напруги."],
  ["Перемикання на резерв", "Навантаження автоматично переходить на резервне джерело."],
];
const WHY = [
  ["Виготовлення за вашим ТЗ", "Щит збирається під ваше завдання, а не береться «з полиці»."],
  ["Особисте спілкування", "Ви спілкуєтеся напряму з тим, хто виконує замовлення, без ланцюжка менеджерів."],
  ["Чесні терміни", "Термін називається після уточнення завдання. Ми не обіцяємо того, чого не можемо підтвердити."],
  ["Перевірка фахівцем", "Остаточні технічні рішення визначає й перевіряє кваліфікований фахівець."],
];
const STEPS = ["Ви описуєте завдання", "Майстер уточнює вимоги", "Погодження пропозиції", "Виготовлення", "Передача замовлення"];
const FAQ: [string, string][] = [
  ["Ви підбираєте обладнання автоматично?", "Ні. Ми збираємо вихідні вимоги, а рішення та добір апаратів визначає й перевіряє фахівець."],
  ["Які терміни виготовлення?", "Термін погоджується індивідуально після уточнення завдання."],
  ["Чи можна замовити без реєстрації?", "Так. Реєстрація потрібна лише для перегляду історії замовлень."],
  ["Чи можна замовити щит, якого немає в каталозі?", "Так. Опишіть завдання у формі заявки, і майстер зв’яжеться з вами."],
];

export default function Home() {
  const { data: popular } = useProducts({ popular: true });
  const { data: cats } = useCategories();
  const { data: s } = useSettings();
  const siteName = s?.company_name || "Майстерня електрощитів";
  useSeo({
    title: `${siteName}: виготовлення АВР-щитів`,
    description: s?.company_description || "Проєктування за ТЗ і виготовлення АВР-щитів та інших електричних щитів.",
    jsonLd: s?.company_name ? { "@context": "https://schema.org", "@type": "Organization", name: s.company_name, url: window.location.origin,
      ...(s.company_phone && { telephone: s.company_phone }), ...(s.company_email && { email: s.company_email }), ...(s.company_address && { address: s.company_address }) } : null,
  });
  const others = (cats ?? []).filter((c) => !c.parent_id && c.slug !== "avr");
  const contacts = [["Телефон", s?.company_phone], ["Email", s?.company_email], ["Адреса", s?.company_address], ["Графік", s?.company_hours]].filter(([, v]) => v);

  return (
    <>
      <section className="grid-bg relative overflow-hidden">
        <div className="pointer-events-none absolute -top-32 left-1/2 h-96 w-96 -translate-x-1/2 rounded-full bg-sage/10 blur-3xl" />
        <div className="relative mx-auto grid max-w-6xl items-center gap-12 px-5 py-20 lg:grid-cols-2">
          <div>
            <p className="text-sm uppercase tracking-widest text-sage">Автоматичний ввід резерву</p>
            <h1 className="mt-4 text-4xl font-semibold leading-tight md:text-5xl">Виготовлення АВР-щитів за вашим технічним завданням</h1>
            <p className="mt-5 max-w-lg text-graphite/75">Майстерня спеціалізується на АВР-щитах. Також виготовляємо розподільні, вводні щити та щити керування на замовлення.</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link to="/catalog?cat=avr" className="btn btn-dark">Дивитися АВР-щити</Link>
              <Link to="/custom-order" className="btn btn-line">Замовити виготовлення</Link>
              <Link to="/configurator" className="btn btn-line">Зібрати технічне завдання</Link>
            </div>
            <ul className="mt-8 flex flex-wrap gap-2 text-xs">
              {["Проєктування за ТЗ", "Особиста відповідь", "Терміни погоджуємо індивідуально"].map((t) => <li key={t} className="rounded-full border border-graphite/15 px-3 py-1.5 text-graphite/70">{t}</li>)}
            </ul>
          </div>
          <AvrScheme />
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-5 py-16">
        <Reveal><h2 className="text-2xl font-semibold">Як працює АВР</h2>
          <p className="mt-2 max-w-2xl text-sm text-graphite/70">Принцип у загальних рисах. Конкретне рішення залежить від вашого завдання та визначається фахівцем.</p></Reveal>
        <div className="mt-8 grid gap-4 md:grid-cols-3">
          {HOW.map(([t, d], i) => (
            <Reveal key={t} delay={i * 100}><div className="h-full rounded-xl border border-graphite/10 bg-beige p-5 transition hover:border-sage/60">
              <span className="text-3xl font-semibold text-sage/80">0{i + 1}</span><h3 className="mt-3 font-medium">{t}</h3><p className="mt-2 text-sm text-graphite/70">{d}</p></div></Reveal>))}
        </div>
      </section>

      {!!popular?.length && (
        <section className="mx-auto max-w-6xl px-5 pb-16">
          <Reveal><div className="flex items-end justify-between"><h2 className="text-2xl font-semibold">Популярні моделі АВР</h2>
            <Link to="/catalog?cat=avr" className="text-sm text-sage hover:underline">Увесь каталог →</Link></div></Reveal>
          <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{popular.map((p, i) => <Reveal key={p.id} delay={i * 80}><ProductCard p={p} /></Reveal>)}</div>
        </section>
      )}

      {!!others.length && (
        <section className="border-y border-graphite/10 bg-beige/60 py-14"><div className="mx-auto max-w-6xl px-5">
          <Reveal><h2 className="text-2xl font-semibold">Інші електричні щити</h2></Reveal>
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {others.map((c, i) => (
              <Reveal key={c.id} delay={i * 80}><Link to={`/catalog?cat=${c.slug}`} className="group block h-full rounded-lg border border-graphite/10 bg-milk p-5 transition hover:-translate-y-1 hover:border-sage">
                <h3 className="font-medium">{c.name} <span className="inline-block text-sage transition group-hover:translate-x-1">→</span></h3>
                {c.description && <p className="mt-2 text-sm text-graphite/70">{c.description}</p>}</Link></Reveal>))}
          </div></div></section>
      )}

      <section className="mx-auto max-w-6xl px-5 py-16">
        <Reveal><h2 className="text-2xl font-semibold">Чому майстерня</h2></Reveal>
        <div className="mt-8 grid gap-4 sm:grid-cols-2">
          {WHY.map(([t, d], i) => <Reveal key={t} delay={i * 80}><div className="flex h-full gap-4 rounded-xl border border-graphite/10 p-5 transition hover:bg-beige">
            <span className="mt-1 h-2 w-2 flex-none rounded-full bg-sage" /><div><h3 className="font-medium">{t}</h3><p className="mt-1 text-sm text-graphite/70">{d}</p></div></div></Reveal>)}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-5 pb-16">
        <Reveal><h2 className="text-2xl font-semibold">Як проходить виготовлення</h2></Reveal>
        <ol className="mt-6 grid gap-3 md:grid-cols-5">
          {STEPS.map((t, i) => <Reveal key={t} delay={i * 70}><li className="h-full rounded-lg border border-graphite/10 p-4 text-sm transition hover:border-sage"><span className="text-sage">0{i + 1}</span><p className="mt-2">{t}</p></li></Reveal>)}
        </ol>
      </section>

      <section className="mx-auto max-w-3xl px-5 pb-16">
        <Reveal><h2 className="text-2xl font-semibold">Часті запитання</h2></Reveal>
        <div className="mt-6 divide-y divide-graphite/10 border-y border-graphite/10">
          {FAQ.map(([q, a]) => <details key={q} className="group py-4"><summary className="flex cursor-pointer list-none items-center justify-between font-medium">{q}<span className="ml-4 text-sage transition group-open:rotate-45">+</span></summary><p className="mt-2 text-sm text-graphite/75">{a}</p></details>)}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-5 pb-16"><Reveal>
        <div className="rounded-2xl border border-sage/30 bg-beige p-8 text-center shadow-[0_0_60px_-25px_rgba(245,165,36,.5)]">
          <h2 className="text-2xl font-semibold">Розкажіть про завдання</h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-graphite/70">Опишіть, що потрібно живити та від яких джерел. Майстер зв’яжеться з вами й уточнить деталі.</p>
          <Link to="/custom-order" className="btn btn-dark mt-6">Замовити виготовлення</Link></div></Reveal></section>

      {!!contacts.length && (
        <section className="border-t border-graphite/10 bg-beige py-12"><div className="mx-auto max-w-6xl px-5">
          <h2 className="text-2xl font-semibold">Контакти</h2>
          <dl className="mt-5 grid gap-4 sm:grid-cols-2">{contacts.map(([k, v]) => <div key={k}><dt className="text-xs uppercase text-graphite/60">{k}</dt><dd>{v}</dd></div>)}</dl>
        </div></section>
      )}
    </>
  );
}
