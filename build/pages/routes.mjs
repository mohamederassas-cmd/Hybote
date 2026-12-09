// Adressen der Leistungs-, Projekt- und Insights-Seiten (build/pages.mjs). Eigene Datei, damit auch
// build/i18n-pages.mjs die Links der Startseite je Sprache setzen kann (data-page="<id>").

// Fehlt eine Sprache, gibt es die Seite dort nicht (Insights nur Englisch)
export const ROUTES = {
  'ai-agents': { en: '/ai-agents/', de: '/de/ki-agenten/', ar: '/ar/ai-agents/' },
  'ai-automation': { en: '/ai-automation/', de: '/de/ki-automationen/', ar: '/ar/ai-automation/' },
  'custom-ai-solutions': { en: '/custom-ai-solutions/', de: '/de/ki-loesungen/', ar: '/ar/custom-ai-solutions/' },
  'software-development': { en: '/software-development/', de: '/de/softwareentwicklung/', ar: '/ar/software-development/' },
  work: { en: '/work/', de: '/de/projekte/', ar: '/ar/work/' },
  'work/tim-sprachendienste': { en: '/work/tim-sprachendienste/', de: '/de/projekte/tim-sprachendienste/', ar: '/ar/work/tim-sprachendienste/' },
  'work/finanztime': { en: '/work/finanztime/', de: '/de/projekte/finanztime/', ar: '/ar/work/finanztime/' },
  'work/bucan-automobile': { en: '/work/bucan-automobile/', de: '/de/projekte/bucan-automobile/', ar: '/ar/work/bucan-automobile/' },
  insights: { en: '/insights/' },
};
export const SERVICES = ['ai-agents', 'ai-automation', 'custom-ai-solutions', 'software-development'];
export const PROJECTS = ['work/tim-sprachendienste', 'work/finanztime', 'work/bucan-automobile'];
