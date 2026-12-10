const europeanStarters = new Set([
  "Austria", "Belgio", "Croazia", "Danimarca", "Finlandia", "Francia", "Germania",
  "Grecia", "Irlanda", "Islanda", "Italia", "Norvegia", "Paesi Bassi", "Polonia",
  "Portogallo", "Regno Unito", "Repubblica Ceca", "Romania", "Russia", "Serbia",
  "Spagna", "Svezia", "Svizzera", "Ucraina", "Ungheria",
]);

const europeSimple = {
  label: "Europa semplificata",
  description: "Partita breve con 25 Stati scelti. Gli altri Stati europei sono visibili in grigio.",
  regions: ATLANTE_EUROPA.regions.filter(([name]) => europeanStarters.has(name)),
  context: ATLANTE_EUROPA.regions.filter(([name]) => !europeanStarters.has(name)).map(([, path]) => path),
};

ATLANTE_EUROPA.description = "I 44 Stati europei della classificazione statistica ONU M49, più Kosovo, Cipro e Turchia. "
  + "Armenia, Azerbaigian, Georgia e Kazakistan sono esclusi. Russia e Turchia sono mostrate entro l’inquadratura. "
  + "Cipro è una sola risposta di gioco.";
ATLANTE_USA.description = "I 50 Stati federati, con Alaska e Hawaii nei riquadri cartografici.";
ATLANTE_USA.source = "atlante";

const atlasCollections = [
  ["Continenti e aree", [ATLANTE_USA, ATLANTE_EUROPA, europeSimple, ...ATLANTE_AREE.continental]],
  ["Regioni e altre suddivisioni", ATLANTE_AREE.national],
];
