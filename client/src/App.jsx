import { useEffect, useMemo, useState, createContext, useContext } from "react";
import strings from "../../content/strings.json";
import Home from "./pages/Home.jsx";
import Health from "./pages/Health.jsx";
import Education from "./pages/Education.jsx";
import Safety from "./pages/Safety.jsx";
import Advocacy from "./pages/Advocacy.jsx";
import { LANGUAGES } from "./lib/helpers.js";
import Assistant from "./components/Assistant.jsx";
import AppLock, { LockSetup, hasPinLock } from "./components/AppLock.jsx";
import "./index.css";

export const LangContext = createContext("en");
export function useLang() {
  return useContext(LangContext);
}
export function useStrings() {
  const lang = useLang();
  return strings[lang] || strings.en;
}

const ROUTES = [
  { hash: "#/", id: "home", labelKey: "navHome" },
  { hash: "#/health", id: "health", labelKey: "navHealth" },
  { hash: "#/education", id: "education", labelKey: "navEducation" },
  { hash: "#/safety", id: "safety", labelKey: "navSafety" },
  { hash: "#/advocacy", id: "advocacy", labelKey: "navAdvocacy" },
];

function routeFromHash() {
  const h = (window.location.hash || "#/").split("?")[0];
  const found = ROUTES.find((r) => r.hash === h);
  return found ? found.id : "home";
}

// Plain generic notes screen. Used by discreet mode and by quick exit.
// No Haqq branding, no colours, nothing that identifies the app.
function NotesScreen({ showBack, onBack }) {
  const [note, setNote] = useState(() => localStorage.getItem("haqq-note") || "");
  return (
    <div className="notes-screen">
      <h1>Notes</h1>
      <p>Shopping list, reminders, ideas.</p>
      <ul className="plain-list">
        <li>Buy groceries: rice, lentils, tea, soap</li>
        <li>Call Ammi about Sunday lunch</li>
        <li>Finish homework before 7pm</li>
      </ul>
      <textarea
        value={note}
        onChange={(e) => setNote(e.target.value)}
        placeholder="Write a note..."
        aria-label="Notes"
      />
      <div style={{ marginTop: 12 }}>
        <button onClick={() => localStorage.setItem("haqq-note", note)}>Save</button>{" "}
        <button onClick={() => { setNote(""); localStorage.removeItem("haqq-note"); }}>Clear</button>
      </div>
      {showBack && (
        <p style={{ marginTop: 24 }}>
          <button className="notes-back" onClick={onBack}>Back to Haqq</button>
        </p>
      )}
    </div>
  );
}

export default function App() {
  // Deep link: #/health?lang=ro or #/?lang=ur preselects a language.
  const [lang, setLang] = useState(() => {
    const m = (window.location.hash || "").match(/lang=(en|ro|ur)/);
    return m ? m[1] : "en";
  });
  const [route, setRoute] = useState(routeFromHash());
  // view: "app" | "notes". quickExit hides the way back; discreet keeps it.
  // The notes screen is also reachable directly at #/notes.
  const [view, setView] = useState(() => (window.location.hash || "").startsWith("#/notes") ? "notes" : "app");
  const [quickExited, setQuickExited] = useState(() => (window.location.hash || "").startsWith("#/notes"));
  // App lock: if a PIN hash is stored on this device, the app opens
  // on the plain passcode screen until the correct PIN is entered.
  const [locked, setLocked] = useState(() => hasPinLock());
  const [showLockSetup, setShowLockSetup] = useState(false);

  useEffect(() => {
    const onHash = () => setRoute(routeFromHash());
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, []);

  const t = useMemo(() => strings[lang] || strings.en, [lang]);
  const dir = lang === "ur" ? "rtl" : "ltr";

  if (view === "notes") {
    return (
      <NotesScreen
        showBack={!quickExited}
        onBack={() => { setView("app"); setQuickExited(false); window.location.hash = "#/"; }}
      />
    );
  }

  // Locked: plain generic passcode screen, no Haqq branding.
  if (locked) {
    return (
      <LangContext.Provider value={lang}>
        <div dir={dir}>
          <AppLock
            onUnlock={() => setLocked(false)}
            onQuickExit={() => { setQuickExited(true); setView("notes"); window.location.hash = "#/notes"; }}
          />
        </div>
      </LangContext.Provider>
    );
  }

  return (
    <LangContext.Provider value={lang}>
      <div className="app" dir={dir}>
        <div className="emergency-bar">
          {t.emergency} | <a href="tel:15">15</a> | <a href="tel:1122">1122</a>
        </div>
        <header className="topbar">
          <a className="brand" href="#/">
            <img src="/mark.svg" alt="Haqq mark" />
            <span className="brand-name">HAQQ</span>
            <span className="brand-urdu">حق</span>
          </a>
          <nav className="nav" aria-label="Main">
            {ROUTES.map((r) => (
              <a key={r.id} href={r.hash} className={route === r.id ? "active" : ""}>
                {t[r.labelKey]}
              </a>
            ))}
          </nav>
          <div className="top-actions">
            <label htmlFor="lang" style={{ fontSize: 13, color: "var(--muted)" }}>{t.language}</label>
            <select
              id="lang"
              className="lang-select"
              value={lang}
              onChange={(e) => setLang(e.target.value)}
            >
              {LANGUAGES.map((l) => (
                <option key={l.code} value={l.code}>{l.label}</option>
              ))}
            </select>
            <button className="btn" onClick={() => setShowLockSetup(true)}>
              {t.appLockLock}
            </button>
            <button className="btn" onClick={() => { setQuickExited(false); setView("notes"); }}>
              {t.discreet}
            </button>
            <button
              className="btn btn-danger"
              onClick={() => { setQuickExited(true); setView("notes"); window.location.hash = "#/notes"; }}
            >
              {t.quickExit}
            </button>
          </div>
        </header>

        {showLockSetup && <LockSetup onClose={() => setShowLockSetup(false)} />}

        <main className="main">
          {route === "home" && <Home />}
          {route === "health" && <Health />}
          {route === "education" && <Education />}
          {route === "safety" && <Safety />}
          {route === "advocacy" && <Advocacy />}
        </main>

        <footer className="footer">
          <hr className="gold-rule" />
          <p>HAQQ حق | {t.tagline}</p>
          <p>{t.disclaimer}</p>
          <p>{t.offlineNote}</p>
        </footer>
        <Assistant />
      </div>
    </LangContext.Provider>
  );
}
