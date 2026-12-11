import { useEffect, useRef, useState } from "react";
import Decrypt from "./Decrypt.jsx";
import SHEET from "../assets/flint-space.webp";
import { gargantua } from "./gargantua.js";
import "./Flint.css";

// Flint, adrift near Gargantua. One sprite sheet (src/assets/flint-space.webp,
// fingerprinted by Vite) of 160x128 frames, one row per stage of the fall:
// floating, tugged, flailing, spinning and, at the horizon, spaghettified.
const SHEET_COLS = 8;
const SHEET_ROWS = 5;
const FW = 160;
const FH = 128;

const reducedMotion = () =>
  window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
const rand = (min, max) => min + Math.random() * (max - min);
const pick = (list) => list[Math.floor(Math.random() * list.length)];

// What Flint says, sent enciphered. Click the message to decrypt it.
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
  "I float here all day. Is my job. Also my problem.",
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
// Lines about how close he is to the black hole; about half his answers use these.
const STAGE_LINES = [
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

// Every message goes out under the same cipher: a Caesar shift of 3, as
// Caesar used it. Letters move three places along the alphabet; everything
// else stays put, so the decrypt animation lines up letter for letter. The
// box only says "caesar cipher": working out the shift is the puzzle.
const SHIFT = 3;
const CIPHER = "caesar cipher";
const encipher = (text) =>
  text.replace(/[a-z]/gi, (ch) => {
    const base = ch <= "Z" ? 65 : 97;
    return String.fromCharCode(base + ((ch.charCodeAt(0) - base + SHIFT) % 26));
  });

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

// One trip, in seconds, from far out to the horizon. The stage (and the
// sprite row) follows the distance; frames loop, faster as it gets worse, and
// the last stage plays once as he stretches and fades.
const TRIP = 48;
const STAGES = [
  { until: 0.3, fps: 4 }, // floating
  { until: 0.52, fps: 6 }, // tugged
  { until: 0.72, fps: 8 }, // flailing
  { until: 0.88, fps: 11 }, // spinning
  { until: 1, fps: 0 }, // spaghettified
];
const FRAMES_IN = [8, 8, 8, 8, 7];
const stageAt = (p) => STAGES.findIndex((s) => p < s.until);
// distance from the centre, in black hole radii: far out at the start, at the
// horizon at the end, slow at first and quick at the end
// keeps well out for most of the trip, and only reaches the horizon at the end
const distanceAt = (p) => 1.15 + 3.35 * (1 - p) ** 0.7;
// how flat the orbit looks (we see the disk almost edge-on)
const TILT = 0.45;

// Flint drifting round Gargantua and slowly falling in. Hidden when Gargantua
// is (on phones, or when the text needs the room). Click him and he answers
// in his musical language with an enciphered message you can decrypt, and gets pulled
// a little way back out.
export default function SpaceFlint() {
  const el = useRef(null);
  const sprite = useRef(null);
  const trip = useRef({ p: Math.random() * 0.25, angle: Math.random() * Math.PI * 2, gone: 0 });
  const [notes, setNotes] = useState([]);
  const [message, setMessage] = useState(null);
  const hideMessage = useRef(null);

  useEffect(() => {
    const still = reducedMotion();
    let frame = 0;
    let last = performance.now();
    let clock = 0;
    const tick = (now) => {
      const dt = Math.min(0.1, (now - last) / 1000);
      last = now;
      const box = el.current;
      if (!box) return;
      if (!gargantua.visible) {
        box.style.display = "none";
        frame = requestAnimationFrame(tick);
        return;
      }
      box.style.display = "block";
      const t = trip.current;
      const { x: cx, y: cy, r } = gargantua;
      if (!still) {
        clock += dt;
        if (t.gone > 0) {
          // swallowed: wait a moment, then drift in again from far out
          t.gone -= dt;
          if (t.gone <= 0) Object.assign(t, { p: 0, angle: Math.random() * Math.PI * 2 });
        } else {
          t.p += dt / TRIP;
          if (t.p >= 1) t.gone = rand(2.5, 5);
        }
      }
      const p = Math.min(t.p, 1);
      const d = distanceAt(p);
      // Kepler-ish: the closer, the faster round
      if (!still) t.angle += dt * Math.min(2.4, 0.26 * (4.5 / d) ** 1.5);
      // never drift under the text: the orbit is squeezed sideways to fit the margin
      const text = document.querySelector(".wrap");
      const room = text ? text.getBoundingClientRect().left + 20 - cx - r * 1.25 - 8 : Infinity;
      const x = cx + Math.cos(t.angle) * Math.min(d * r, Math.max(room, r * 1.3));
      const y = cy + Math.sin(t.angle) * d * r * TILT;
      const stage = Math.max(0, stageAt(p));
      let col;
      if (stage === 4) {
        const from = STAGES[3].until;
        col = Math.min(FRAMES_IN[4] - 1, Math.floor(((p - from) / (1 - from)) * FRAMES_IN[4]));
      } else {
        col = Math.floor(clock * STAGES[stage].fps) % FRAMES_IN[stage];
      }
      // a little smaller on the far side, gone into the dark at the end
      const depth = 1 + Math.sin(t.angle) * 0.08;
      const fade = t.gone > 0 ? 0 : Math.min(1, p * 40, (1 - p) * 14 + 0.05);
      const shrink = stage === 4 ? 1 - ((p - STAGES[3].until) / (1 - STAGES[3].until)) * 0.55 : 1;
      const h = r * 1.8 * depth * shrink;
      const w = (h * FW) / FH;
      // the stretched frames point at the hole
      const turn = stage === 4 ? Math.atan2(cy - y, cx - x) : 0;
      Object.assign(box.style, {
        transform: `translate(${x - w / 2}px, ${y - h / 2}px)`,
        width: `${w}px`,
        height: `${h}px`,
        opacity: String(fade),
        // behind the black hole on the far side, in front on the near side
        zIndex: Math.sin(t.angle) < 0 ? "0" : "1",
        pointerEvents: fade > 0.3 ? "auto" : "none",
      });
      Object.assign(sprite.current.style, {
        backgroundSize: `${w * SHEET_COLS}px ${h * SHEET_ROWS}px`,
        backgroundPosition: `${-col * w}px ${-stage * h}px`,
        transform: turn ? `rotate(${turn}rad)` : "",
      });
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, []);

  useEffect(() => () => window.clearTimeout(hideMessage.current), []);

  // a click anywhere else, or Escape, closes the message
  const open = message !== null;
  useEffect(() => {
    if (!open) return undefined;
    const close = () => {
      window.clearTimeout(hideMessage.current);
      setMessage(null);
    };
    const onDown = (e) => {
      if (!(e.target instanceof Element) || !e.target.closest(".spaceflint, .spaceflint__msg")) close();
    };
    const onKey = (e) => e.key === "Escape" && close();
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const talk = () => {
    const seconds = speak();
    const t = trip.current;
    const stage = Math.max(0, stageAt(Math.min(t.p, 1)));
    // a click pulls him a little way back out
    t.p = Math.max(0, t.p - 0.12);
    const id = Date.now();
    const count = Math.max(2, Math.min(4, Math.round(seconds / 0.3)));
    setNotes((list) => [
      ...list,
      { id, glyphs: Array.from({ length: count }, (_, i) => (i % 2 ? "♫" : "♪")) },
    ]);
    window.setTimeout(() => setNotes((list) => list.filter((n) => n.id !== id)), 1800);
    const plain = Math.random() < 0.5 ? pick(STAGE_LINES[stage]) : pick(MESSAGES);
    // the message box sits by Flint, kept on screen
    const b = el.current.getBoundingClientRect();
    const left = Math.max(8, Math.min(b.left, window.innerWidth - 440));
    const top = Math.min(b.bottom + 6, window.innerHeight - 140);
    // his name goes through the cipher too, so the whole line is a message from someone
    setMessage({ id, plain, cipher: encipher(`flint: ${plain}`), open: false, left, top });
    window.clearTimeout(hideMessage.current);
    hideMessage.current = window.setTimeout(() => setMessage(null), 7000);
  };

  const decrypt = () => {
    setMessage((m) => m && { ...m, open: true });
    window.clearTimeout(hideMessage.current);
    // long enough to read it: a few seconds, plus a bit per character
    const length = message?.plain.length ?? 40;
    hideMessage.current = window.setTimeout(() => setMessage(null), 3000 + length * 55);
  };

  return (
    <>
      <button
        ref={el}
        type="button"
        className="spaceflint"
        onClick={talk}
        aria-label="Say hi to Flint"
        title="say hi to flint"
      >
        <span ref={sprite} className="spaceflint__sprite" style={{ backgroundImage: `url(${SHEET})` }} />
        {notes.map((n) => (
          <span key={n.id} className="spaceflint__notes" aria-hidden="true">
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
          className={"spaceflint__msg" + (message.open ? " is-open" : "")}
          style={{ left: message.left, top: message.top }}
          onClick={decrypt}
          title={message.open ? undefined : "click to decrypt"}
          aria-label={
            message.open ? `Flint says: ${message.plain}` : "Encrypted message from Flint, click to decrypt"
          }
        >
          {message.open ? (
            <>
              <Decrypt text={`flint: ${message.plain}`} from={message.cipher} duration={800} />
            </>
          ) : (
            <>
              <span className="spaceflint__cipher">{message.cipher}</span>{" "}
              <span className="muted">({CIPHER} · decrypt)</span>
            </>
          )}
        </button>
      )}
    </>
  );
}
