/*
 * Medicines no longer used, by guideline id. Their pages stay in the guidelines while the CPGs have
 * them, but no activity asks about them and the Skill tracker does not offer them (Z27). To retire
 * another, add it here, then remove it from guideline-of-day.js and dose-volumes.js (npm test says so).
 * Content, not code (style rule 8). Depends on nothing.
 */
export const retiredMedicineIds = [
  'cpg-14-44', // 14.44 Suxamethonium
];
