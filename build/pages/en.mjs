// Texte der Leistungs-, Projekt- und Insights-Seiten, Englisch (Quelle; de.mjs und ar.mjs sind Übersetzungen
// mit genau denselben Schlüsseln). Regeln wie auf der Startseite: keine Gedankenstriche, keine Ausrufezeichen,
// keine Emojis, keine Preise, Meta nur beschreibend, keine erfundenen Fakten. Kundenstimmen kommen aus T der
// Startseite (kunden.N.*), nicht von hier.

export default {
  ui: {
    home: 'Home',
    services: 'Services',
    work: 'Projects',
    insights: 'Insights',
    cta: 'Free intro call',
    hadi: 'Message Hadi on WhatsApp',
    ctaTitle: 'See where an agent helps most.',
    ctaBody: 'In a free 20-minute call we look at your enquiries and channels together and show you where the biggest lever sits. No commitment.',
    faqTitle: 'Questions, answered.',
    related: 'More from HYBOTE',
    proofTitle: 'In the client’s words',
    translated: 'Translated from German',
    trustpilot: 'Read on Trustpilot',
    reviewNote: 'The client approved the wording and agreed to its publication. The same review is published on Trustpilot.',
    visit: 'Visit the website',
    readMore: 'Read more',
    stepsTitle: 'How a project runs',
    steps: [
      { t: 'A 20-minute call', b: 'We look at your enquiries, channels and processes together and show you where the biggest lever sits.' },
      { t: 'Proposal and setup', b: 'You receive a concrete proposal. Once you agree, we build and connect everything, often live within a few days.' },
      { t: 'Live, and looked after', b: 'After go-live we stay with you and refine the work based on real conversations and real use.' },
    ],
    footerTagline: 'An AI agency founded by a hotelier.',
    privacy: 'Privacy Policy',
    terms: 'Terms',
    langLabel: 'Language',
    menu: 'Menu',
    breadcrumb: 'Breadcrumb',
    facts: { industry: 'Industry', delivered: 'Delivered', date: 'Date' },
  },

  pages: {
    'ai-agents': {
      title: 'AI Agents for WhatsApp, Phone, Email and Instagram | HYBOTE',
      desc: 'AI agents that answer every enquiry within seconds, in the customer’s language, qualify it, book the appointment and hand over to your team. Built by an AI agency founded by a hotelier.',
      eyebrow: 'AI agents',
      h1: 'AI agents that answer like a five-star front desk.',
      lead: 'An AI agent from HYBOTE is the first answer on every channel your customers use: WhatsApp, phone, email and Instagram. It replies within seconds, by name and in the customer’s language, clarifies what they need, books the appointment and hands over to your team when a person is needed. Day and night.',
      sections: [
        {
          h: 'More than a chatbot: the agent acts.',
          p: 'A chatbot answers questions. An agent finishes the task, inside the tools your team already uses.',
          items: [
            { t: 'Books the appointment', b: 'Straight into your calendar, with a time that suits the customer.' },
            { t: 'Sends the written confirmation', b: 'So the customer has everything in writing a few seconds later.' },
            { t: 'Logs every conversation in your CRM', b: 'Your team sees the full history in the morning, without copying anything.' },
            { t: 'Notes the follow-up', b: 'Nothing depends on someone remembering to call back.' },
            { t: 'Hands over with a summary', b: 'When a person is needed, your team receives the case with a short summary, so nobody asks the customer twice.' },
          ],
        },
        {
          h: 'One front desk for every channel.',
          p: 'Phone, WhatsApp, email and Instagram are answered by the same agent, to the same standard and in your company’s voice. Customers are welcomed in their own language, in over 50 languages including Arabic and English, and the agent switches when the customer does.',
        },
        {
          h: 'Why the first minutes decide.',
          p: 'In our own research, 144 anonymous buyer enquiries went to real estate brokerages across the GCC. 63 % never received a reply within the measurement window, and when a reply came, the median wait was 9.4 hours. Most enquiries arrive when the office is closed. An agent closes that gap without anyone on your team staying up.',
          link: { href: '/benchmark/', label: 'Read the Gulf Buyer Response Benchmark 2026' },
        },
        {
          h: 'Five-star standard, by design.',
          p: 'HYBOTE was founded by a hotelier who spent over a decade in upscale and renowned hotels. The agents follow the same rules as a great front desk: nobody waits, every guest is answered in their language, what a customer shares stays protected, and a person takes over when it matters. Your data is processed GDPR-compliant and kept strictly separate from every other client’s.',
        },
      ],
      proof: [1],
      faq: [
        { q: 'Which channels can the agent answer?', a: 'WhatsApp, phone calls, email and Instagram, plus your website. All channels are answered by the same agent, to the same standard and in your company’s voice.' },
        { q: 'Does HYBOTE use the official WhatsApp Business API?', a: 'Yes. HYBOTE is a verified Tech Provider for the WhatsApp Business Platform, and access is authorised through Meta. Which channels, permissions and integrations your project needs is agreed during scoping.' },
        { q: 'How quickly is an agent live?', a: 'Often within a few days. After a 20-minute intro call you receive a concrete proposal; once you agree, we build and connect the agent and refine it after go-live based on real conversations.' },
        { q: 'What happens with our customer data?', a: 'Your data stays yours. We work GDPR-compliant and on a data-minimisation principle, keep every client’s data strictly separate and never share or sell it.' },
      ],
      related: ['ai-automation', 'custom-ai-solutions', 'work'],
    },

    'ai-automation': {
      title: 'AI Automation for Enquiries, CRM and Follow-up | HYBOTE',
      desc: 'Processes that run on their own, from the enquiry to the CRM, the quote and the follow-up. Built on n8n and connected to the tools you already use.',
      eyebrow: 'Automations',
      h1: 'Processes that run on their own.',
      lead: 'An automation from HYBOTE takes a recurring process off your team’s desk: from the incoming enquiry to the entry in your CRM, the quote and the follow-up. We build it on n8n and connect it to the tools you already use, so work moves on without anyone copying data from one system to the next.',
      sections: [
        {
          h: 'What we automate.',
          p: 'Most businesses lose time in the same places: between two systems, or between an enquiry and the next step.',
          items: [
            { t: 'From the enquiry to the CRM', b: 'Every enquiry lands in the right place with all details, whatever channel it came from.' },
            { t: 'Quotes and documents', b: 'The quote is prepared from the data you already have, ready for your review.' },
            { t: 'Follow-ups', b: 'Reminders and next steps are scheduled automatically, so no lead goes cold.' },
            { t: 'Reports for the team', b: 'A short overview of what came in and what is open, when your team starts the day.' },
          ],
        },
        {
          h: 'Built on n8n, connected to your tools.',
          p: 'We build automations on n8n and connect them to your calendar, your CRM and the other tools you already work with. You do not have to change your software. Which integrations your project needs, we agree during scoping.',
        },
        {
          h: 'Automations and agents belong together.',
          p: 'An AI agent answers the customer. Automations make sure everything after that answer happens: the appointment in the calendar, the conversation in the CRM, the follow-up. Together they form one front desk that keeps working when your office is closed.',
          link: { href: '/ai-agents/', label: 'How our AI agents work' },
        },
      ],
      proof: [],
      faq: [
        { q: 'Which tools can you connect?', a: 'Your calendar and your CRM, and through n8n most of the tools a business already uses. Which integrations your project needs, we agree during scoping, before anything is built.' },
        { q: 'Do we have to change our software?', a: 'No. We connect the automation to the tools you already use, so your team keeps working where it works today.' },
        { q: 'How fast does an automation go live?', a: 'First automations typically go live within a few days. We set the exact timeline once we have mapped your processes in the intro call.' },
      ],
      related: ['ai-agents', 'custom-ai-solutions', 'software-development'],
    },

    'custom-ai-solutions': {
      title: 'Custom AI Solutions and Internal AI Tools | HYBOTE',
      desc: 'When standard tools are not enough: AI built around your own data and processes, from document checks to internal assistants for your team.',
      eyebrow: 'Custom AI solutions',
      h1: 'AI built around your own data and processes.',
      lead: 'A custom AI solution from HYBOTE is built for the one process in your business that standard tools do not cover: checking documents, answering your team’s questions from your own data, or replacing an external platform you pay for every month. It works inside your processes, with your data kept separate and protected.',
      sections: [
        {
          h: "Every business is different. Like every guest.",
          p: "In a great hotel, no two guests are treated the same. The regular finds their usual table ready, the family gets connecting rooms, the late arrival a warm meal. Businesses are no different: your listings, your processes and your customers are your own, and a standard tool only covers what every business has in common. That is where a personalised AI solution pays off.",
        },
        {
          h: "Examples from real estate.",
          items: [
            { t: "Matching enquiries to your listings", b: "AI that reads each enquiry and suggests the properties from your own portfolio that fit budget, area and size." },
            { t: "Checking buyer and tenant documents", b: "AI that checks incoming documents against your requirements and lists what is still missing." },
            { t: "An assistant that knows your portfolio", b: "Your team asks in plain language and gets answers from your own listings, contracts and processes." },
            { t: "Your own solution instead of a platform", b: "Where you pay monthly for an external platform, a solution of your own can do the same job for your business." },
          ],
        },
        {
          h: 'Where AI helps, and where it does not.',
          p: 'Not every process needs AI. In the intro call we look at your processes together and show you where AI sensibly supports your team and where a simple automation is the better answer. You get a concrete proposal, not a list of possibilities.',
        },
        {
          h: 'Your data stays yours.',
          p: 'We work GDPR-compliant and on a data-minimisation principle. Every client’s data is kept strictly separate and is never shared or sold.',
        },
      ],
      proof: [3, 2],
      faq: [
        { q: 'What is the difference between a custom AI solution and an AI agent?', a: 'An AI agent answers your customers. A custom AI solution works inside your business: it checks documents, supports your team or replaces a process that standard tools do not cover.' },
        { q: 'Can a custom solution replace an external platform?', a: 'Often, yes. One of our clients, a used car dealership, replaced external platforms with its own AI solution and reports lower running costs and many hours saved on enquiries.' },
        { q: 'Do you also train our team?', a: 'Yes. Alongside every project we train your team to work with the solution and with AI tools in everyday work.' },
      ],
      related: ['ai-agents', 'ai-automation', 'software-development'],
    },

    'software-development': {
      title: 'Software Development: Websites, Web Apps and Portals | HYBOTE',
      desc: 'Websites, web apps and portals for when your processes need more than an agent. Built by HYBOTE, an AI agency founded by a hotelier.',
      eyebrow: 'Software development',
      h1: 'Websites, web apps and portals.',
      lead: 'HYBOTE builds software for the moments when your processes need more than an agent: a website that wins enquiries, a web app that manages your stock, a portal where customers upload what you need. We build it from scratch and connect it to your agents and automations.',
      sections: [
        {
          h: 'What we build.',
          items: [
            { t: 'Websites', b: 'Fast, multilingual websites that turn visitors into enquiries.' },
            { t: 'Web apps', b: 'Applications for your team, for example to manage vehicles or listings.' },
            { t: 'Portals', b: 'Places where customers send documents and see what is still missing.' },
          ],
        },
        {
          h: 'Built for clients.',
          p: 'For Bucan Automobile we built a website with vehicle management. For Finanztime, a mortgage brokerage that had worked through referrals for years, we built its first website from scratch, with a document checklist for its customers.',
          link: { href: '/work/', label: 'See our projects' },
        },
        {
          h: 'One partner for software and AI.',
          p: 'Because we also build the agents and automations, your software does not end at the contact form. An enquiry from your website can be answered, qualified and booked within seconds.',
        },
      ],
      proof: [2, 3],
      faq: [
        { q: 'Do you build websites from scratch?', a: 'Yes. We plan, design and build the website ourselves and connect it to your agents and automations where it helps.' },
        { q: 'Can the website be multilingual?', a: 'Yes. We build websites in several languages, including Arabic with right-to-left layout.' },
        { q: 'What does a project cost?', a: 'It depends on scope. We start with a free intro call and give you a concrete proposal afterwards.' },
      ],
      related: ['ai-agents', 'custom-ai-solutions', 'work'],
    },

    work: {
      title: 'Projects: AI Agents, AI Solutions and Websites | HYBOTE',
      desc: 'Projects HYBOTE has delivered for clients: a voice agent for a language service provider, an AI solution and website for a car dealership, a website for a mortgage brokerage.',
      eyebrow: 'Projects',
      h1: 'Built for clients.',
      lead: 'A selection of projects HYBOTE has delivered, told in the clients’ own words. Every client approved the wording and agreed to its publication.',
    },

    'work/tim-sprachendienste': {
      title: 'Voice Agent for Tim Sprachendienste | HYBOTE',
      desc: 'HYBOTE built a voice agent that answers the incoming calls of Tim Sprachendienste, one of the larger language service providers in Germany.',
      eyebrow: 'Project · Voice agent',
      h1: 'A voice agent that answers every call.',
      lead: 'Tim Sprachendienste is one of the larger language service providers in Germany. HYBOTE built a voice agent that now answers its incoming calls and handles the phone reception and enquiry processing on its own.',
      client: 1,
      industry: 'Language service provider',
      delivered: 'Voice agent',
      date: 'September 2026',
      site: 'https://timsys.de',
      sections: [
        { h: 'The starting point', p: 'A language service provider is naturally critical when it comes to language quality. Every call needs a correct, well-phrased answer, and the team’s time belongs to the clients’ projects.' },
        { h: 'What we built', p: 'A voice agent that answers incoming calls, takes the enquiry and processes it, so the team no longer has to staff the phone reception.' },
      ],
      services: ['ai-agents'],
    },

    'work/finanztime': {
      title: 'Website and AI Consulting for Finanztime | HYBOTE',
      desc: 'HYBOTE built the first website of Finanztime, a mortgage brokerage, from scratch, with a document checklist, and advised on where AI supports its internal processes.',
      eyebrow: 'Project · Website and AI consulting',
      h1: 'A first website, and a clear view of AI.',
      lead: 'Finanztime is a mortgage brokerage that had worked purely through referrals for years. HYBOTE built its first website from scratch, with a document checklist, and advised the team on where AI can sensibly support its internal processes.',
      client: 2,
      industry: 'Mortgage brokerage',
      delivered: 'Website and AI consulting',
      date: 'August 2026',
      site: 'https://www.finanztime.com',
      sections: [
        { h: 'The starting point', p: 'Well established in the region, but without a website of its own. When the team wanted to change that, it also wanted to know where AI could support its internal processes.' },
        { h: 'What we built', p: 'A modern website, built from scratch, with a document checklist for customers. Alongside it, practical advice on where AI helps the team and where it does not.' },
      ],
      services: ['software-development', 'custom-ai-solutions'],
    },

    'work/bucan-automobile': {
      title: 'AI Solution and Website for Bucan Automobile | HYBOTE',
      desc: 'HYBOTE developed an AI solution of its own and a new website with vehicle management for Bucan Automobile, a used car dealership.',
      eyebrow: 'Project · AI solution and website',
      h1: 'Its own AI solution instead of external platforms.',
      lead: 'Bucan Automobile is a used car dealership that spent a lot of money every month on external platforms. HYBOTE developed an AI solution of its own and a new website with vehicle management.',
      client: 3,
      industry: 'Used car dealership',
      delivered: 'AI solution and website',
      date: 'September 2026',
      site: 'https://www.bucan-automobile.de',
      sections: [
        { h: 'The starting point', p: 'High monthly costs for external platforms, and a lot of time spent handling enquiries.' },
        { h: 'What we built', p: 'An AI solution of its own that supports the handling of enquiries, and a new website with vehicle management.' },
      ],
      services: ['custom-ai-solutions', 'software-development'],
    },

    insights: {
      title: 'Insights: Research and Guides on Customer Enquiries | HYBOTE',
      desc: 'Research and practical guides from HYBOTE on response times, after-hours enquiries and handing conversations over from an AI agent to the team.',
      eyebrow: 'Insights',
      h1: 'Research and guides.',
      lead: 'What we learn from our own research and from building AI agents, written for teams that live on enquiries.',
    },
  },
};
