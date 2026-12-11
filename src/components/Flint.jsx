import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import Decrypt from "./Decrypt.jsx";
import SHEET from "../assets/flint-lock.webp";
import "./Flint.css";

// Flint and the padlock logo: one sprite sheet (src/assets/flint-lock.webp,
// fingerprinted by Vite so a cached old sheet never meets new frame sizes)
// of 6 rows, 7 frames each, with the padlock on the same spot in every frame.
// Rows 0-3 happen on the lock (picking it open, repairing it, swinging,
// singing); rows 4-5 happen under it (guitar on a rock, a goalkeeper save).
const [PICK, FIX, SWING, SING, GUITAR, GOAL] = [0, 1, 2, 3, 4, 5];

const reducedMotion = () =>
  window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
const rand = (min, max) => min + Math.random() * (max - min);
const pick = (list) => list[Math.floor(Math.random() * list.length)];

// What Flint says, sent as hex. Click the bytes to decrypt them.
// He talks simply: no articles, tripled words for emphasis and "question"
// at the end of a question. All original lines, many of them jokes.
const MESSAGES = [
  // security jokes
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
  "Rate limit. I wait. I am patient patient patient rock.",
  "Error 418. I am not teapot. I am rock.",
  "You try turning planet off and on, question?",
  "Works on my planet.",
  "Firewall is wall made of fire. Good name. Scary.",
  "Zero-day exploit, question? Erid day is longer. Worse.",
  "Phishing email want password. I do not even know what fish is.",
  "SQL injection sound like medicine. Is not. Is poison.",
  "Brute force attack, question? I have five arms. Good at brute force.",

  // space jokes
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

  // about me, Alex and the site
  "I am not bug. I am friend.",
  "You click me. Why, question?",
  "Stop click. I have feelings. Five of them.",
  "I hang here all day. Is my job.  ",
  "I have no eyes. I read source code by sound.",
  "I talk in music. Is not singing. Is talking.",
  "Hire Alex. Is good human.",
  "Download CV, question? Good plan.",
  "Natas level 18 hard, question? Alex try try try.",
  "Alex find bug. Happy happy happy.",
  "Alex break thing. Then fix thing. Is engineer.",
  "Homelab is small universe. Alex is boss of it.",
  "You read write-ups, question? Smart human.",
  "Hex is easy. You decode fast. Good good good.",
  "Sleep, human. I watch you sleep. Wait—humans find that weird. I watch stars.",
  "You still clicking, question? Leaky brain.",
  "I eat heavy metals. Your server rack look delicious.",
  "Amaze! You found secret message.",
];
// Lines about what he is doing right now; about half his answers use these.
const ACTIVITY_LINES = {
  lock: [
    "Every lock open. Need time. Lots of time.",
    "Pick lock. Fix lock. Pick lock. Is job security.",
    "Lock say click. Amaze amaze amaze.",
    "I find hole in lock. I patch hole. Responsible disclosure.",
    "I fix lock better than before. Now harder to pick. Bad for me.",
    "Seven moves to open. I count. You not see.",
    "No key, question? Key is for people with patience. I have arms.",
  ],
  swing: [
    "I swing. Lock hold. Good good good.",
    "Hanging is cardio now.",
    "No ground in space. I hang on everything.",
    "Five arms. Need one to hang. Other four show off.",
    "Swing is test. Lock pass. Shackle strong.",
    "If I fall, question? I am rock. Floor break, not me.",
  ],
  guitar: [
    "Alex play guitar. I also make chords. Is how I talk.",
    "Six strings. Five hands. One hand rest.",
    "I play metal. I am made of metal. Fair fair fair.",
    "Metal music loud. Shell vibrate. I like.",
    "Guitar talk like me. Only chords. Good language.",
    "I sit on rock. Rock sit on nothing. Who is boss, question?",
  ],
  goal: [
    "Football, question? Five legs. I best goalkeeper.",
    "Ball come fast. Rock come faster.",
    "Goalkeeper is firewall for football. Nothing pass.",
    "I save ball. Who save server, question? Patch it.",
    "Penalty kick, question? I block. Rate limit for goals.",
    "Ball is round. Planet is round. I save both.",
  ],
};

