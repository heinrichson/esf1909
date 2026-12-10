// Event categories: label + colour. Keep keys in sync with lib/categories.js.
// `agenda: false` hides the category from the Agenda (list) view and the front page.
export const CATEGORIES = {
  pistol:      { label: 'Pistol',            color: '#1d4ed8' },
  senior:      { label: 'Riffel – seniorer', color: '#0b5a08' },
  junior:      { label: 'Riffel – juniorer', color: '#c2410c' },
  staevne:     { label: 'Stævne',            color: '#7c3aed' },
  arrangement: { label: 'Arrangement',       color: '#be185d' },
  ferie:       { label: 'Ferie / lukket',    color: '#9aa39b', agenda: false },
};

export const category = (key) => CATEGORIES[key] || CATEGORIES.arrangement;
export const hiddenInAgenda = Object.keys(CATEGORIES).filter((k) => CATEGORIES[k].agenda === false);
