import { useMemo, useState } from "react";
import { useLang, useStrings } from "../App.jsx";
import edu from "../../../content/education.json";
import { pick } from "../lib/helpers.js";
import { GraduateGirl } from "../components/Illustrations.jsx";

export default function Education() {
  const lang = useLang();
  const t = useStrings();
  const [level, setLevel] = useState("all");
  const [query, setQuery] = useState("");

  const scholarships = useMemo(() => {
    return edu.scholarships.filter((s) => {
      const text = [s.name_en, s.fields_en, s.level_en].join(" ").toLowerCase();
      if (query && !text.includes(query.toLowerCase())) return false;
      if (level === "bachelor" && !/bachelor/i.test(s.level_en)) return false;
      if (level === "master" && !/master/i.test(s.level_en)) return false;
      return true;
    });
  }, [level, query]);

  return (
    <div>
      <section className="page-hero page-hero-education">
        <div className="page-hero-text">
          <p className="eyebrow">02</p>
          <h1>{t.eduTitle}</h1>
          <p className="section-lead">{t.eduIntro}</p>
        </div>
        <div className="page-hero-art">
          <GraduateGirl />
        </div>
      </section>

      <h2>{t.scholarshipsTitle}</h2>
      <div className="filter-row">
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search scholarships"
          aria-label="Search scholarships"
        />
        <select value={level} onChange={(e) => setLevel(e.target.value)} aria-label="Level">
          <option value="all">All levels</option>
          <option value="bachelor">Bachelor's</option>
          <option value="master">Master's / MPhil</option>
        </select>
      </div>
      {scholarships.map((s) => (
        <div className="card" key={s.id}>
          <h3>{pick(s, "name", lang)}</h3>
          <p className="meta">{pick(s, "funder", lang)}</p>
          <p className="meta"><strong>{t.level}:</strong> {pick(s, "level", lang)}</p>
          <p className="meta"><strong>{t.covers}:</strong> {pick(s, "covers", lang)}</p>
          <p className="meta"><strong>{t.fields}:</strong> {pick(s, "fields", lang)}</p>
          <p className="meta">{pick(s, "ielts", lang)}</p>
          <p className="meta"><strong>{t.status}:</strong> {pick(s, "status", lang)}</p>
          <p className="source">{t.sourceLabel}: {s.source}</p>
          {s.link ? (
            <a className="link-btn" href={s.link} target="_blank" rel="noreferrer">
              {pick(s, "linkLabel", lang)} ↗
            </a>
          ) : (
            <span className="link-btn">{pick(s, "linkLabel", lang)}</span>
          )}
        </div>
      ))}
      {scholarships.length === 0 && <p>No scholarships match this filter.</p>}

      <h2>{t.programsTitle}</h2>
      {edu.programs.map((p) => (
        <div className="card" key={p.id}>
          <h3>{pick(p, "name", lang)}</h3>
          <p className="meta">{pick(p, "org", lang)}</p>
          <p>{pick(p, "detail", lang)}</p>
          <p className="source">{t.sourceLabel}: {p.source}</p>
          {p.link ? (
            <a className="link-btn" href={p.link} target="_blank" rel="noreferrer">
              {pick(p, "linkLabel", lang)} ↗
            </a>
          ) : (
            <span className="link-btn">{pick(p, "linkLabel", lang)}</span>
          )}
        </div>
      ))}

      <h2>{t.pathsTitle}</h2>
      {edu.learningPaths.map((p) => (
        <div className="card" key={p.id}>
          <h3>{pick(p, "title", lang)}</h3>
          <ol>
            {(p[`steps_${lang}`] || p.steps_en).map((step, i) => <li key={i}>{step}</li>)}
          </ol>
        </div>
      ))}

      <h2>{t.stayTitle}</h2>
      <div className="card">
        <ul>
          {(edu.stayInSchool[`facts_${lang}`] || edu.stayInSchool.facts_en).map((f, i) => (
            <li key={i}>{f}</li>
          ))}
        </ul>
      </div>
      <h3>{t.pressureTitle}</h3>
      <div className="card">
        <ul>
          {(edu.stayInSchool[`pressure_${lang}`] || edu.stayInSchool.pressure_en).map((f, i) => (
            <li key={i}>{f}</li>
          ))}
        </ul>
      </div>
    </div>
  );
}
