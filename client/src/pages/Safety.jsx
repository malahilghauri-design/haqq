import { useMemo, useState } from "react";
import { useLang, useStrings } from "../App.jsx";
import helplines from "../../../content/helplines.json";
import laws from "../../../content/laws.json";
import { pick, telHref } from "../lib/helpers.js";
import { LawyerGirl } from "../components/Illustrations.jsx";

function LawCards({ items, lang, t }) {
  return items.map((law) => (
    <div className="card" key={law.id}>
      <span className="pill">{pick(law, "ref", lang)}</span>
      <h3>{pick(law, "title", lang)}</h3>
      <p>{pick(law, "text", lang)}</p>
      <span className="source">{t.sourceLabel}: {law.source}</span>
    </div>
  ));
}

export default function Safety() {
  const lang = useLang();
  const t = useStrings();
  const [province, setProvince] = useState("all");

  const provinces = useMemo(() => {
    const seen = [...new Set(helplines.helplines.map((h) => h.province))];
    return seen;
  }, []);

  const shown = helplines.helplines.filter(
    (h) => province === "all" || h.province === province
  );

  return (
    <div>
      <section className="page-hero page-hero-safety">
        <div className="page-hero-text">
          <p className="eyebrow">03</p>
          <h1>{t.safetyTitle}</h1>
          <p className="section-lead">{t.safetyIntro}</p>
        </div>
        <div className="page-hero-art">
          <LawyerGirl />
        </div>
      </section>

      <h2>{t.helplinesTitle}</h2>
      <div className="filter-row">
        <select value={province} onChange={(e) => setProvince(e.target.value)} aria-label="Province">
          <option value="all">{t.allProvinces}</option>
          {provinces.map((p) => <option key={p} value={p}>{p}</option>)}
        </select>
      </div>
      <div className="fact-grid">
        {shown.map((h) => (
          <div className="fact-card" key={h.id}>
            <span className="pill">{h.province}</span>
            <h3>{pick(h, "name", lang)}</h3>
            {h.org_en !== h.name_en && <p className="meta">{h.org_en}</p>}
            <p className="meta">{pick(h, "hours", lang)}</p>
            <a className="call-btn" href={telHref(h.tel)}>
              {t.call}: {h.number}
            </a>
          </div>
        ))}
      </div>

      <h2>{t.harassedTitle}</h2>
      <ol className="steps">
        {laws.harassmentSteps.map((s) => (
          <li key={s.step}>{pick(s, "text", lang)}</li>
        ))}
      </ol>

      <h2>{t.lawsTitle}</h2>
      <h3>{t.constitutionTitle}</h3>
      <LawCards items={laws.constitution} lang={lang} t={t} />
      <h3>{t.penalTitle}</h3>
      <LawCards items={laws.penalCode} lang={lang} t={t} />
      <h3>{t.otherLawsTitle}</h3>
      <LawCards items={laws.otherLaws} lang={lang} t={t} />
    </div>
  );
}
