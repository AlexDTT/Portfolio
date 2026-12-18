// What Flint says and how he picks what to say next.
// He talks simply: no articles, tripled words for emphasis and "question"
// at the end of a question. All original lines, many of them jokes.

// Lines for any time, by topic.
export const TOPICS = {
  security: [
    "Why hacker cross road, question? Other side not validated.",
    "Knock knock. Who there, question? ' OR 1=1 --",
    "I tell UDP joke. Maybe you get. Maybe not.",
    "I tell TCP joke. You get. You acknowledge. I tell again.",
    "Exist 10 kinds of friend. Binary and not.",
    "Password is 'password'. Bad bad bad.",
    "Cookie say admin. Server believe. Stupid stupid stupid.",
    "Never trust client. Never never never.",
    "Sanitize input, friend. Always.",
    "Patch Tuesday. Panic Wednesday.",
    "I try admin admin. It work. Humans strange.",
    "Two-factor good. I have five hands. Five factors.",
    "Root access, question? I am rock. Always root.",
    "Email say I win prize. I am alien. Suspicious.",
    "Captcha ask: are you robot, question? I am rock. I click no.",
    "Hash is one way. Like trip to Tau Ceti.",
    "Encrypt everything. Even this sentence.",
    "Bug in production. Not me. Different bug.",
    "Error 418. I am not teapot. I am rock.",
    "You try turning planet off and on, question?",
    "Works on my planet.",
    "Firewall is wall made of fire. Good name. Scary.",
    "Zero-day exploit, question? Erid day is longer. Worse.",
    "Phishing email want password. I do not even know what fish is.",
    "SQL injection sound like medicine. Is not. Is poison.",
    "Brute force attack, question? I have five arms. Good at brute force.",
  ],
  space: [
    "Black hole is /dev/null of space.",
    "Tau Ceti warm. Good good good.",
    "How astronaut plan party, question? They planet.",
    "Space has no air. Also no wifi. Worse.",
    "Light take years to arrive. Like my emails.",
    "Orbit is falling and missing. Good good good trick.",
    "I wave at star. Star not wave back. Rude.",
    "Vacuum of space is bad. No sound. Cannot talk.",
    "Relativity make time strange. Now my clock wrong.",
    "Why star go to school, question? To get brighter. Stupid joke.",
  ],
  // himself, Alex and the site
  me: [
    "I am not bug. I am friend.",
    "I float here all day. Is my job. Also my problem.",
    "I have no eyes. I read source code by sound.",
    "I talk in music. Is not singing. Is talking.",
    "Hire Alex. Is good human.",
    "Alex find bug. Happy happy happy.",
    "Alex break thing. Then fix thing. Is engineer.",
    "Homelab is small universe. Alex is boss of it.",
    "I eat heavy metals. Your server rack look delicious.",
  ],
};

// Lines that only make sense at a certain moment.
export const MOMENTS = [
  { when: (c) => c.clicks <= 2, line: "You click me. Why, question?" },
  { when: (c) => c.burst >= 4, line: "Stop click. I have feelings. Five of them." },
  { when: (c) => c.burst >= 4, line: "Rate limit. I wait. I am patient patient patient rock." },
  { when: (c) => c.clicks >= 8, line: "You still clicking, question? Leaky brain." },
  { when: (c) => c.decrypted >= 1, line: "Amaze! You found secret message." },
  { when: (c) => c.decrypted >= 3, line: "Caesar cipher is easy. You decrypt fast. Good good good." },
  { when: (c) => c.path.includes("/writeups"), line: "You read write-ups, question? Smart human." },
  { when: (c) => c.path.includes("/writeups"), line: "Natas level 18 hard, question? Alex try try try." },
  { when: (c) => c.path === "/", line: "Download CV, question? Good plan." },
  {
    when: (c) => c.hour >= 23 || c.hour < 6,
    line: "Sleep, human. I watch you sleep. Wait. Humans find that weird. I watch stars.",
  },
];

