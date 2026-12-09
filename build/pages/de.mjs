// Texte der Leistungs-, Projekt- und Insights-Seiten, Deutsch (Übersetzung von en.mjs mit genau denselben
// Schlüsseln und Array-Längen). Regeln wie auf der Startseite: keine Gedankenstriche, keine Ausrufezeichen,
// keine Emojis, keine Preise, Meta nur beschreibend, keine erfundenen Fakten. Wortlaut folgt dem deutschen
// Wörterbuch der Startseite (T.de). Kundenstimmen kommen aus T der Startseite (kunden.N.*), nicht von hier.

export default {
  ui: {
    home: 'Startseite',
    services: 'Leistungen',
    work: 'Projekte',
    insights: 'Insights',
    cta: 'Kostenloses Kennenlerngespräch',
    hadi: 'Hadi auf WhatsApp schreiben',
    ctaTitle: 'Sehen Sie, wo ein Agent am meisten bringt.',
    ctaBody: 'In einem kostenlosen Gespräch von 20 Minuten schauen wir gemeinsam auf Ihre Anfragen und Kanäle und zeigen Ihnen, wo der größte Hebel liegt. Unverbindlich.',
    faqTitle: 'Fragen und Antworten.',
    related: 'Mehr von HYBOTE',
    proofTitle: 'In den Worten unserer Kunden',
    translated: '',
    trustpilot: 'Auf Trustpilot lesen',
    reviewNote: 'Der Kunde hat den Wortlaut freigegeben und der Veröffentlichung zugestimmt. Dieselbe Bewertung steht auch auf Trustpilot.',
    visit: 'Zur Website',
    readMore: 'Weiterlesen',
    stepsTitle: 'So läuft ein Projekt ab',
    steps: [
      { t: '20 Minuten Gespräch', b: 'Wir schauen gemeinsam auf Ihre Anfragen, Kanäle und Abläufe und zeigen Ihnen, wo der größte Hebel liegt.' },
      { t: 'Angebot und Einrichtung', b: 'Sie erhalten ein konkretes Angebot. Nach Ihrer Zusage bauen und verbinden wir alles, oft in wenigen Tagen live.' },
      { t: 'Live und betreut', b: 'Nach dem Start bleiben wir an Ihrer Seite und verfeinern die Lösung anhand echter Gespräche und echter Nutzung.' },
    ],
    footerTagline: 'Eine KI-Agentur, gegründet von einem Hotelier.',
    privacy: 'Datenschutz',
    terms: 'AGB',
    langLabel: 'Sprache',
    menu: 'Menü',
    breadcrumb: 'Brotkrumennavigation',
    facts: { industry: 'Branche', delivered: 'Umgesetzt', date: 'Datum' },
  },

  pages: {
    'ai-agents': {
      title: 'KI-Agenten für WhatsApp, Telefon, E-Mail und Instagram | HYBOTE',
      desc: 'KI-Agenten beantworten jede Anfrage in Sekunden und in der Sprache des Kunden, qualifizieren sie, buchen den Termin und übergeben an Ihr Team.',
      eyebrow: 'KI-Agenten',
      h1: 'KI-Agenten, die antworten wie ein Fünf-Sterne-Empfang.',
      lead: 'Ein KI-Agent von HYBOTE ist die erste Antwort auf jedem Kanal, den Ihre Kunden nutzen: WhatsApp, Telefon, E-Mail und Instagram. Er antwortet in Sekunden, mit Namen und in der Sprache des Kunden, klärt das Anliegen, bucht den Termin und übergibt an Ihr Team, sobald ein Mensch gebraucht wird. Tag und Nacht.',
      sections: [
        {
          h: 'Mehr als ein Chatbot: Der Agent handelt.',
          p: 'Ein Chatbot beantwortet Fragen. Ein Agent erledigt die Aufgabe, und zwar in den Werkzeugen, die Ihr Team ohnehin nutzt.',
          items: [
            { t: 'Bucht den Termin', b: 'Direkt in Ihren Kalender, zu einer Uhrzeit, die dem Kunden passt.' },
            { t: 'Sendet die schriftliche Bestätigung', b: 'Wenige Sekunden später hat der Kunde alles schriftlich.' },
            { t: 'Hält jedes Gespräch im CRM fest', b: 'Ihr Team sieht am Morgen den vollständigen Verlauf, ohne etwas abzutippen.' },
            { t: 'Merkt die Wiedervorlage vor', b: 'Nichts hängt davon ab, dass jemand an den Rückruf denkt.' },
            { t: 'Übergibt mit Zusammenfassung', b: 'Wird ein Mensch gebraucht, erhält Ihr Team den Fall mit einer kurzen Zusammenfassung. So muss niemand den Kunden zweimal fragen.' },
          ],
        },
        {
          h: 'Ein Empfang für jeden Kanal.',
          p: 'Telefon, WhatsApp, E-Mail und Instagram beantwortet derselbe Agent, mit demselben Anspruch und im Ton Ihres Unternehmens. Jeder Kunde wird in seiner Sprache empfangen, in über 50 Sprachen, darunter Arabisch und Englisch, und der Agent wechselt die Sprache, wenn der Kunde es tut.',
        },
        {
          h: 'Warum die ersten Minuten entscheiden.',
          p: 'Für unsere eigene Studie gingen 144 anonyme Kaufanfragen an Immobilienmakler in den Golfstaaten. 63 % erhielten innerhalb des Messzeitraums keine Antwort, und kam eine, dauerte es im Median 9,4 Stunden. Die meisten Anfragen kommen, wenn das Büro geschlossen ist. Ein Agent schließt diese Lücke, ohne dass jemand aus Ihrem Team dafür wach bleiben muss.',
          link: { href: '/benchmark/', label: 'Zum Gulf Buyer Response Benchmark 2026 (auf Englisch)' },
        },
        {
          h: 'Fünf-Sterne-Standard, von Grund auf.',
          p: 'HYBOTE wurde von einem Hotelier gegründet, der über ein Jahrzehnt in der gehobenen und namhaften Hotellerie gearbeitet hat. Die Agenten folgen denselben Regeln wie ein guter Empfang: Niemand wartet, jeder Gast bekommt seine Antwort in seiner Sprache, was ein Kunde anvertraut, bleibt geschützt, und ein Mensch übernimmt, wenn es darauf ankommt. Ihre Daten werden DSGVO-konform verarbeitet und strikt getrennt von den Daten aller anderen Kunden gehalten.',
        },
      ],
      proof: [1],
      faq: [
        { q: 'Auf welchen Kanälen antwortet der Agent?', a: 'Auf WhatsApp, am Telefon, per E-Mail und auf Instagram, dazu auf Ihrer Website. Alle Kanäle beantwortet derselbe Agent, mit demselben Anspruch und im Ton Ihres Unternehmens.' },
        { q: 'Nutzt HYBOTE die offizielle WhatsApp Business API?', a: 'Ja. HYBOTE ist verifizierter Tech Provider für die WhatsApp Business Platform, der Zugriff wird über Meta autorisiert. Welche Kanäle, Berechtigungen und Anbindungen Ihr Projekt braucht, stimmen wir bei der Planung gemeinsam ab.' },
        { q: 'Wie schnell ist ein Agent live?', a: 'Oft innerhalb weniger Tage. Nach einem Kennenlerngespräch von 20 Minuten erhalten Sie ein konkretes Angebot. Nach Ihrer Zusage bauen und verbinden wir den Agenten und verfeinern ihn nach dem Start anhand echter Gespräche.' },
        { q: 'Was passiert mit unseren Kundendaten?', a: 'Ihre Daten bleiben Ihre Daten. Wir arbeiten DSGVO-konform und nach dem Prinzip der Datensparsamkeit, halten die Daten jedes Kunden strikt getrennt und geben sie weder weiter noch verkaufen wir sie.' },
      ],
      related: ['ai-automation', 'custom-ai-solutions', 'work'],
    },

    'ai-automation': {
      title: 'KI-Automationen für Anfragen, CRM und Wiedervorlage | HYBOTE',
      desc: 'Abläufe, die von selbst laufen: von der Anfrage ins CRM, zum Angebot und zur Wiedervorlage. Gebaut auf n8n, verbunden mit Ihren Werkzeugen.',
      eyebrow: 'Automationen',
      h1: 'Abläufe, die von selbst laufen.',
      lead: 'Eine Automation von HYBOTE nimmt Ihrem Team einen wiederkehrenden Ablauf ab: von der eingehenden Anfrage über den Eintrag im CRM bis zum Angebot und zur Wiedervorlage. Wir bauen sie auf n8n und verbinden sie mit den Werkzeugen, die Sie schon nutzen. So geht die Arbeit weiter, ohne dass jemand Daten von einem System ins nächste kopiert.',
      sections: [
        {
          h: 'Was wir automatisieren.',
          p: 'Die meisten Unternehmen verlieren Zeit an denselben Stellen: zwischen zwei Systemen oder zwischen einer Anfrage und dem nächsten Schritt.',
          items: [
            { t: 'Von der Anfrage ins CRM', b: 'Jede Anfrage landet mit allen Angaben an der richtigen Stelle, egal über welchen Kanal sie kam.' },
            { t: 'Angebote und Dokumente', b: 'Das Angebot wird aus den Daten vorbereitet, die Sie schon haben, und liegt zur Prüfung bereit.' },
            { t: 'Wiedervorlagen', b: 'Erinnerungen und nächste Schritte werden automatisch eingeplant, damit kein Interessent in Vergessenheit gerät.' },
            { t: 'Berichte für das Team', b: 'Ein kurzer Überblick über neue und offene Vorgänge, wenn Ihr Team in den Tag startet.' },
          ],
        },
        {
          h: 'Gebaut auf n8n, verbunden mit Ihren Werkzeugen.',
          p: 'Wir bauen Automationen auf n8n und verbinden sie mit Ihrem Kalender, Ihrem CRM und den anderen Werkzeugen, mit denen Sie bereits arbeiten. Ihre Software müssen Sie dafür nicht wechseln. Welche Anbindungen Ihr Projekt braucht, legen wir bei der Planung gemeinsam fest.',
        },
        {
          h: 'Automationen und Agenten gehören zusammen.',
          p: 'Ein KI-Agent antwortet dem Kunden. Automationen sorgen dafür, dass nach dieser Antwort alles Weitere geschieht: der Termin im Kalender, das Gespräch im CRM, die Wiedervorlage. Zusammen bilden sie einen Empfang, der weiterarbeitet, wenn Ihr Büro geschlossen ist.',
          link: { href: '/de/ki-agenten/', label: 'So arbeiten unsere KI-Agenten' },
        },
      ],
      proof: [],
      faq: [
        { q: 'Welche Werkzeuge können Sie anbinden?', a: 'Ihren Kalender, Ihr CRM und über n8n die meisten Werkzeuge, die ein Unternehmen ohnehin nutzt. Welche Anbindungen Ihr Projekt braucht, legen wir bei der Planung fest, bevor etwas gebaut wird.' },
        { q: 'Müssen wir unsere Software wechseln?', a: 'Nein. Wir verbinden die Automation mit den Werkzeugen, die Sie schon nutzen. Ihr Team arbeitet weiter dort, wo es heute arbeitet.' },
        { q: 'Wie schnell geht eine Automation live?', a: 'Erste Automationen laufen meist innerhalb weniger Tage. Den genauen Zeitrahmen legen wir fest, sobald wir Ihre Abläufe im Kennenlerngespräch erfasst haben.' },
      ],
      related: ['ai-agents', 'custom-ai-solutions', 'software-development'],
    },

    'custom-ai-solutions': {
      title: 'Maßgeschneiderte KI-Lösungen und interne KI-Werkzeuge | HYBOTE',
      desc: 'Wenn Standardwerkzeuge nicht reichen: KI, gebaut um Ihre eigenen Daten und Prozesse, von der Dokumentenprüfung bis zum internen Assistenten.',
      eyebrow: 'Maßgeschneiderte KI-Lösungen',
      h1: 'KI, gebaut um Ihre eigenen Daten und Prozesse.',
      lead: 'Eine maßgeschneiderte KI-Lösung von HYBOTE entsteht für genau den Prozess in Ihrem Unternehmen, den Standardwerkzeuge nicht abdecken: Dokumente prüfen, die Fragen Ihres Teams aus Ihren eigenen Daten beantworten oder eine externe Plattform ersetzen, für die Sie jeden Monat zahlen. Sie arbeitet innerhalb Ihrer Prozesse, und Ihre Daten bleiben getrennt und geschützt.',
      sections: [
        {
          h: "Jedes Unternehmen ist anders. Wie jeder Gast.",
          p: "In einem großen Hotel wird kein Gast behandelt wie der andere. Der Stammgast findet seinen gewohnten Tisch gedeckt, die Familie bekommt verbundene Zimmer, wer spät ankommt, noch ein warmes Essen. Bei Unternehmen ist es genauso: Ihre Objekte, Ihre Abläufe und Ihre Kunden gehören nur Ihnen, und ein Standardwerkzeug deckt nur ab, was alle Unternehmen gemeinsam haben. Genau dort lohnt sich eine individuelle KI-Lösung.",
        },
        {
          h: "Beispiele aus der Immobilienbranche.",
          items: [
            { t: "Anfragen mit Ihren Objekten abgleichen", b: "KI, die jede Anfrage liest und aus Ihrem eigenen Bestand die Objekte vorschlägt, die zu Budget, Lage und Größe passen." },
            { t: "Unterlagen von Käufern und Mietern prüfen", b: "KI, die eingehende Unterlagen mit Ihren Anforderungen abgleicht und auflistet, was noch fehlt." },
            { t: "Ein Assistent, der Ihren Bestand kennt", b: "Ihr Team fragt in normaler Sprache und erhält Antworten aus Ihren eigenen Objekten, Verträgen und Abläufen." },
            { t: "Eigene Lösung statt Plattform", b: "Wo Sie monatlich für eine externe Plattform zahlen, kann eine eigene Lösung dieselbe Aufgabe für Ihr Unternehmen übernehmen." },
          ],
        },
        {
          h: 'Wo KI hilft und wo nicht.',
          p: 'Nicht jeder Prozess braucht KI. Im Kennenlerngespräch schauen wir gemeinsam auf Ihre Abläufe und zeigen Ihnen, wo KI Ihr Team sinnvoll unterstützt und wo eine einfache Automation die bessere Antwort ist. Sie erhalten ein konkretes Angebot, keine Liste von Möglichkeiten.',
        },
        {
          h: 'Ihre Daten bleiben Ihre Daten.',
          p: 'Wir arbeiten DSGVO-konform und nach dem Prinzip der Datensparsamkeit. Die Daten jedes Kunden werden strikt getrennt gehalten und weder weitergegeben noch verkauft.',
        },
      ],
      proof: [3, 2],
      faq: [
        { q: 'Was unterscheidet eine maßgeschneiderte KI-Lösung von einem KI-Agenten?', a: 'Ein KI-Agent beantwortet Ihre Kunden. Eine maßgeschneiderte KI-Lösung arbeitet in Ihrem Unternehmen: Sie prüft Dokumente, unterstützt Ihr Team oder ersetzt einen Ablauf, den Standardwerkzeuge nicht abdecken.' },
        { q: 'Kann eine eigene Lösung eine externe Plattform ersetzen?', a: 'Oft ja. Einer unserer Kunden, ein Gebrauchtwagenhändler, hat externe Plattformen durch eine eigene KI-Lösung ersetzt und berichtet von geringeren laufenden Kosten und vielen eingesparten Stunden bei der Bearbeitung von Anfragen.' },
        { q: 'Schulen Sie auch unser Team?', a: 'Ja. Begleitend zu jedem Projekt schulen wir Ihr Team im Umgang mit der Lösung und mit KI-Werkzeugen im Arbeitsalltag.' },
      ],
      related: ['ai-agents', 'ai-automation', 'software-development'],
    },

    'software-development': {
      title: 'Software-Entwicklung: Websites, Web-Apps und Portale | HYBOTE',
      desc: 'Websites, Web-Apps und Portale, wenn Ihre Prozesse mehr brauchen als einen Agenten. Gebaut von HYBOTE, einer KI-Agentur, gegründet von einem Hotelier.',
      eyebrow: 'Software-Entwicklung',
      h1: 'Websites, Web-Apps und Portale.',
      lead: 'HYBOTE baut Software für die Momente, in denen Ihre Prozesse mehr brauchen als einen Agenten: eine Website, die Anfragen gewinnt, eine Web-App, die Ihren Bestand verwaltet, ein Portal, in das Kunden hochladen, was Sie brauchen. Wir bauen von Grund auf und verbinden alles mit Ihren Agenten und Automationen.',
      sections: [
        {
          h: 'Was wir bauen.',
          items: [
            { t: 'Websites', b: 'Schnelle, mehrsprachige Websites, die aus Besuchern Anfragen machen.' },
            { t: 'Web-Apps', b: 'Anwendungen für Ihr Team, zum Beispiel zur Verwaltung von Fahrzeugen oder Objekten.' },
            { t: 'Portale', b: 'Orte, an denen Kunden Unterlagen einreichen und sehen, was noch fehlt.' },
          ],
        },
        {
          h: 'Für Kunden gebaut.',
          p: 'Für Bucan Automobile haben wir eine Website mit Fahrzeugverwaltung gebaut. Für Finanztime, ein Unternehmen für Baufinanzierung, das jahrelang über Empfehlungen gearbeitet hatte, haben wir die erste eigene Website von Grund auf erstellt, mit einer Unterlagen-Checkliste für die Kunden.',
          link: { href: '/de/projekte/', label: 'Unsere Projekte ansehen' },
        },
        {
          h: 'Ein Partner für Software und KI.',
          p: 'Weil wir auch die Agenten und Automationen bauen, endet Ihre Software nicht am Kontaktformular. Eine Anfrage über Ihre Website kann in Sekunden beantwortet, qualifiziert und gebucht werden.',
        },
      ],
      proof: [2, 3],
      faq: [
        { q: 'Bauen Sie Websites von Grund auf?', a: 'Ja. Wir planen, gestalten und bauen die Website selbst und verbinden sie mit Ihren Agenten und Automationen, wo es hilft.' },
        { q: 'Kann die Website mehrsprachig sein?', a: 'Ja. Wir bauen Websites in mehreren Sprachen, auch auf Arabisch mit Layout von rechts nach links.' },
        { q: 'Was kostet ein Projekt?', a: 'Das hängt vom Umfang ab. Wir starten mit einem kostenlosen Kennenlerngespräch und machen Ihnen danach ein konkretes Angebot.' },
      ],
      related: ['ai-agents', 'custom-ai-solutions', 'work'],
    },

    work: {
      title: 'Projekte: KI-Agenten, KI-Lösungen und Websites | HYBOTE',
      desc: 'Projekte von HYBOTE: ein Voice Agent für einen Sprachdienstleister, KI-Lösung und Website für einen Gebrauchtwagenhändler, eine Website für eine Baufinanzierung.',
      eyebrow: 'Projekte',
      h1: 'Für Kunden gebaut.',
      lead: 'Eine Auswahl von Projekten, die HYBOTE umgesetzt hat, erzählt in den Worten unserer Kunden. Jeder Kunde hat den Wortlaut freigegeben und der Veröffentlichung zugestimmt.',
    },

    'work/tim-sprachendienste': {
      title: 'Voice Agent für Tim Sprachendienste | HYBOTE',
      desc: 'HYBOTE hat einen Voice Agent gebaut, der die eingehenden Anrufe von Tim Sprachendienste annimmt, einem der größeren Sprachdienstleister in Deutschland.',
      eyebrow: 'Projekt · Voice Agent',
      h1: 'Ein Voice Agent, der jeden Anruf annimmt.',
      lead: 'Tim Sprachendienste ist einer der größeren Sprachdienstleister in Deutschland. HYBOTE hat einen Voice Agent gebaut, der heute die eingehenden Anrufe annimmt und die Telefonannahme und Anfragenbearbeitung selbstständig übernimmt.',
      client: 1,
      industry: 'Sprachdienstleister',
      delivered: 'Voice Agent',
      date: 'September 2026',
      site: 'https://timsys.de',
      sections: [
        { h: 'Die Ausgangslage', p: 'Ein Sprachdienstleister ist naturgemäß kritisch, was Sprachqualität angeht. Jeder Anruf braucht eine korrekte, gut formulierte Antwort, und die Zeit des Teams gehört den Projekten der Kunden.' },
        { h: 'Was wir gebaut haben', p: 'Einen Voice Agent, der eingehende Anrufe annimmt, das Anliegen aufnimmt und bearbeitet. So muss das Team die Telefonannahme nicht mehr selbst besetzen.' },
      ],
      services: ['ai-agents'],
    },

    'work/finanztime': {
      title: 'Website und KI-Beratung für Finanztime | HYBOTE',
      desc: 'HYBOTE hat die erste Website von Finanztime, einer Baufinanzierung, von Grund auf gebaut, mit Unterlagen-Checkliste, und zum sinnvollen Einsatz von KI beraten.',
      eyebrow: 'Projekt · Website und KI-Beratung',
      h1: 'Eine erste Website und ein klarer Blick auf KI.',
      lead: 'Finanztime ist ein Unternehmen für Baufinanzierung, das jahrelang ausschließlich über Empfehlungen gearbeitet hat. HYBOTE hat die erste eigene Website von Grund auf gebaut, mit einer Unterlagen-Checkliste, und das Team beraten, wo KI die internen Abläufe sinnvoll unterstützen kann.',
      client: 2,
      industry: 'Baufinanzierung',
      delivered: 'Website und KI-Beratung',
      date: 'August 2026',
      site: 'https://www.finanztime.com',
      sections: [
        { h: 'Die Ausgangslage', p: 'In der Region fest etabliert, aber ohne eigene Website. Als das Team das ändern wollte, wollte es zugleich wissen, wo KI die internen Abläufe unterstützen kann.' },
        { h: 'Was wir gebaut haben', p: 'Eine moderne Website, von Grund auf gebaut, mit einer Unterlagen-Checkliste für die Kunden. Dazu eine praxisnahe Beratung, wo KI dem Team hilft und wo nicht.' },
      ],
      services: ['software-development', 'custom-ai-solutions'],
    },

    'work/bucan-automobile': {
      title: 'KI-Lösung und Website für Bucan Automobile | HYBOTE',
      desc: 'HYBOTE hat für Bucan Automobile, einen Gebrauchtwagenhändler, eine eigene KI-Lösung entwickelt und eine neue Website mit Fahrzeugverwaltung gebaut.',
      eyebrow: 'Projekt · KI-Lösung und Website',
      h1: 'Eine eigene KI-Lösung statt externer Plattformen.',
      lead: 'Bucan Automobile ist ein Gebrauchtwagenhändler, der jeden Monat viel Geld für externe Plattformen ausgegeben hat. HYBOTE hat eine eigene KI-Lösung entwickelt und eine neue Website mit Fahrzeugverwaltung gebaut.',
      client: 3,
      industry: 'Gebrauchtwagenhandel',
      delivered: 'KI-Lösung und Website',
      date: 'September 2026',
      site: 'https://www.bucan-automobile.de',
      sections: [
        { h: 'Die Ausgangslage', p: 'Hohe monatliche Kosten für externe Plattformen und viel Zeit für die Bearbeitung von Anfragen.' },
        { h: 'Was wir gebaut haben', p: 'Eine eigene KI-Lösung, die die Bearbeitung von Anfragen unterstützt, und eine neue Website mit Fahrzeugverwaltung.' },
      ],
      services: ['custom-ai-solutions', 'software-development'],
    },

    insights: {
      title: 'Insights: Studien und Leitfäden zu Kundenanfragen | HYBOTE',
      desc: 'Studien und praktische Leitfäden von HYBOTE zu Antwortzeiten, Anfragen außerhalb der Geschäftszeiten und der Übergabe vom KI-Agenten an das Team.',
      eyebrow: 'Insights',
      h1: 'Studien und Leitfäden.',
      lead: 'Was wir aus unserer eigenen Forschung und aus dem Bau von KI-Agenten lernen, geschrieben für Teams, die von Anfragen leben.',
    },
  },
};