const toHex = (text) =>
  [...new TextEncoder().encode(text)]
    .map((b) => b.toString(16).padStart(2, "0"))
    .join(" ");

// Flint's voice, inspired by how film sound designers have built alien voices: no electronic
// beeps but organic, musical sounds. The main voice is a breathy ocarina
// playing short phrases in eighth and quarter notes; low notes are a wobbly,
// whale-like hum (they used a water jug and humpback whales); bird-like clucks
// and chirps are mixed in; a question ends in a fast rising cluck; and a
// short echo stands in for the granite slabs they played it through.

// Ocarina range, on a pentatonic scale so phrases always sound tuneful.
const NOTES = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5];
const LOW_NOTES = [130.81, 146.83, 174.61, 196.0];

let audio = null;
let noise = null;

function getAudio() {
  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  if (!AudioCtx) return null;
  if (!audio) {
    audio = new AudioCtx();
    // one second of white noise, reused for the breath in every note
    noise = audio.createBuffer(1, audio.sampleRate, audio.sampleRate);
    const data = noise.getChannelData(0);
    for (let i = 0; i < data.length; i += 1) data[i] = Math.random() * 2 - 1;
  }
  if (audio.state === "suspended") audio.resume();
  return audio;
}

// A short, resonant echo, like sound ringing in stone.
function stoneEcho(ctx, out) {
  const input = ctx.createGain();
  const delay = ctx.createDelay();
  const feedback = ctx.createGain();
  const tone = ctx.createBiquadFilter();
  delay.delayTime.value = 0.045;
  feedback.gain.value = 0.32;
  tone.type = "lowpass";
  tone.frequency.value = 2200;
  input.connect(out);
  input.connect(delay);
  delay.connect(tone).connect(feedback).connect(delay);
  tone.connect(out);
  return input;
}

// One ocarina note: a sine with a touch of its octave, breath noise around the
// pitch, a small glide in from the previous note and a gentle vibrato.
function ocarina(ctx, out, freq, from, start, length) {
  const end = start + length;
  const env = ctx.createGain();
  env.gain.setValueAtTime(0, start);
  env.gain.linearRampToValueAtTime(0.16, start + 0.025);
  env.gain.setValueAtTime(0.14, end - 0.04);
  env.gain.linearRampToValueAtTime(0, end);
  env.connect(out);

  const vibrato = ctx.createOscillator();
  const depth = ctx.createGain();
  vibrato.frequency.value = rand(4.5, 6.5);
  depth.gain.value = freq * 0.008;

  for (const [mult, level] of [
    [1, 1],
    [2, 0.12],
  ]) {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime((from ?? freq) * mult, start);
    osc.frequency.exponentialRampToValueAtTime(freq * mult, start + 0.035);
    vibrato.connect(depth).connect(osc.frequency);
    gain.gain.value = level;
    osc.connect(gain).connect(env);
    osc.start(start);
    osc.stop(end + 0.02);
  }

  const breath = ctx.createBufferSource();
  const band = ctx.createBiquadFilter();
  const breathLevel = ctx.createGain();
  breath.buffer = noise;
  band.type = "bandpass";
  band.frequency.value = freq;
  band.Q.value = 8;
  breathLevel.gain.value = 0.35;
  breath.connect(band).connect(breathLevel).connect(env);
  breath.start(start, Math.random() * 0.5);
  breath.stop(end + 0.02);

  vibrato.start(start);
  vibrato.stop(end + 0.02);
}

// A low, wobbly hum under the phrase.
function hum(ctx, out, freq, start, length) {
  const osc = ctx.createOscillator();
  const low = ctx.createBiquadFilter();
  const env = ctx.createGain();
  const wobble = ctx.createOscillator();
  const depth = ctx.createGain();
  osc.type = "triangle";
  osc.frequency.setValueAtTime(freq, start);
  osc.frequency.linearRampToValueAtTime(
    freq * pick([0.92, 1.08]),
    start + length,
  );
  wobble.frequency.value = rand(2.5, 4);
  depth.gain.value = freq * 0.03;
  wobble.connect(depth).connect(osc.frequency);
  low.type = "lowpass";
  low.frequency.value = 600;
  env.gain.setValueAtTime(0, start);
  env.gain.linearRampToValueAtTime(0.2, start + 0.08);
  env.gain.linearRampToValueAtTime(0, start + length);
  osc.connect(low).connect(env).connect(out);
  osc.start(start);
  wobble.start(start);
  osc.stop(start + length + 0.05);
  wobble.stop(start + length + 0.05);
}

