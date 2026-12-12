// App lock: an optional PIN lock a girl can set on her own device.
// Local only. Only a SHA-256 hash of the PIN is stored, in the
// browser's localStorage under "haqq-pin-hash". The PIN itself is
// never stored, never sent to the server, and never logged.
// The lock screen is deliberately plain and generic (no Haqq branding,
// no pink, no name), like the existing NotesScreen.
import { useState } from "react";
import { useStrings } from "../App.jsx";

export const PIN_STORAGE_KEY = "haqq-pin-hash";

export function hasPinLock() {
  try {
    return Boolean(localStorage.getItem(PIN_STORAGE_KEY));
  } catch {
    return false;
  }
}

export function isValidPin(pin) {
  return /^\d{4,6}$/.test(pin);
}

async function sha256Hex(text) {
  const data = new TextEncoder().encode(text);
  const digest = await crypto.subtle.digest("SHA-256", data);
  return [...new Uint8Array(digest)]
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

export async function setPinLock(pin) {
  const hash = await sha256Hex(pin);
  localStorage.setItem(PIN_STORAGE_KEY, hash);
}

export async function verifyPinLock(pin) {
  let stored = null;
  try {
    stored = localStorage.getItem(PIN_STORAGE_KEY);
  } catch {
    return false;
  }
  if (!stored) return false;
  return (await sha256Hex(pin)) === stored;
}

export function removePinLock() {
  try {
    localStorage.removeItem(PIN_STORAGE_KEY);
  } catch {
    // Storage unavailable: nothing to remove.
  }
}

// Setup panel shown inside the unlocked app. Lets her set a PIN or,
// if one is already set, remove it.
export function LockSetup({ onClose }) {
  const t = useStrings();
  const [pin, setPin] = useState("");
  const [message, setMessage] = useState("");
  const [saved, setSaved] = useState(false);
  const [locked, setLocked] = useState(() => hasPinLock());

  async function save() {
    if (!isValidPin(pin)) {
      setMessage(t.appLockInvalid);
      return;
    }
    await setPinLock(pin);
    setPin("");
    setSaved(true);
    setLocked(true);
    setMessage(t.appLockSaved);
  }

  function remove() {
    removePinLock();
    setLocked(false);
    setSaved(false);
    setMessage("");
  }

  return (
    <div className="lock-overlay" role="dialog" aria-label={t.appLockSet}>
      <div className="lock-panel">
        <h2>{t.appLockSet}</h2>
        <label htmlFor="lock-pin" style={{ fontSize: 13, color: "var(--muted)" }}>
          {t.appLockTitle}
        </label>
        <input
          id="lock-pin"
          type="password"
          inputMode="numeric"
          autoComplete="off"
          maxLength={6}
          value={pin}
          onChange={(e) => { setPin(e.target.value.replace(/\D/g, "")); setMessage(""); setSaved(false); }}
          onKeyDown={(e) => { if (e.key === "Enter") save(); }}
          placeholder="••••"
          aria-label={t.appLockTitle}
        />
        {message && <p className={saved ? "lock-saved" : "lock-error"}>{message}</p>}
        <div className="lock-actions">
          <button className="btn-solid" onClick={save}>{t.appLockSave}</button>
          <button className="btn" onClick={onClose}>{t.assistantClose}</button>
        </div>
        {locked && (
          <p style={{ marginTop: 16 }}>
            <button className="lock-remove" onClick={remove}>{t.appLockRemove}</button>
          </p>
        )}
      </div>
    </div>
  );
}

// Plain generic passcode screen shown when the app opens with a lock
// set. No branding, no pink, no name. Quick exit still goes to the
// plain notes screen.
export default function AppLock({ onUnlock, onQuickExit }) {
  const t = useStrings();
  const [pin, setPin] = useState("");
  const [wrong, setWrong] = useState(false);

  async function submit() {
    if (await verifyPinLock(pin)) {
      onUnlock();
    } else {
      setWrong(true);
      setPin("");
    }
  }

  function remove() {
    removePinLock();
    onUnlock();
  }

  return (
    <div className="notes-screen lock-screen">
      <h1>{t.appLockTitle}</h1>
      <p>{t.appLockEnter}</p>
      <input
        type="password"
        inputMode="numeric"
        autoComplete="off"
        maxLength={6}
        value={pin}
        onChange={(e) => { setPin(e.target.value.replace(/\D/g, "")); setWrong(false); }}
        onKeyDown={(e) => { if (e.key === "Enter") submit(); }}
        placeholder="••••"
        aria-label={t.appLockTitle}
        autoFocus
      />
      {wrong && <p className="lock-error">{t.appLockWrong}</p>}
      <div style={{ marginTop: 12 }}>
        <button onClick={submit}>{t.appLockTitle}</button>{" "}
        <button onClick={onQuickExit}>{t.quickExit}</button>
      </div>
      <p style={{ marginTop: 24 }}>
        <button className="notes-back" onClick={remove}>{t.appLockRemove}</button>
      </p>
    </div>
  );
}
