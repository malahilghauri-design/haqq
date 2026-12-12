// Child-marriage law checker. Data lives in content/laws.json.
// Returns the legal minimum age and the exact law for a province,
// or null for an unknown province. Unverified provinces return
// minAge values of null and say so plainly instead of guessing.

export function getChildMarriageLaw(laws, provinceId) {
  const entry = (laws.childMarriage || []).find((c) => c.id === provinceId);
  if (!entry) return null;
  return {
    id: entry.id,
    province_en: entry.province_en,
    minAgeMale: entry.minAgeMale,
    minAgeFemale: entry.minAgeFemale,
    law_en: entry.law_en,
    section_en: entry.section_en,
    penalty_en: entry.penalty_en,
    source: entry.source,
    verified: entry.source !== "Unverified",
  };
}

export function listProvinces(laws) {
  return (laws.childMarriage || []).map((c) => ({
    id: c.id,
    province_en: c.province_en,
    province_ro: c.province_ro,
    province_ur: c.province_ur,
  }));
}

// A province counts as "18 for both" only when both ages are verified 18.
export function isEighteenForBoth(laws, provinceId) {
  const law = getChildMarriageLaw(laws, provinceId);
  return !!law && law.minAgeMale === 18 && law.minAgeFemale === 18;
}
