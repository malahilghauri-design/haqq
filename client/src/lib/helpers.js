// Small helpers shared by the app and the tests.

export function pick(obj, key, lang) {
  if (!obj) return "";
  return obj[`${key}_${lang}`] || obj[`${key}_en`] || "";
}

// A tel: value is valid when it is only digits (short codes like 15
// and 1043 are fine) after stripping spaces and dashes.
export function isValidTel(tel) {
  if (typeof tel !== "string" || tel.length === 0) return false;
  return /^[0-9]+$/.test(tel.replace(/[\s-]/g, ""));
}

export function telHref(tel) {
  return `tel:${tel}`;
}

export const LANGUAGES = [
  { code: "en", label: "English" },
  { code: "ro", label: "Roman Urdu" },
  { code: "ur", label: "اردو" },
];
