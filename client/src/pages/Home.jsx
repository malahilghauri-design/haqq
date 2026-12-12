import { useLang, useStrings } from "../App.jsx";
import stats from "../../../content/statistics.json";
import { pick } from "../lib/helpers.js";
import { AdvocateGirl, GraduateGirl, HealthGirl, LawyerGirl } from "../components/Illustrations.jsx";

const ART = {
  health: <HealthGirl />,
  education: <GraduateGirl />,
  safety: <LawyerGirl />,
  advocacy: <AdvocateGirl />,
};

const TRACKS = [
  { id: "health", num: "01", hash: "#/health", labelKey: "navHealth",
    desc_en: "Period and health guide in your own language, and answers that show their source.",
    desc_ro: "Apni zubaan mein period aur health guide, aur jawab jo apna source dikhate hain.",
    desc_ur: "اپنی زبان میں ماہواری اور صحت کی رہنمائی، اور جواب جو اپنا ماخذ دکھاتے ہیں۔" },
  { id: "education", num: "02", hash: "#/education", labelKey: "navEducation",
    desc_en: "Scholarships for girls, free programmes, and how to stay in school.",
    desc_ro: "Larkiyon ke liye scholarships, muft programmes, aur school mein rehne ka tareeqa.",
    desc_ur: "لڑکیوں کے لیے اسکالرشپس، مفت پروگرام، اور اسکول میں رہنے کا طریقہ۔" },
  { id: "safety", num: "03", hash: "#/safety", labelKey: "navSafety",
    desc_en: "Helplines with one-tap calling, your laws in plain language, and what to do if harassed.",
    desc_ro: "One-tap calling wali helplines, aasan zubaan mein aap ke qawaneen, aur harassment ho to kya karen.",
    desc_ur: "ایک ٹیپ کال والی ہیلپ لائنز، آسان زبان میں آپ کے قوانین، اور ہراسانی ہو تو کیا کریں۔" },
  { id: "advocacy", num: "04", hash: "#/advocacy", labelKey: "navAdvocacy",
    desc_en: "Verified facts to share, the child-marriage law in your province, and your rights in Islam.",
    desc_ro: "Share karne ke liye tasdeeq shuda facts, aap ke sube mein child-marriage qanoon, aur Islam mein aap ke huqooq.",
    desc_ur: "شیئر کرنے کے لیے تصدیق شدہ حقائق، آپ کے صوبے میں چائلڈ میرج قانون، اور اسلام میں آپ کے حقوق۔" },
];

export default function Home() {
  const lang = useLang();
  const t = useStrings();
  const featured = stats.statistics.slice(0, 6);
  return (
    <div>
      <section className="hero">
        <div className="hero-inner">
          <div className="hero-text">
            <img className="hero-logo" src="/logo.svg" alt="Haqq logo" />
            <p className="hero-tag">{t.tagline}</p>
            <p className="hero-intro">{t.homeIntro}</p>
            <hr className="gold-rule" />
          </div>
          <div className="hero-art">
            <AdvocateGirl />
          </div>
        </div>
      </section>

      <h2>{t.navHome}</h2>
      <div className="tracks">
        {TRACKS.map((tr) => (
          <a key={tr.id} className="track-card" href={tr.hash}>
            <div className={`track-art track-art-${tr.id}`}>{ART[tr.id]}</div>
            <div className="track-body">
              <span className="track-num">{tr.num}</span>
              <h3>{t[tr.labelKey]}</h3>
              <p>{pick(tr, "desc", lang)}</p>
            </div>
          </a>
        ))}
      </div>

      <h2>{t.homeStatsTitle}</h2>
      <div className="stat-strip">
        {featured.map((s) => (
          <div className="stat-card" key={s.id}>
            <div className="stat-value">{s.value}</div>
            <p>{pick(s, "text", lang)}</p>
            <span className="source">{t.sourceLabel}: {s.source}</span>
          </div>
        ))}
      </div>
      <p style={{ marginTop: 16 }}>
        <a href="#/advocacy">{t.factCardsTitle} →</a>
      </p>
    </div>
  );
}
