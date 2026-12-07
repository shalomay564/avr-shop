import { Link } from "react-router-dom";
import ProductCard from "../components/ProductCard";
import PanelArt from "../components/PanelArt";
import { useCategories, useProducts, useSettings } from "../lib/api";

const STEPS = ["Вы описываете задачу", "Мастер уточняет требования", "Согласование предложения", "Изготовление", "Передача заказа"];
const FAQ: [string, string][] = [
  ["Вы подбираете оборудование автоматически?", "Нет. Мы собираем исходные требования, а решения и подбор аппаратов определяет и проверяет специалист."],
  ["Какие сроки изготовления?", "Работает один мастер, поэтому срок согласуется индивидуально после уточнения задачи."],
  ["Можно ли заказать без регистрации?", "Да. Регистрация нужна только для просмотра истории заказов."],
];

export default function Home() {
  const { data: popular } = useProducts({ popular: true });
  const { data: cats } = useCategories();
  const { data: s } = useSettings();
  const others = (cats ?? []).filter((c) => !c.parent_id && c.slug !== "avr");
  const contacts = [["Телефон", s?.company_phone], ["Email", s?.company_email], ["Адрес", s?.company_address], ["График", s?.company_hours]].filter(([, v]) => v);

  return (
    <>
      <section className="mx-auto grid max-w-6xl items-center gap-10 px-5 py-20 md:grid-cols-2">
        <div>
          <p className="text-sm uppercase tracking-widest text-sage">Автоматический ввод резерва</p>
          <h1 className="mt-4 text-4xl font-semibold leading-tight md:text-5xl">Изготовление АВР-щитов по вашему техническому заданию</h1>
          <p className="mt-5 max-w-lg text-graphite/75">Мастерская специализируется на АВР-щитах. Также изготавливаем распределительные, вводные щиты и щиты управления под заказ.</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link to="/catalog" className="btn btn-dark">Смотреть АВР-щиты</Link>
            <Link to="/custom-order" className="btn btn-line">Заказать изготовление</Link>
          </div>
        </div>
        <div className="flex justify-center rounded-2xl bg-beige p-10"><PanelArt className="w-full max-w-xs" /></div>
      </section>

      {!!popular?.length && (
        <section className="mx-auto max-w-6xl px-5 py-12">
          <h2 className="text-2xl font-semibold">Популярные модели АВР</h2>
          <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{popular.map((p) => <ProductCard key={p.id} p={p} />)}</div>
        </section>
      )}

      {!!others.length && (
        <section className="bg-beige/60 py-12"><div className="mx-auto max-w-6xl px-5">
          <h2 className="text-2xl font-semibold">Другие электрические щиты</h2>
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {others.map((c) => (
              <Link key={c.id} to={`/catalog?cat=${c.slug}`} className="rounded-lg border border-graphite/10 bg-milk p-5 hover:border-sage">
                <h3 className="font-medium">{c.name}</h3>{c.description && <p className="mt-2 text-sm text-graphite/70">{c.description}</p>}
              </Link>))}
          </div></div></section>
      )}

      <section className="mx-auto max-w-6xl px-5 py-14">
        <h2 className="text-2xl font-semibold">Как проходит изготовление</h2>
        <ol className="mt-6 grid gap-4 md:grid-cols-5">
          {STEPS.map((t, i) => <li key={t} className="rounded-lg border border-graphite/10 p-4 text-sm"><span className="text-sage">0{i + 1}</span><p className="mt-2">{t}</p></li>)}
        </ol>
      </section>

      <section className="mx-auto max-w-3xl px-5 pb-14">
        <h2 className="text-2xl font-semibold">Частые вопросы</h2>
        <div className="mt-6 divide-y divide-graphite/10 border-y border-graphite/10">
          {FAQ.map(([q, a]) => <details key={q} className="py-4"><summary className="cursor-pointer font-medium">{q}</summary><p className="mt-2 text-sm text-graphite/75">{a}</p></details>)}
        </div>
      </section>

      {!!contacts.length && (
        <section className="bg-graphite py-12 text-milk"><div className="mx-auto max-w-6xl px-5">
          <h2 className="text-2xl font-semibold">Контакты</h2>
          <dl className="mt-5 grid gap-4 sm:grid-cols-2">{contacts.map(([k, v]) => <div key={k}><dt className="text-xs uppercase text-milk/60">{k}</dt><dd>{v}</dd></div>)}</dl>
        </div></section>
      )}
    </>
  );
}
