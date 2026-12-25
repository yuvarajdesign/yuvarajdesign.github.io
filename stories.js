/* ------------------------------------------------------------------
   The case studies. Each chapter has a `type` that decides how it is laid out:

   steps   words on one side, a phone that changes as you read
   tall    one long screen inside a phone, travelling as you scroll
   strip   a row of phones you can pull sideways
   side    a few phones next to a short text
   wide    big desktop screens on colour
   play    something to use, from worlds.js

   House rule: no client names, anywhere.
   ------------------------------------------------------------------ */
window.STORIES = {
  order: ['rickshaw', 'power-plant', 'handshake', 'clinic', 'prize-pool', 'piecework'],

  rickshaw: {
    title: 'Rickshaw', line: 'tells a driver whether the battery will last the day.', demo: 'battery', tag: 'Drag to charge it',
    tone: '#0a7d3e', ink: '#ffffff', mention: 'Two mobile apps for electric rickshaws',
    lead: 'An electric rickshaw earns while it moves. If the battery stops, so does the day’s income. Many drivers also buy that battery on a loan, from the same company that has to keep it healthy.',
    more: 'So there are two apps around one battery. The driver’s app answers “can I keep going?”. The staff app helps the people who sell, finance and repair it.',
    facts: [['What', 'Driver app and staff app, both mobile'], ['When', 'February to September 2026'], ['My part', 'Every mobile screen shown here. A co-designer made the web portal, so it is not on this page.'], ['Language', 'English, with a Hindi switch in the assistants']],
    chapters: [
      { type: 'tall', name: 'Home', img: 'rickshaw-home', h: 'The battery comes first. Everything else waits its turn.', p: ['A driver checks this at the side of the road, between passengers. The first thing on screen is a gauge, the kilometres left and the temperature.', 'Then the map with the battery on it, the week’s distance in bars, and further down the benefits and the shop. The order is the design. The least urgent thing is the furthest away.'] },
      { type: 'side', name: 'States', imgs: [['rickshaw-states', 'Good, moderate and two kinds of trouble', 'long'], ['rickshaw-critical', 'Zero charge, on the full screen']], h: 'Four states, and only the bad ones ask for something.', p: ['When things are fine, the card says “Good” and leaves it there. “Moderate” changes one word and one colour.', 'When the battery needs service, a dashed red box opens above the gauge with a single button in it. And when there is no reading, range and temperature show a dash. An honest blank beats a wrong number.'] },
      { type: 'steps', name: 'Loan check', h: 'A loan check that warns you first.', steps: [
        ['rickshaw-loan-ask', 'One try, said out loud', 'The eligibility check can only run once. So the sheet says that in red before the button, not in small print after it.'],
        ['rickshaw-loan-yes', 'Yes is one line', 'The answer, the date it was checked, and someone to call. No score, no percentages, no confetti.'],
        ['rickshaw-loan-no', 'No is one line too', 'The same layout, the same button. A driver who is turned down still gets a person to talk to.'],
      ] },
      { type: 'strip', name: 'Benefits', h: 'Help is no use if nobody finds it.', p: ['Service cover, insurance, a helpline, government schemes, free lessons for a driver’s children. That is a lot to offer, and easy to lose in a menu. So it all sits behind two Hindi words: Suvidha for convenience, Suraksha for protection.'], imgs: [['rickshaw-benefits', 'Suvidha: things that make the day easier'], ['rickshaw-protection', 'Suraksha: things that protect you'], ['rickshaw-km', 'Distance and charge, day by day'], ['rickshaw-login', 'A phone number is enough to get in']] },
      { type: 'steps', name: 'Assistants', h: 'Two assistants, kept apart on purpose.', p: ['The staff app has two helpers. Battery IQ answers general questions. Battery Doctor looks at one real battery.'], steps: [
        ['rickshaw-staff', 'One button, always in reach', 'Staff open the app to see what is urgent: how many batteries are waiting, and for how long. Service Genie floats above all of it.'],
        ['rickshaw-genie', 'Pick your helper', 'The button splits in two. You choose the kind of question before you type it.'],
        ['rickshaw-iq', 'The general one explains', 'Ask how to spot a failing battery and you get signs to look for, in the order you would check them.'],
        ['rickshaw-iq-wrong', 'Wrong desk? It walks you over', 'Type a battery number into the general helper and it recognises it. It says so, and offers a button to the other one, instead of guessing at an answer.'],
        ['rickshaw-doctor', 'The other one asks for a number', 'Recent battery numbers are one tap away, because nobody enjoys typing CIN25D0178 on a phone.'],
      ] },
      { type: 'tall', name: 'Diagnosis', img: 'rickshaw-diagnosis', flip: true, h: 'A diagnosis you can hand to someone else.', p: ['Battery Doctor’s answer is not a chat bubble. It is a short report: what this battery is, a health score, what its live signals say, its service history, and the likely cause.', 'The verdict and the evidence sit together, so a technician can disagree with it.'] },
      { type: 'trio', name: 'One board, three ways', h: 'The same numbers, laid out three ways.', p: ['How late is each repair? Before settling on a service board I put three side by side.'], imgs: [['rickshaw-board-1', 'Six small tiles. Quick to scan, but 31 of how many?'], ['rickshaw-board-2', 'Each count gets its total. The oldest work gets the widest tile.'], ['rickshaw-board-3', 'One row each, with what is already resolved. The most honest, and the longest.']] },
    ],
  },

  'power-plant': {
    title: 'Power plant', line: 'is field work for the people who keep village grids running.', demo: 'cells', tag: 'Hold the microphone',
    tone: '#0f56a8', ink: '#ffffff', mention: 'A mobile app for field crews',
    lead: 'Far from the main grid, some villages run on their own small power plants: solar panels, a room full of batteries, a generator for backup, and poles carrying the lines out to homes and shops.',
    more: 'Electricians, supervisors and generator mechanics keep them alive. This app is their to-do list, their logbook and their safety check, and they use it standing up.',
    facts: [['What', 'Mobile app for several kinds of field staff'], ['When', 'October 2025 to April 2026'], ['My part', 'Flows and screens for the crews’ app'], ['Themes', 'Dark and light, from one set of parts']],
    chapters: [
      { type: 'tall', name: 'The day', img: 'plant-home', h: 'Open it and the day is already sorted.', p: ['Two kinds of work reach a crew: things wrong at the plant, and things wrong at someone’s house. Every plant card shows both counts, and how many are urgent.', 'Under that is the plant’s own pulse. Is it online, what is it generating, how full are the batteries. You know what you are walking into before you set off.'] },
      { type: 'steps', name: 'By voice', h: 'Two hundred and forty readings, two busy hands.', p: ['A battery bank is hundreds of cells, and every one needs its voltage written down. By thumb, that is hundreds of chances to slip.'], steps: [
        ['plant-voice-1', 'Type it or say it', 'The form asks how you want to do this. Typing never goes away, because a generator room can be loud.'],
        ['plant-voice-2', 'It waits for you', 'One cell at a time, with its number in large type. The line stays flat until you speak.'],
        ['plant-voice-3', 'It shows what it heard', 'You see 3.43 V before it is saved. Heard wrong? Say it again, or fix it by hand.'],
        ['plant-voice-4', 'Then moves on by itself', 'Cell 1 updated, cell 2 ready. The phone can stay in your pocket hand.'],
      ] },
      { type: 'side', name: 'Tickets', imgs: [['plant-form', 'The visit form', 'long'], ['plant-tickets', 'What it turned into']], h: 'Fill in the form and the paperwork writes itself.', p: ['A visit is a list of small checks. Meter, supply, wiring, breaker: good or faulty.', 'Tap “faulty” three times and the last page has three repair tickets waiting, already named. You check them and confirm. Nobody has to remember to report it later.'] },
      { type: 'steps', name: 'Lockout', h: 'Before anyone touches a wire.', p: ['Lockout means the power is off, locked, and everyone knows who has the key. On screen it is one button with three lives.'], steps: [
        ['plant-lock-1', 'Ask', 'One request per plant. The button carries a padlock, so it never reads as just another blue button.'],
        ['plant-lock-2', 'Wait', 'The request is out. How long ago, and who has not answered yet, are both on the card.'],
        ['plant-lock-3', 'Locked', 'Red, with the time it started and the time it should end. Every colleague who opens the list sees it.'],
      ] },
      { type: 'play', name: 'Dark and light', demo: 'complaints', tag: 'Drag from night to noon', h: 'Black for a dark plant room. White for the midday sun.', p: ['Both themes share every part, so a crew can switch without learning anything twice. Red and amber keep their meaning in each.'] },
      { type: 'strip', name: 'The rest', h: 'The rest of the round.', p: ['Poles, trips, complaints and generator checks all follow the same pattern: where am I, what is wrong, what do I do now.'], imgs: [['plant-score', 'A generator check, scored. The score says what was skipped, not who to blame.'], ['plant-customers', 'Work at people’s homes'], ['plant-tasks', 'Work at the plant'], ['plant-poles', 'Every pole, and who hangs off it'], ['plant-brief', 'One complaint, with the clock running'], ['plant-trip', 'A trip starts with where and why']] },
    ],
  },

  handshake: {
    title: 'Handshake', line: 'is for meeting people for work, one card at a time.', demo: 'deck', tag: 'Swipe a card',
    tone: '#b9cf82', ink: '#14160c', mention: 'A mobile networking app',
    lead: 'Most work networks feel like filing. You collect names, then never speak. This app borrows the simplest gesture on a phone and points it at people you might actually want to work with.',
    more: 'You see a face, a name and what they do. Swipe, and if they swipe too, you are both in a chat with something to say.',
    facts: [['What', 'Mobile app, from sign-up to chat'], ['When', 'June to September 2025'], ['My part', 'The screens on this page. The paid plans were a co-designer’s work, so I left them out.'], ['Feel', 'Near-black, one lime, big photos']],
    chapters: [
      { type: 'strip', name: 'Saying hello', h: 'Sign-up that talks like a person.', p: ['Instead of one long form there are short pages with a couple of questions each. The first answer you give is your name, and the pages greet you with it.', 'The hints joke a little. Under the birthday box: “We’ll send cupcakes… Not really.”'], imgs: [['shake-start', 'What this is, in one line'], ['shake-name', 'Your name, and the cupcakes'], ['shake-bio', 'Who you are, with help writing it'], ['shake-where', 'Where you work and who you hope to meet']] },
      { type: 'steps', name: 'Swipe to chat', h: 'From a stranger to “Hi” in three moves.', steps: [
        ['shake-pitch', 'A face, then a voice', 'The photo fills the card. A short video pitch sits in the corner, so you can hear someone before you decide.'],
        ['shake-swipe', 'One gesture', 'The card tilts with your thumb. You always feel which way it is going before you let go.'],
        ['shake-match', 'Connection made', 'The one moment the whole screen turns lime. The only thing to do next is say hi.'],
        ['shake-chat', 'And now talk', 'People can be passed along inside a chat as a card, the way you would introduce two friends.'],
      ] },
      { type: 'side', name: 'Circles', imgs: [['shake-orbit', 'Your people, by how close they are'], ['shake-orbit-open', 'Tap one and they come forward']], h: 'Your contacts are not a list. They orbit.', p: ['A list gives everybody the same importance. Here you sit in the middle, with the people closest to you on the inner ring and everyone else further out.', 'Tap a face and the rest blurs, so you are looking at a person again.'] },
      { type: 'tall', name: 'Cards', img: 'shake-cards', flip: true, h: 'Colour helps you remember who was who.', p: ['Every saved contact is a small card in its own colour. You may forget the name, but you will remember they were the purple one.', 'Two actions on each: write to them, or share them.'] },
      { type: 'side', name: 'Pitch numbers', imgs: [['shake-stats-2', 'Better than last time?'], ['shake-stats-1', 'When did it peak?']], h: 'Numbers with a sentence attached.', p: ['After you post a pitch you want to know one thing: did it land? So the chart comes with an answer in words. “27% more likes than your last reel.”', 'The curve is underneath for anyone who wants to check.'] },
    ],
  },

  clinic: {
    title: 'Clinic', line: 'follows one order through five pairs of hands.', demo: 'relay', tag: 'Drag the order along',
    tone: '#17914a', ink: '#ffffff', mention: 'Five people, five screens, one order',
    hands: [['With the admin', '#a8286d'], ['With the doctor', '#06a592'], ['At the clinic', '#17914a'], ['With the rider', '#5650d8'], ['With the customer', '#17914a']],
    lead: 'Someone orders medicine on their phone. Before it reaches the door, an admin reads it, a doctor may have to write it up, a clinic packs it and a rider carries it.',
    more: 'It is the same order the whole way. But each of those people needs to see something different, and do something different. So this page follows it, from the first person who touches it to the one who was waiting for it.',
    facts: [['What', 'Admin and clinic portals, a doctor app, a rider app, and a redesigned patient app'], ['When', 'August 2025 to August 2026'], ['My part', 'The new screens on this page. The “before” near the end is the app as I received it.'], ['Covers', 'Medicine, lab tests, doctors, delivery, returns']],
    chapters: [
      { type: 'tour', at: 0, tone: '#7a1c4e', name: 'The admin', h: 'First, somebody has to see everything.', p: ['Every order, appointment, lab test and return lands with the admin. The job is to notice what is stuck, and get it moving.'], steps: [
        ['admin-overview', [0, 0, 1, 1], 'The whole day on one page', 'Medicine, returns, appointments and lab tests, all in columns. Work moves from left to right.'],
        ['admin-overview', [.118, .075, .44, .44], 'Columns named after the hold-up', 'Pending admin. Rx review. Payment pending. Clinic pending. You don’t ask where an order is. You look at the column it is sitting in.'],
        ['admin-orders', [.6, .17, .4, .44], 'Every row says what to do next', 'Blue needs a prescription. Teal needs packing. Amber is waiting for approval. The button is the status.'],
        ['admin-assign', [.14, .43, .6, .32], 'No prescription? Ask a doctor', 'The admin can write it up from what the patient sent, or pick a doctor and pass it on.'],
        ['admin-waiting', [.14, .43, .6, .32], 'Then it waits, in plain sight', 'The green button turns amber: waiting for prescription. The order is in someone else’s hands now, and the page says so.'],
      ] },
      { type: 'steps', at: 1, tone: '#0a7f78', name: 'The doctor', h: 'Then a doctor’s phone lights up.', p: ['Doctors see patients in three ways here: on a call, in the room, or only on paper. The app is built around those three.'], steps: [
        ['doc-home', 'Three queues, three colours', 'Blue for calls. Green for people in the room. Lilac for prescriptions that need writing, which is where our order turns up. The switch at the top says whether the doctor is in.'],
        ['doc-records', 'Read before you write', 'Conditions, allergies, family history. A section with nothing in it says “no records”, so nobody opens it to find out.'],
        ['doc-call', 'One page for the whole visit', 'Call buttons at the top. Then complaints, diagnosis, tests and medicines, in the order a visit really goes.'],
        ['doc-dose', 'Medicine that changes over time', 'Some doses come down in steps. Each step gets its own card, with a small “then” in between.'],
      ] },
      { type: 'play', at: 1, demo: 'taper', tag: 'Write a prescription', name: 'Tapering doses', h: 'Two tablets, then one, then none.', p: ['“Two, three times a day for a week, then one in the morning and one at night, then stop.” Try saying that to a form with a single box for the dose. So the form got a second box, and a third. Change it below and the paper keeps up.'] },
      { type: 'twin', at: 2, tone: '#5a123a', name: 'A swap', h: 'One note, two readers.', p: ['Sometimes a medicine is out, and something else goes in the box. Whoever makes the swap leaves a note on that line. The customer is told too, before they pay.'], a: ['admin-replaced', 'In the portal: what replaced it, how many, and the note, right on the row.', [.4, .6, .36, .38]], b: ['clinic-swap', 'On the phone: what went out, what came in, and what that does to the price.'] },
      { type: 'doors', at: 2, name: 'The clinic', h: 'A clinic has two front doors.', p: ['Some orders come in through the app. Some people come in through the actual door.'], doors: [
        { cls: 'd-on', h: 'From<br>the app', p: 'By now it is approved and paid for. So each row has one button left: dispatch. Pick a driver, and it is out.', img: 'desk-online', card: ['desk-driver', 'Choosing a driver', [.145, .085, .35, .2]] },
        { cls: 'd-off', h: 'At the<br>counter', p: 'Someone is standing right there. Add medicines, count strips or loose tablets, take cash, online, or a bit of both.', img: 'desk-counter' },
      ] },
      { type: 'steps', at: 3, tone: '#5650d8', name: 'The rider', h: 'Then it has to find the right door.', p: ['The rider’s app is purple, so nobody working on both ever confuses them. It is made for someone holding a bag of medicine in the other hand.'], steps: [
        ['rider-home', 'How is today going?', 'Ongoing, pending, completed. Then the next delivery, with one obvious button.'],
        ['rider-map', 'Go', 'The route, the time left, the distance. A call button, in case the gate is locked.'],
        ['rider-batch-1', 'Is this the right box?', 'When medicine comes back, the rider types the last four digits of the batch number. Four, not fourteen.'],
        ['rider-batch-2', 'Match', 'Green, and Accept wakes up.'],
        ['rider-batch-3', 'No match', 'Red, and Accept stays asleep. The only way on is to check again or reject. A tired rider cannot wave the wrong box through.'],
      ] },
      { type: 'play', demo: 'before', tag: 'Drag between old and new', name: 'The customer', h: 'And here is who it was all for.', p: ['The app I was handed did a lot, but everything in it had the same volume: every product, banner and category asking at once.', 'With four other people handling the order, the customer’s app can afford to be quiet. Most of the redesign was turning things down.'] },
      { type: 'steps', at: 4, name: 'No prescription', h: 'No prescription is not a dead end.', p: ['Some medicines need one, and many people do not have it to hand. The old cart said “Rx required” in red and offered nothing else. Now there is a doctor on the other side.'], steps: [
        ['clinic-cart-pay', 'Two ways forward', 'Upload the prescription, or continue without one. Both are normal choices, side by side in the cart, with the full price already underneath.'],
        ['clinic-norx-1', 'A phone number, that’s all', 'The sheet says what will happen: someone calls to confirm the order. The consultation fee is crossed out, and it says free.'],
        ['clinic-norx-2', 'Somebody is on it', 'While a doctor is being found, the screen says so, says it may take a few minutes, and lets you cancel.'],
        ['clinic-norx-3', 'Back in the same cart', 'Nothing was lost. The doctor now has a place in the order, and if you find the paper after all, you can still upload it.'],
      ] },
      { type: 'strip', at: 4, name: 'Plain dealing', h: 'Say it before they pay.', p: ['Most trouble with an order comes from a surprise. So the surprises go up front.'], imgs: [['clinic-guide', 'What a valid prescription looks like, before you photograph the wrong page'], ['clinic-rx', 'Your upload, visible in the cart'], ['clinic-doctor', 'Who the doctor is, and when they are free next'], ['clinic-track', 'Where it is, and how long'], ['clinic-return', 'A return, step by step, down to the refund']] },
      { type: 'strip', name: 'More screens', h: 'The quieter corners.', p: [], imgs: [['clinic-checks', 'Health checks, with the price and the wait on every card'], ['doc-history', 'For the doctor: every past visit, by month'], ['clinic-doctors', 'Finding the right kind of doctor'], ['clinic-reschedule', 'Moving an appointment, with the old one still in view'], ['rider-return', 'For the rider: a return, checked item by item'], ['clinic-start', 'The first screen']] },
    ],
  },

  'prize-pool': {
    title: 'Prize pool', line: 'runs trading contests where everyone can see who gets what.', demo: 'podium', tag: 'Pull the columns',
    tone: '#2b1766', ink: '#ffffff', mention: 'A web app for trading contests',
    lead: 'A new token needs people to trade it. So its makers set aside some money and hold a contest: trade during these days, and share the pool by how well you place.',
    more: 'That only works if both sides trust the rules. The people paying need to know exactly what they are launching. The people trading need to know exactly where they stand.',
    facts: [['What', 'Web app, desktop and mobile'], ['When', 'January to July 2026'], ['My part', 'The screens on this page, from launch to results'], ['For', 'Teams who fund contests, and traders who join them']],
    chapters: [
      { type: 'launch', name: 'Launching', h: 'Big money, small steps.', p: ['Starting a contest locks real funds. So it happens one decision at a time, and a receipt writes each one down.'], steps: [
        ['prize-type', [.10, .165, .80, .81], 'What kind of contest?', 'Five kinds, one choice. Nothing else on the page wants your attention yet.', [['Network', 'Polygon (POL)'], ['Campaign type', 'Market Making']]],
        ['prize-details', [.10, .165, .80, .81], 'When, where and with what?', 'Dates, exchange, token, limits. Next stays dim until the page is really finished.', [['Exchange', 'MEXC Global'], ['Trading pair', 'XIN/USDT0'], ['Start date', '12th Jan 26'], ['End date', '14th Jan 26']]],
        ['prize-approve', [.10, .165, .80, .81], 'How much is in the pool?', 'This is the money part, so it gets a page of its own, with the maximum spelled out first.', [['Daily targets', '31 USDT0'], ['Escrow amount', '451']]],
        ['prize-review', [.12, .14, .76, .76], 'One final look', 'There is nothing new to read here. It is the same receipt you have been watching, and one last chance to change your mind.', [['Reward distribution', '3 positions']]],
      ] },
      { type: 'play', demo: 'hundred', tag: 'Try both', name: 'The split', h: 'It has to add up to a hundred.', p: ['My first wireframe used sliders for the prizes. Sliders feel lovely, and they are terrible at landing on exactly 35.', 'So the final version has plus, minus, and a bar that tells you what is still missing. Don’t take my word for it.'] },
      { type: 'play', demo: 'rank', tag: 'Climb the ladder', name: 'Where you stand', h: 'Number 14 deserves to know it is number 14.', p: ['The page for a running contest puts your place in a bright strip right above the prizes. If you are not winning anything yet, it says that too, in words.'] },
      { type: 'tour', name: 'Autojoin', h: 'Tell it once what you like.', p: ['Joining every contest by hand gets old fast. So traders say what they care about, and matching contests are joined for them.'], steps: [
        ['prize-prefs', [.12, .115, .76, .2], 'One switch', 'Everything below it belongs to it. Turn it off and nothing is joined for you.'],
        ['prize-prefs', [.12, .32, .76, .31], 'Then be picky', 'Kinds of contest, exchanges, tokens. Pick them one by one, or take them all.'],
        ['prize-prefs', [.12, .8, .76, .2], 'Don’t leave it half done', 'Change something and a bar slides in to say it is not saved yet. Discard or save. It waits.'],
      ] },
      { type: 'lean', name: 'Bad days', h: 'Something went wrong. Say so nicely.', p: ['Signed out, nothing joined, server down: each gets its own screen, says whose fault it is, and gives you one thing to do.'], imgs: [['prize-error', 'It is us, not you. “This is on our end, please try again in a moment.”'], ['prize-signin', 'You are not signed in. Here is the button.']] },
      { type: 'side', name: 'On a phone', imgs: [['prize-m-list', 'Contests', 'long'], ['prize-m-prefs', 'Preferences', 'long']], h: 'The table becomes a stack.', p: ['Six columns do not fit on a phone. Each contest turns into a card with two numbers that matter, the target and the pool, and two buttons.'] },
    ],
  },

  piecework: {
    title: 'Piecework', line: 'is small paid tasks, by day or by night.', demo: 'lamp', tag: 'Flip the switch',
    tone: '#e8175f', ink: '#ffffff', mention: 'A web app for small online tasks',
    lead: 'Draw a box around the car. Say what is in this picture. Computers learn from thousands of tiny answers like these, and somebody gives every one of them.',
    more: 'This is where those people find work, claim it and keep track of it. Some do it at a desk, some on a phone after dinner. So it had to be quick, and kind to tired eyes.',
    facts: [['What', 'Web app, desktop and mobile'], ['When', 'May to July 2026'], ['My part', 'The screens on this page, in both themes'], ['Themes', 'Light and dark. The switch above runs this whole site too.']],
    chapters: [
      { type: 'steps', name: 'On a phone', h: 'Find it, claim it, keep going.', steps: [
        ['piece-m-jobs', 'Who has work', 'Each source shows what it pays and how many tasks are open, before you tap anything.'],
        ['piece-m-types', 'What kind', 'A small sheet lists the kinds of task and how many there are of each.'],
        ['piece-m-tasks', 'Is it worth it', 'Pay and time limit sit right above the button. You can read the instructions first without claiming anything.'],
        ['piece-m-claimed', 'Claimed', 'You stay where you are. A bucket at the bottom counts what you have taken, so you can pick several and start when you are ready.'],
      ] },
      { type: 'wide', name: 'At a desk', h: 'The same thing, with more room.', p: ['On a big screen the task list opens over the job page instead of replacing it. Close it and you are back exactly where you were.'], imgs: [['piece-jobs-light', 'Sources of work'], ['piece-tasks-light', 'Tasks, with the bucket keeping count'], ['piece-mine-light', 'What you have claimed']] },
      { type: 'wide', name: 'The limit', two: true, h: 'Out of tasks is a screen too.', p: ['There is a daily limit on one kind of task. A plain “limit reached” would be a closed door, so this one has a clock that says when it opens, and a button to other paid work until then.'], imgs: [['piece-limit-light', 'By day'], ['piece-limit-dark', 'By night']] },
      { type: 'wide', name: 'Signing up', h: 'One loud moment.', p: ['Everything inside is quiet, because people look at it for hours. The front door is where the colour goes.'], imgs: [['piece-signup', 'Sign-up']] },
    ],
  },
};
