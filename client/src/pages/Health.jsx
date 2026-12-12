import { useEffect, useMemo, useState } from "react";
import { useLang, useStrings } from "../App.jsx";
import health from "../../../content/health.json";
import { buildIndex, answerQuestion } from "../lib/retrieval.js";
import { pick } from "../lib/helpers.js";
import { HealthGirl } from "../components/Illustrations.jsx";

export default function Health() {
  const lang = useLang();
  const t = useStrings();
  const [question, setQuestion] = useState("");
  const [result, setResult] = useState(null);
  const [asked, setAsked] = useState(false);

  const index = useMemo(() => buildIndex(health), []);

  // Deep link: #/health?q=How%20long%20is... asks the question on load,
  // so a cited answer can be linked and screenshotted directly.
  useEffect(() => {
    const m = (window.location.hash || "").match(/q=([^&]+)/);
    if (m) {
      const query = decodeURIComponent(m[1]);
      setQuestion(query);
      setAsked(true);
      setResult(answerQuestion(index, query, lang));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function ask(q) {
    const query = (q ?? question).trim();
    if (!query) return;
    setAsked(true);
    setResult(answerQuestion(index, query, lang));
  }

  return (
    <div>
      <section className="page-hero page-hero-health">
        <div className="page-hero-text">
          <p className="eyebrow">01</p>
          <h1>{t.healthTitle}</h1>
          <p className="section-lead">{t.healthIntro}</p>
        </div>
        <div className="page-hero-art">
          <HealthGirl />
        </div>
      </section>

      <h2>{t.askTitle}</h2>
      <div className="qa-box">
        <div className="qa-row">
          <input
            type="text"
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            onKeyDown={(e) => { if (e.key === "Enter") ask(); }}
            placeholder={t.askPlaceholder}
            aria-label={t.askTitle}
          />
          <button className="btn-solid" onClick={() => ask()}>{t.askButton}</button>
        </div>
        <p style={{ marginTop: 14, marginBottom: 8 }}>{t.tryThese}:</p>
        <div>
          {health.qa.map((q) => (
            <button key={q.id} className="chip" onClick={() => { setQuestion(pick(q, "question", lang)); ask(pick(q, "question", lang)); }}>
              {pick(q, "question", lang)}
            </button>
          ))}
        </div>
        {asked && result && (
          <div className="qa-answer">
            <p>{result.answer}</p>
            <span className="source">{t.sourceLabel}: {result.source}</span>
          </div>
        )}
        {asked && !result && (
          <div className="qa-answer">
            <p>{t.askRefusal}</p>
          </div>
        )}
      </div>

      <h2>{t.healthTitle}</h2>
      {health.topics.map((topic) => (
        <div className="card" key={topic.id}>
          <h3>{pick(topic, "title", lang)}</h3>
          <p>{pick(topic, "body", lang)}</p>
          <span className="source">{t.sourceLabel}: {topic.source}</span>
        </div>
      ))}
      <p className="source">{t.disclaimer}</p>
    </div>
  );
}
