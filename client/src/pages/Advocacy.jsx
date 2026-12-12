import { useEffect, useState } from "react";
import { useLang, useStrings } from "../App.jsx";
import stats from "../../../content/statistics.json";
import laws from "../../../content/laws.json";
import islamic from "../../../content/islamic-rights.json";
import { getChildMarriageLaw, listProvinces } from "../lib/lawChecker.js";
import { pick } from "../lib/helpers.js";
import { AdvocateGirl } from "../components/Illustrations.jsx";

const NOTE_KEY = "haqq-barrier-note";

export default function Advocacy() {
  const lang = useLang();
  const t = useStrings();
  const [provinceId, setProvinceId] = useState("");

  // Deep link: #/advocacy?province=cm-punjab preselects a province,
  // so the law checker result can be linked and screenshotted directly.
  useEffect(() => {
    const match = (window.location.hash || "").match(/province=([a-z-]+)/);
    if (match) setProvinceId(match[1]);
  }, []);
  const [copiedId, setCopiedId] = useState("");
  const [note, setNote] = useState(() => {
    try { return localStorage.getItem(NOTE_KEY) || ""; } catch { return ""; }
  });
  const [saved, setSaved] = useState(() => {
    try { return !!localStorage.getItem(NOTE_KEY); } catch { return false; }
  });

  const law = provinceId ? getChildMarriageLaw(laws, provinceId) : null;

  async function shareFact(stat) {
    const text = `${pick(stat, "text", lang)} (${t.sourceLabel}: ${stat.source})`;
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(stat.id);
      setTimeout(() => setCopiedId(""), 2000);
    } catch {
      setCopiedId(stat.id);
    }
  }

  function saveNote() {
    try {
      if (note.trim()) {
        localStorage.setItem(NOTE_KEY, note);
        setSaved(true);
      } else {
        localStorage.removeItem(NOTE_KEY);
        setSaved(false);
      }
    } catch { /* private mode: keep the note only on screen */ }
  }

  function deleteNote() {
    try { localStorage.removeItem(NOTE_KEY); } catch { /* ignore */ }
    setNote("");
    setSaved(false);
  }

  return (
    <div>
      <section className="page-hero page-hero-advocacy">
        <div className="page-hero-text">
          <p className="eyebrow">04</p>
          <h1>{t.advocacyTitle}</h1>
          <p className="section-lead">{t.advocacyIntro}</p>
        </div>
        <div className="page-hero-art">
          <AdvocateGirl />
        </div>
      </section>

      <h2>{t.factCardsTitle}</h2>
      <div className="fact-grid">
        {stats.statistics.map((s) => (
          <div className="fact-card" key={s.id}>
            <div className="stat-value">{s.value}</div>
            <p>{pick(s, "text", lang)}</p>
            <span className="source">{t.sourceLabel}: {s.source}</span>
            <div>
              <button className="btn-solid" style={{ marginTop: 12 }} onClick={() => shareFact(s)}>
                {copiedId === s.id ? t.copied : t.shareFact}
              </button>
            </div>
          </div>
        ))}
      </div>

      <h2>{t.lawCheckerTitle}</h2>
      <p className="section-lead">{t.lawCheckerIntro}</p>
      <div className="checker">
        <label htmlFor="province" style={{ display: "block", marginBottom: 8, fontWeight: 600 }}>
          {t.pickProvince}
        </label>
        <select id="province" value={provinceId} onChange={(e) => setProvinceId(e.target.value)}>
          <option value="">{t.pickProvince}</option>
          {listProvinces(laws).map((p) => (
            <option key={p.id} value={p.id}>{pick(p, "province", lang)}</option>
          ))}
        </select>
        {law && (
          <div style={{ marginTop: 18 }}>
            <h3>{pick({ province_en: law.province_en, province_ro: law.province_en, province_ur: law.province_en }, "province", lang)}</h3>
            {law.verified ? (
              <>
                <p className="meta"><strong>{t.minAge}:</strong></p>
                <p><span className="age-big">{law.minAgeFemale}</span> <span>{t.female}</span>
                {"  "}·{"  "}<span className="age-big">{law.minAgeMale}</span> <span>{t.male}</span></p>
                <p className="meta"><strong>{t.law}:</strong> {law.law_en} ({law.section_en})</p>
                <p className="meta"><strong>{t.penalty}:</strong> {law.penalty_en}</p>
                <p className="source">{t.sourceLabel}: {law.source}</p>
              </>
            ) : (
              <div className="warning">
                <p><strong>{t.notVerified}</strong></p>
                <p>{law.penalty_en}</p>
              </div>
            )}
          </div>
        )}
      </div>

      <h2>{t.islamicTitle}</h2>
      {islamic.sections.map((sec) => (
        <div className="card" key={sec.id}>
          <h3>{pick(sec, "title", lang)}</h3>
          <ul>
            {sec.items.map((item, i) => (
              <li key={i}>
                <strong>{item.ref}:</strong> {pick(item, "text", lang)}
              </li>
            ))}
          </ul>
        </div>
      ))}
      <div className="card">
        <h3>{pick(islamic.asmaNote, "title", lang)}</h3>
        <p>{pick(islamic.asmaNote, "text", lang)}</p>
      </div>

      <h2>{t.reportTitle}</h2>
      <div className="card report-box">
        <p>{t.reportIntro}</p>
        <textarea
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder={t.reportPlaceholder}
          aria-label={t.reportTitle}
        />
        <div style={{ marginTop: 12, display: "flex", gap: 10, flexWrap: "wrap" }}>
          <button className="btn-solid" onClick={saveNote}>{t.reportSave}</button>
          {saved && <button className="btn" style={{ color: "var(--pink-deep)", borderColor: "var(--pink-deep)" }} onClick={deleteNote}>{t.reportDelete}</button>}
        </div>
        {saved && <p className="saved-note">{t.reportSaved}</p>}
        {!saved && !note && <p className="meta">{t.reportEmpty}</p>}
      </div>
    </div>
  );
}
