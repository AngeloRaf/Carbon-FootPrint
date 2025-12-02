// carbon.js → version kg CO₂ par semaine (ultra réaliste)
module.exports = function calculate(ans) {
  let totalSemaine = 0;

  // ==================== TRAJET ====================
  const facteurs = {
    voiture_essence: 0.192,
    voiture_diesel: 0.171,
    moto: 0.12,
    bus: 0.105,
    train: 0.041,
    metro_tram: 0.046,
    velo_trott: 0,
    marche: 0
  };

  const km = parseFloat(ans.q2 || 0);
  const jours = parseInt(ans.q3 || 5);
  const covoit = ans.q4 === "non" ? 1 : (ans.q4 === "2" ? 0.5 : 0.33);
  const teletravail = ans.q5 === "non" ? 1 : (ans.q5 === "1" ? 0.8 : 0.6);

  const co2TrajetSemaine = km * 2 * facteurs[ans.q1 || "voiture_essence"] * jours * covoit * teletravail;
  totalSemaine += co2TrajetSemaine;

  // ==================== ALIMENTATION ====================
  const repasFactors = {
    viande_rouge: 7,
    viande_blanche: 4,
    vege: 2.5,
    vegan: 1.5
  };

  totalSemaine += repasFactors[ans.q6 || "vege"] * jours; // repas du midi
  totalSemaine += (parseInt(ans.q7 || 0) / 7) * 3.5 * 7;   // viande soir/week-end
  totalSemaine += (parseInt(ans.q8 || 0) * 0.3 * 7);       // café toute la semaine
  if (ans.q9 === "souvent") totalSemaine += 3;
  if (ans.q10 === "souvent") totalSemaine += 2;

  // ==================== CAMPUS ====================
  if (ans.q11 === "non") totalSemaine += 5;
  if (ans.q12 === "fioul") totalSemaine += 4;
  if (ans.q12 === "gaz") totalSemaine += 3;
  totalSemaine += (parseInt(ans.q13 || 0) * 0.005 * 5); // impression
  if (ans.q14 === "jetable") totalSemaine += 2;
  if (ans.q15 === "jamais") totalSemaine += 1.5;

  return Math.round(totalSemaine * 10) / 10; // kg CO₂ par semaine
};