import { Link } from "react-router-dom";
import ProductCard from "../components/ProductCard";
import AvrScheme from "../components/AvrScheme";
import Reveal from "../components/Reveal";
import { useCategories, useProducts, useSettings } from "../lib/api";

const HOW = [
  ["Основной ввод в норме", "Нагрузка питается от основного источника, резервный ждёт."],
  ["Основной ввод пропал", "Автоматика фиксирует отсутствие напряжения."],
  ["Переключение на резерв", "Нагрузка автоматически переходит на резервный источник."],
];
const WHY = [
  ["Изготовление по вашему ТЗ", "Щит собирается под вашу задачу, а не берётся «с полки»."],
  ["Один мастер", "Заказ ведёт один человек: вы общаетесь напрямую, без цепочки менеджеров."],
  ["Честные сроки", "Срок называется после уточнения задачи. Мы не обещаем того, что не можем подтвердить."],
  ["Проверка специалистом", "Итоговые технические решения определяет и проверяет квалифицированный специалист."],
];
const STEPS = ["Вы описываете задачу", "Мастер уточняет требования", "Согласование предложения", "Изготовление", "Передача заказа"];
const FAQ: [string, string][] = [
  ["Вы подбираете оборудование автоматически?", "Нет. Мы собираем исходные требования, а решения и подбор аппаратов определяет и проверяет специалист."],
  ["Какие сроки изготовления?", "Работает один мастер, поэтому срок согласуется индивидуально после уточнения задачи."],
  ["Можно ли заказать без регистрации?", "Да. Регистрация нужна только для просмотра истории заказов."],
  ["Можно ли заказать щит, которого нет в каталоге?", "Да. Опишите задачу в форме заявки, и мастер свяжется с вами."],
];