// A quick bird-like cluck: a tiny burst that sweeps upward.
function cluck(ctx, out, start, from, to) {
  const osc = ctx.createOscillator();
  const env = ctx.createGain();
  osc.type = "sine";
  osc.frequency.setValueAtTime(from, start);
  osc.frequency.exponentialRampToValueAtTime(to, start + 0.04);
  env.gain.setValueAtTime(0, start);
  env.gain.linearRampToValueAtTime(0.14, start + 0.005);
  env.gain.exponentialRampToValueAtTime(0.001, start + 0.06);
  osc.connect(env).connect(out);
  osc.start(start);
  osc.stop(start + 0.07);
}

// Says one short "sentence" and returns how long it lasts, in seconds.
function speak() {
  const ctx = getAudio();
  if (!ctx) return 0;
  const master = ctx.createGain();
  master.gain.value = 0.7;
  master.connect(ctx.destination);
  const out = stoneEcho(ctx, master);

  const beat = rand(0.15, 0.19); // an eighth note
  const begin = ctx.currentTime + 0.03;
  let time = begin;
  let previous = null;
  const length = 4 + Math.floor(Math.random() * 4);
  let index = Math.floor(Math.random() * NOTES.length);

  if (Math.random() < 0.45)
    hum(ctx, out, pick(LOW_NOTES), begin, beat * (length + 1));

  for (let i = 0; i < length; i += 1) {
    // melodies move mostly by small steps, now and then a leap
    index = Math.max(
      0,
      Math.min(NOTES.length - 1, index + pick([-2, -1, -1, 0, 1, 1, 2])),
    );
    const freq = NOTES[index];
    const beats = Math.random() < 0.3 ? 2 : 1;
    ocarina(ctx, out, freq, previous, time, beat * beats * 0.9);
    if (Math.random() < 0.25)
      cluck(ctx, out, time + beat * beats * 0.85, freq * 1.5, freq * 2.2);
    previous = freq;
    time += beat * beats;
  }

  // sometimes a question: a fast rising run of clucks at the end
  if (Math.random() < 0.35) {
    for (let k = 0; k < 3; k += 1)
      cluck(ctx, out, time + k * 0.07, 700 + k * 250, 1100 + k * 350);
    time += 0.25;
  }
  return time - begin + 0.2;
}

// The animation, as steps of [row, frame, milliseconds].
const FRAMES = 7;
const run = (row, ms, holds = {}) =>
  Array.from({ length: FRAMES }, (_, f) => [row, f, holds[f] ?? ms]);
const hang = (ms) => [[SING, 0, ms]];

// Things he does, on the lock and under it, by topic. Each starts and ends
// hanging. The next topic is picked at random (weighted) and is never the same
// as the last one.
const TOPICS = [
  {
    name: "lock",
    weight: 3,
    steps: () => [
      ...run(PICK, 230, { 4: 650, 6: rand(500, 1100) }), // click: it pops open
      ...run(FIX, 240, { 4: 600, 6: 400 }), // repaired and shut again
    ],
  },
  {
    name: "swing",
    weight: 2,
    steps: () =>
      Math.random() < 0.4
        ? [...run(SWING, 170), ...run(SWING, 190, { 6: 300 })]
        : run(SWING, 190, { 6: 300 }),
  },
  {
    name: "guitar",
    weight: 2,
    steps: () => [
      ...run(GUITAR, 210),
      ...(Math.random() < 0.5 ? run(GUITAR, 210).slice(2) : []),
      ...run(GUITAR, 210, { 6: 700 }).slice(2),
    ],
  },
  {
    name: "goal",
    weight: 2,
    steps: () => run(GOAL, 180, { 0: rand(300, 800), 6: 1100 }),
  },
];
const ROW_TOPIC = {
  [PICK]: "lock",
  [FIX]: "lock",
  [SWING]: "swing",
  [GUITAR]: "guitar",
  [GOAL]: "goal",
};
let lastTopic = null;
const routine = () => {
  const options = TOPICS.filter((t) => t.name !== lastTopic);
  let roll = Math.random() * options.reduce((sum, t) => sum + t.weight, 0);
  const topic = options.find((t) => (roll -= t.weight) < 0) ?? options[0];
  lastTopic = topic.name;
  return [...hang(rand(1500, 3500)), ...topic.steps()];
};
const talking = () => run(SING, 180);

