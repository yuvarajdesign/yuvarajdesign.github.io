/* ------------------------------------------------------------------
   The words on the home page live in this file.
   The long case studies are in stories.js.

   House rule: client names never appear on this site. Not in the text,
   the pictures, the file names or the links. The project names below
   are nicknames.
   ------------------------------------------------------------------ */
window.CONTENT = {
  name: 'Yuvaraj',

  // The headline. The last word is swapped by the dial on the desk.
  headline: {
    name: 'Yuvaraj',
    lines: [['Product', 'designer.'], ['I make', 'interfaces']],
    last: ['you can', 'almost'],
    words: ['hold', 'press', 'turn', 'flick', 'throw'],
  },

  workIntro: {
    lead: 'Work',
    rest: 'you can use before you read about it.',
    note: 'Six products from the last year and a half. I pulled one working part out of each, so you can try it here. Client names stay off this site: the project names are mine, and a soft blur marks each spot where a logo or name used to be.',
    say: 'Six projects, all playable',
  },

  // `demo` picks the playable piece in worlds.js.
  projects: [
    {
      id: 'rickshaw', demo: 'battery', layout: 'full',
      title: 'Rickshaw', line: 'Tells a driver whether the battery will last the day.',
      tag: 'Drag to charge it', kind: 'Two mobile apps for electric rickshaws, 2026',
    },
    {
      id: 'power-plant', demo: 'cells', layout: 'left',
      title: 'Power plant', line: 'Field work for the people who keep village grids running.',
      tag: 'Hold the microphone', kind: 'Mobile app for field crews, 2025 to 2026',
    },
    {
      id: 'handshake', demo: 'deck', layout: 'right',
      title: 'Handshake', line: 'Meeting people for work, one card at a time.',
      tag: 'Swipe a card', kind: 'Mobile networking app, 2025',
    },
    {
      id: 'clinic', demo: 'before', layout: 'full',
      title: 'Clinic', line: 'One order, five people, and a screen for each of them.',
      tag: 'Drag between old and new', kind: 'Patient, doctor and rider apps, with admin and clinic portals, 2025 to 2026',
    },
    {
      id: 'prize-pool', demo: 'podium', layout: 'left',
      title: 'Prize pool', line: 'Trading contests where everyone can see who gets what.',
      tag: 'Pull the columns', kind: 'Web app, 2026',
    },
    {
      id: 'piecework', demo: 'lamp', layout: 'right',
      title: 'Piecework', line: 'Small paid tasks, by day or by night.',
      tag: 'Flip the switch', kind: 'Web app, 2026',
    },
  ],

  paper: {
    lead: 'Paper',
    rest: 'does things too.',
    note: 'An event stand, the brochure handed out in front of it and the cards in people’s pockets, all drawn as one set in late 2026. The poster and the textile page are from design school.',
    pieces: [
      { id: 'stand', demo: 'booth', layout: 'full', title: 'The stand.', line: 'Three walls that have to work from across a hall and from one step away.', tag: 'Drag to walk around, point at a wall to read it', tap: 'Drag to walk around, tap a wall to read it', kind: 'Event stand, 2026' },
      { id: 'brochure', demo: 'fold', layout: 'full', title: 'The brochure.', line: 'Six panels, read in the order your hands open them.', tag: 'Drag to unfold', kind: 'Tri-fold print, 2026' },
      { id: 'card', demo: 'flip', layout: 'full', title: 'The cards.', line: 'Four ways to put a company on one side and a person on the other.', tag: 'Tap one to turn it over', kind: 'Visiting cards, 2026' },
      { id: 'space', demo: 'space', layout: 'left', title: 'Space.', line: 'A poster where the word does all the work, and the scribbles it came from.', tag: 'Drag from sketch to poster', kind: 'Student work, 2023' },
      { id: 'textile', demo: 'textile', layout: 'right', title: 'Textile.', line: 'An exhibition page built around one length of Toda embroidery.', tag: '', kind: 'Student work' },
    ],
  },

  early: {
    lead: 'Before that,',
    rest: 'design school.',
    note: 'Four projects from my UX course. The full studies, sticky notes and all, are on Behance.',
    items: [
      { img: 'early-tiffin', tone: '#3b3f52', title: 'Lymi', line: 'Runs a tiffin kitchen whose customers only use WhatsApp, so the app takes its orders from there.', when: '2024', href: 'https://www.behance.net/gallery/213180535/Lymi-Business-app-for-tiffin-service' },
      { img: 'early-plant', tone: '#a4bc8d', title: 'Plant.io', line: 'Tells older gardeners what is wrong with a plant, and talks them closer until the photo is good enough.', when: '2024', href: 'https://www.behance.net/gallery/200021049/Plant-Diagnosis-App-Case-Study' },
      { img: 'early-chess', tone: '#a9a7a4', title: 'Chess boxing', line: 'A small site for a three-day event: the schedule, reminders, and picking your own seat.', when: '2024', href: 'https://www.behance.net/gallery/211304941/CHESSBOXING-Micro-Site' },
      { img: 'early-cafe', tone: '#c4bdaf', title: 'Re:Think Café', line: 'My first UX project. A reading café that buys back the books you are done with.', when: 'First project', href: 'https://www.behance.net/gallery/213138351/Re-Think-Caf-Case-study-on-Readers-Caf' },
    ],
  },

  belief: 'People press, drag and flick the things we draw hundreds of times a day. I think they should feel like somebody made them.',

  verbs: [
    ['Ask', 'Who is holding this, and where are they standing? A driver waiting for a fare and a technician beside 240 battery cells need very different screens.'],
    ['Draw', 'More than one answer, side by side, before picking. The service board in Rickshaw was laid out three ways.'],
    ['Break', 'Then the bad days: wrong code, no match, limit reached, nothing loaded. Those screens get drawn too, not left for later.'],
    ['Fold', 'A brochure opens one panel at a time, and so does an app. Decide what people meet first, and tuck the rest behind it.'],
  ],

  about: {
    lead: 'Yuvaraj',
    rest: 'studied engineering, then went back to school for design.',
    facts: [
      ['Now', 'Product designer at Algorizz, since March 2025'],
      ['Before', 'UX consultant on retainer for a profit-and-loss app made for women who run small businesses, 2024 to 2025'],
      ['Studied', 'UX/UI design at AND Academy, 2023 to 2024. Information science at CMR Institute of Technology, 2019 to 2023'],
      ['Based in', 'Bangalore, India'],
      ['Speaks', 'English, Hindi and Tamil'],
    ],
  },

  contact: {
    title: 'Got something people will have to touch?',
    email: 'yuvarajm101@gmail.com',
    links: [['LinkedIn', 'https://www.linkedin.com/in/yuvaraj-m-4a3881265/'], ['Behance', 'https://www.behance.net/mazino'], ['Email', 'mailto:yuvarajm101@gmail.com']],
  },
};