export default function Home() {
  const { data: popular } = useProducts({ popular: true });
  const { data: cats } = useCategories();
  const { data: s } = useSettings();
  const others = (cats ?? []).filter((c) => !c.parent_id && c.slug !== "avr");
  const contacts = [["Телефон", s?.company_phone], ["Email", s?.company_email], ["Адрес", s?.company_address], ["График", s?.company_hours]].filter(([, v]) => v);

  return (
    <>
      <section className="grid-bg relative overflow-hidden">
        <div className="pointer-events-none absolute -top-32 left-1/2 h-96 w-96 -translate-x-1/2 rounded-full bg-sage/10 blur-3xl" />
        <div className="relative mx-auto grid max-w-6xl items-center gap-12 px-5 py-20 lg:grid-cols-2">
          <div>
            <p className="text-sm uppercase tracking-widest text-sage">Автоматический ввод резерва</p>
            <h1 className="mt-4 text-4xl font-semibold leading-tight md:text-5xl">Изготовление АВР-щитов по вашему техническому заданию</h1>
            <p className="mt-5 max-w-lg text-graphite/75">Мастерская специализируется на АВР-щитах. Также изготавливаем распределительные, вводные щиты и щиты управления под заказ.</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link to="/catalog?cat=avr" className="btn btn-dark">Смотреть АВР-щиты</Link>
              <Link to="/custom-order" className="btn btn-line">Заказать изготовление</Link>
              <Link to="/configurator" className="btn btn-line">Собрать техзадание</Link>
            </div>
            <ul className="mt-8 flex flex-wrap gap-2 text-xs">
              {["Проектирование по ТЗ", "Один мастер", "Сроки согласуются лично"].map((t) => <li key={t} className="rounded-full border border-graphite/15 px-3 py-1.5 text-graphite/70">{t}</li>)}
            </ul>
          </div>
          <AvrScheme />
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-5 py-16">
        <Reveal><h2 className="text-2xl font-semibold">Как работает АВР</h2>
          <p className="mt-2 max-w-2xl text-sm text-graphite/70">Принцип в общих чертах. Конкретное решение зависит от вашей задачи и определяется специалистом.</p></Reveal>
        <div className="mt-8 grid gap-4 md:grid-cols-3">
          {HOW.map(([t, d], i) => (
            <Reveal key={t} delay={i * 100}><div className="h-full rounded-xl border border-graphite/10 bg-beige p-5 transition hover:border-sage/60">
              <span className="text-3xl font-semibold text-sage/80">0{i + 1}</span><h3 className="mt-3 font-medium">{t}</h3><p className="mt-2 text-sm text-graphite/70">{d}</p></div></Reveal>))}
        </div>
      </section>

      {!!popular?.length && (
        <section className="mx-auto max-w-6xl px-5 pb-16">
          <Reveal><div className="flex items-end justify-between"><h2 className="text-2xl font-semibold">Популярные модели АВР</h2>
            <Link to="/catalog?cat=avr" className="text-sm text-sage hover:underline">Весь каталог →</Link></div></Reveal>
          <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{popular.map((p, i) => <Reveal key={p.id} delay={i * 80}><ProductCard p={p} /></Reveal>)}</div>
        </section>
      )}

      {!!others.length && (
        <section className="border-y border-graphite/10 bg-beige/60 py-14"><div className="mx-auto max-w-6xl px-5">
          <Reveal><h2 className="text-2xl font-semibold">Другие электрические щиты</h2></Reveal>
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {others.map((c, i) => (
              <Reveal key={c.id} delay={i * 80}><Link to={`/catalog?cat=${c.slug}`} className="group block h-full rounded-lg border border-graphite/10 bg-milk p-5 transition hover:-translate-y-1 hover:border-sage">
                <h3 className="font-medium">{c.name} <span className="inline-block text-sage transition group-hover:translate-x-1">→</span></h3>
                {c.description && <p className="mt-2 text-sm text-graphite/70">{c.description}</p>}</Link></Reveal>))}
          </div></div></section>
      )}

      <section className="mx-auto max-w-6xl px-5 py-16">
        <Reveal><h2 className="text-2xl font-semibold">Почему мастерская</h2></Reveal>
        <div className="mt-8 grid gap-4 sm:grid-cols-2">
          {WHY.map(([t, d], i) => <Reveal key={t} delay={i * 80}><div className="flex h-full gap-4 rounded-xl border border-graphite/10 p-5 transition hover:bg-beige">
            <span className="mt-1 h-2 w-2 flex-none rounded-full bg-sage" /><div><h3 className="font-medium">{t}</h3><p className="mt-1 text-sm text-graphite/70">{d}</p></div></div></Reveal>)}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-5 pb-16">
        <Reveal><h2 className="text-2xl font-semibold">Как проходит изготовление</h2></Reveal>
        <ol className="mt-6 grid gap-3 md:grid-cols-5">
          {STEPS.map((t, i) => <Reveal key={t} delay={i * 70}><li className="h-full rounded-lg border border-graphite/10 p-4 text-sm transition hover:border-sage"><span className="text-sage">0{i + 1}</span><p className="mt-2">{t}</p></li></Reveal>)}
        </ol>
      </section>

      <section className="mx-auto max-w-3xl px-5 pb-16">
        <Reveal><h2 className="text-2xl font-semibold">Частые вопросы</h2></Reveal>
        <div className="mt-6 divide-y divide-graphite/10 border-y border-graphite/10">
          {FAQ.map(([q, a]) => <details key={q} className="group py-4"><summary className="flex cursor-pointer list-none items-center justify-between font-medium">{q}<span className="ml-4 text-sage transition group-open:rotate-45">+</span></summary><p className="mt-2 text-sm text-graphite/75">{a}</p></details>)}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-5 pb-16"><Reveal>
        <div className="rounded-2xl border border-sage/30 bg-beige p-8 text-center shadow-[0_0_60px_-25px_rgba(245,165,36,.5)]">
          <h2 className="text-2xl font-semibold">Расскажите о задаче</h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-graphite/70">Опишите, что нужно запитать и от каких источников. Мастер свяжется с вами и уточнит детали.</p>
          <Link to="/custom-order" className="btn btn-dark mt-6">Заказать изготовление</Link></div></Reveal></section>

      {!!contacts.length && (
        <section className="border-t border-graphite/10 bg-beige py-12"><div className="mx-auto max-w-6xl px-5">
          <h2 className="text-2xl font-semibold">Контакты</h2>
          <dl className="mt-5 grid gap-4 sm:grid-cols-2">{contacts.map(([k, v]) => <div key={k}><dt className="text-xs uppercase text-graphite/60">{k}</dt><dd>{v}</dd></div>)}</dl>
        </div></section>
      )}
    </>
  );
}