// The logo: the padlock with Flint on it or under it, always busy. The lock
// links home; click Flint and he answers in his musical language, with notes
// floating up and a hex message you can decrypt.
export default function LockFlint({ label }) {
  const [pose, setPose] = useState([SING, 0]);
  const poseRef = useRef(pose);
  const queue = useRef([]);
  const timer = useRef(null);
  const step = useRef(null);
  const [notes, setNotes] = useState([]);
  const [message, setMessage] = useState(null);
  const hideMessage = useRef(null);

  useEffect(() => {
    if (reducedMotion()) return undefined;
    step.current = () => {
      if (!queue.current.length) queue.current = routine();
      const [row, frame, ms] = queue.current.shift();
      poseRef.current = [row, frame];
      setPose([row, frame]);
      timer.current = window.setTimeout(step.current, ms);
    };
    step.current();
    return () => window.clearTimeout(timer.current);
  }, []);

  useEffect(() => () => window.clearTimeout(hideMessage.current), []);

  const talk = () => {
    const seconds = speak();
    // what he is busy with right now (or was, if he is between things)
    const topic = ROW_TOPIC[poseRef.current[0]] ?? lastTopic;
    // jump into the talking animation, then carry on where he was
    if (step.current) {
      window.clearTimeout(timer.current);
      queue.current = [...talking(), ...hang(600), ...queue.current];
      step.current();
    }
    const id = Date.now();
    const count = Math.max(2, Math.min(4, Math.round(seconds / 0.3)));
    setNotes((list) => [
      ...list,
      {
        id,
        glyphs: Array.from({ length: count }, (_, i) => (i % 2 ? "♫" : "♪")),
      },
    ]);
    window.setTimeout(
      () => setNotes((list) => list.filter((n) => n.id !== id)),
      1800,
    );
    const plain =
      topic && Math.random() < 0.5
        ? pick(ACTIVITY_LINES[topic])
        : pick(MESSAGES);
    setMessage({ id, plain, cipher: toHex(plain), open: false });
    window.clearTimeout(hideMessage.current);
    hideMessage.current = window.setTimeout(() => setMessage(null), 9000);
  };

  const decrypt = () => {
    setMessage((m) => m && { ...m, open: true });
    window.clearTimeout(hideMessage.current);
    hideMessage.current = window.setTimeout(() => setMessage(null), 6000);
  };

  return (
    <span className="lockflint">
      <span
        className="lockflint__sprite"
        style={{
          "--sheet": `url(${SHEET})`,
          "--frame": pose[1],
          "--row": pose[0],
        }}
        aria-hidden="true"
      />
      <Link className="site-logo lockflint__logo" to="/" aria-label={label} />
      <button
        type="button"
        className="lockflint__flint"
        onClick={talk}
        aria-label="Say hi to Flint"
        title="say hi to flint"
      >
        {notes.map((n) => (
          <span key={n.id} className="lockflint__notes" aria-hidden="true">
            {n.glyphs.map((g, i) => (
              <span key={i} style={{ animationDelay: `${i * 0.12}s` }}>
                {g}
              </span>
            ))}
          </span>
        ))}
      </button>

      {message && (
        <button
          key={message.id}
          type="button"
          className={"lockflint__msg" + (message.open ? " is-open" : "")}
          onClick={decrypt}
          title={message.open ? undefined : "click to decrypt"}
          aria-label={
            message.open
              ? `Flint says: ${message.plain}`
              : "Encrypted message from Flint, click to decrypt"
          }
        >
          {message.open ? (
            <>
              flint:{" "}
              <Decrypt
                text={message.plain}
                from={message.cipher}
                duration={700}
              />
            </>
          ) : (
            <>
              <span className="lockflint__cipher">{message.cipher}</span>
              <span className="muted">(decrypt)</span>
            </>
          )}
        </button>
      )}
    </span>
  );
}