// Lines about how close he is to the black hole, one list per stage of the fall.
export const STAGE_LINES = [
  [
    "Nice view. Big black circle. Very very very calm.",
    "I float. No lock. No hook. Freedom.",
    "Gargantua, question? Is just big drain. Nothing to worry.",
    "Space is quiet here. Too quiet.",
    "I orbit. Is like falling, but with confidence.",
  ],
  [
    "Something pull leg. All five legs.",
    "Gravity is strong strong strong. I did not consent.",
    "I drift closer. Is not my decision.",
    "Tidal force, question? I prefer tidal friend.",
    "Event horizon is like privacy policy. Nobody read. Everybody fall in.",
  ],
  [
    "Help help help! Throw rope! Throw lock! Anything!",
    "I reach. Nothing to grab. Space has no handle.",
    "You click me. Good. Click more. Pull me out.",
    "Escape velocity, question? I have walking velocity.",
    "This is bad bad bad. Very bad orbit.",
  ],
  [
    "I spin. Universe spin. Which is real, question?",
    "Dizzy dizzy dizzy. Rock not made for spin cycle.",
    "Time go slow here. One hour here, seven years for you. Hire Alex fast.",
    "Spinning like bad password hash. No salt.",
  ],
  [
    "I become spaghetti. Not good spaghetti.",
    "Long long long Flint. Too long.",
    "Information not lost. Is just very very stretched.",
    "Black hole is /dev/null. I am being piped.",
    "Goodbye, friend. See you on other side. Maybe.",
  ],
];

// A line nobody decrypted may come round again, but only after this many others.
const UNREAD_GAP = 8;

// Picks his lines. In order:
//  1. the first click in a stage of the fall gets a line about that stage
//  2. otherwise, often, a line that fits the moment
//  3. otherwise a stage line or one from another topic than last time
// and never one already read while there is a fresh one to say. `memory` is
// plain data, so the caller can keep it for the visit.
export function createLines(memory = {}, random = Math.random) {
  const m = { count: 0, said: {}, stage: -1, topic: "", decrypted: 0, ...memory };
  const any = (list) => list[Math.floor(random() * list.length)];
  const fresh = (list) =>
    list.filter((line) => {
      const last = m.said[line];
      return !last || (!last.read && m.count - last.at > UNREAD_GAP);
    });
  const all = Object.values(TOPICS).flat();

  // context: { stage, clicks, burst, path, hour }
  const choose = (context) => {
    const c = { ...context, decrypted: m.decrypted };
    const stageLines = fresh(STAGE_LINES[c.stage]);
    if (c.stage !== m.stage && stageLines.length) return any(stageLines);

    const moments = fresh(MOMENTS.filter((x) => x.when(c)).map((x) => x.line));
    if (moments.length && random() < 0.6) return any(moments);
    if (stageLines.length && random() < 0.35) return any(stageLines);

    const open = Object.keys(TOPICS).filter((t) => fresh(TOPICS[t]).length);
    const topics = open.length > 1 ? open.filter((t) => t !== m.topic) : open;
    if (topics.length) {
      // weighted by what is left, so every topic lasts about as long
      const left = topics.flatMap((t) => fresh(TOPICS[t]).map((line) => [t, line]));
      const [topic, line] = any(left);
      m.topic = topic;
      return line;
    }
    // heard it all: start over with the ones said longest ago
    const oldest = [...all].sort((x, y) => m.said[x].at - m.said[y].at);
    return any(oldest.slice(0, Math.ceil(oldest.length / 3)));
  };

  return {
    memory: m,
    next(context) {
      const line = choose(context);
      m.count += 1;
      m.stage = context.stage;
      m.said[line] = { at: m.count, read: m.said[line]?.read ?? false };
      return line;
    },
    read(line) {
      m.decrypted += 1;
      if (m.said[line]) m.said[line].read = true;
    },
  };
}
