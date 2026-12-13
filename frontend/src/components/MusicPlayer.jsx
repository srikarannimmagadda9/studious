import { useEffect, useRef, useState } from "react";

// ---------------------------------------------------------------------------
// Study sounds. Everything except TRACKS is generated in the browser with the
// Web Audio API, so there are no audio files to host and no licensing to worry about.
//
// OPTIONAL real music: put mp3 files in frontend/public/audio/ and add one line each
// below (and log the license in public/audio/CREDITS.md). The "Tracks" tab appears
// automatically when this list is not empty.
// ---------------------------------------------------------------------------
const TRACKS = [
  // { title: "Soft rain lo-fi", artist: "Artist name", src: "/audio/soft-rain.mp3" },
].map((track) => ({ ...track, id: track.src, name: track.title, note: track.artist }));

// Binaural beats: the left ear hears CARRIER Hz, the right ear hears CARRIER + hz.
const BEATS = [
  { id: "calm", name: "Calm focus", note: "10 Hz alpha. Use headphones.", hz: 10 },
  { id: "alert", name: "Alert study", note: "16 Hz beta. Use headphones.", hz: 16 },
  { id: "relax", name: "Deep relax", note: "6 Hz theta. Use headphones.", hz: 6 },
];
const CARRIER = 200;
const BEAT_LEVEL = 0.25;

// Ambient noise: type of generated noise, optional filters, and a level.
const AMBIENT = [
  { id: "rain", name: "Rain", note: "Soft steady rain", type: "pink", hp: 400, lp: 7000, level: 0.6 },
  { id: "brown", name: "Brown noise", note: "Deep, even rumble", type: "brown", level: 0.45 },
  { id: "white", name: "White noise", note: "Bright, even hiss", type: "white", lp: 9000, level: 0.2 },
  { id: "ocean", name: "Ocean", note: "Low, rolling waves", type: "pink", hp: 80, lp: 450, level: 0.35 },
  { id: "wind", name: "Soft wind", note: "Gentle filtered noise", type: "brown", hp: 120, lp: 800, level: 0.3 },
  { id: "fireplace", name: "Fireplace", note: "Warm, crackling ambience", type: "pink", hp: 180, lp: 2400, level: 0.25 },
];

const TABS = [
  { id: "beats", label: "Binaural", items: BEATS },
  { id: "ambient", label: "Ambient", items: AMBIENT },
  ...(TRACKS.length ? [{ id: "tracks", label: "Tracks", items: TRACKS }] : []),
];

// 4 seconds of noise whose ends are cross-faded so it loops without a click.
const FADE = 2048;
function makeNoise(ctx, type) {
  const length = ctx.sampleRate * 4;
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0, last = 0;

  for (let i = 0; i < length; i++) {
    const white = Math.random() * 2 - 1;
    if (type === "white") {
      data[i] = white * 0.5;
    } else if (type === "brown") {
      last = (last + 0.02 * white) / 1.02;
      data[i] = last * 3.5;
    } else {
      // pink noise (Paul Kellet's filter)
      b0 = 0.99886 * b0 + white * 0.0555179;
      b1 = 0.99332 * b1 + white * 0.0750759;
      b2 = 0.969 * b2 + white * 0.153852;
      b3 = 0.8665 * b3 + white * 0.3104856;
      b4 = 0.55 * b4 + white * 0.5329522;
      b5 = -0.7616 * b5 - white * 0.016898;
      data[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.11;
      b6 = white * 0.115926;
    }
  }
  for (let i = 0; i < FADE; i++) {
    const t = i / FADE;
    data[length - FADE + i] = data[length - FADE + i] * (1 - t) + data[i] * t;
  }
  return buffer;
}

// Starts one sound and returns a handle with its master volume and a stop() function.
function startEngine(ctx, kind, item, volume) {
  const master = ctx.createGain();
  master.gain.value = 0;
  master.gain.setTargetAtTime(volume, ctx.currentTime, 0.15); // fade in, no pop
  master.connect(ctx.destination);
  const sources = [];

  if (kind === "beats") {
    const level = ctx.createGain();
    level.gain.value = BEAT_LEVEL;
    level.connect(master);
    [[CARRIER, -1], [CARRIER + item.hz, 1]].forEach(([freq, pan]) => {
      const osc = ctx.createOscillator();
      osc.frequency.value = freq;
      const panner = ctx.createStereoPanner();
      panner.pan.value = pan;
      osc.connect(panner).connect(level);
      osc.start();
      sources.push(osc);
    });
  } else {
    const source = ctx.createBufferSource();
    source.buffer = makeNoise(ctx, item.type);
    source.loop = true;
    source.loopStart = FADE / ctx.sampleRate;
    source.loopEnd = source.buffer.duration;

    let node = source;
    if (item.hp) {
      const hp = ctx.createBiquadFilter();
      hp.type = "highpass";
      hp.frequency.value = item.hp;
      node = node.connect(hp);
    }
    if (item.lp) {
      const lp = ctx.createBiquadFilter();
      lp.type = "lowpass";
      lp.frequency.value = item.lp;
      node = node.connect(lp);
    }
    const level = ctx.createGain();
    level.gain.value = item.level;
    node.connect(level).connect(master);
    source.start(0, source.loopStart);
    sources.push(source);
  }

  return {
    master,
    stop() {
      const now = ctx.currentTime;
      master.gain.cancelScheduledValues(now);
      master.gain.setTargetAtTime(0, now, 0.05); // fade out, no click
      sources.forEach((s) => s.stop(now + 0.3));
      setTimeout(() => master.disconnect(), 400);
    },
  };
}

function MusicPlayer() {
  const [tabId, setTabId] = useState("beats");
  const [picks, setPicks] = useState({ beats: 0, ambient: 0, tracks: 0 });
  const [playing, setPlaying] = useState(false);
  const [volume, setVolume] = useState(0.5);

  const ctxRef = useRef(null);
  const engineRef = useRef(null);
  const audioRef = useRef(null);

  const tab = TABS.find((t) => t.id === tabId);
  const item = tab.items[picks[tabId]];

  // Start / stop whenever play state, tab, or selection changes
  useEffect(() => {
    if (!playing) return;

    if (tabId === "tracks") {
      const audio = audioRef.current;
      audio.volume = volume;
      audio.play().catch(() => setPlaying(false));
      return () => audio.pause();
    }

    const ctx = (ctxRef.current ??= new AudioContext()); // created on a click, as browsers require
    ctx.resume();
    engineRef.current = startEngine(ctx, tabId, item, volume);
    return () => {
      engineRef.current?.stop();
      engineRef.current = null;
    };
    // volume is applied live by the effect below
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [playing, tabId, item.id]);

  // Live volume changes
  useEffect(() => {
    if (audioRef.current) audioRef.current.volume = volume;
    const engine = engineRef.current;
    if (engine) engine.master.gain.setTargetAtTime(volume, ctxRef.current.currentTime, 0.05);
  }, [volume]);

  // Release the audio device when the player goes away (e.g. on logout)
  useEffect(() => () => ctxRef.current?.close(), []);

  function step(direction) {
    const count = tab.items.length;
    setPicks({ ...picks, [tabId]: (picks[tabId] + direction + count) % count });
  }

  return (
    <section className="section-block">
      <h2 className="section-pill">Study Sounds</h2>

      <div className="card music-card">
        <div className="music-tabs" role="tablist">
          {TABS.map((t) => (
            <button
              key={t.id}
              role="tab"
              aria-selected={t.id === tabId}
              className={`music-tab ${t.id === tabId ? "is-active" : ""}`}
              onClick={() => setTabId(t.id)}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className="music-now" aria-live="polite">
          <strong>{item.name}</strong>
          <span className="music-note">{item.note}</span>
        </div>

        <div className="music-controls">
          <button className="music-btn" onClick={() => step(-1)} aria-label="Previous sound">«</button>
          <button
            className="music-btn music-play"
            onClick={() => setPlaying(!playing)}
            aria-label={playing ? "Pause" : "Play"}
          >
            {playing ? "❚❚" : "▶"}
          </button>
          <button className="music-btn" onClick={() => step(1)} aria-label="Next sound">»</button>
        </div>

        <label className="music-volume">
          Volume
          <input
            type="range"
            min="0"
            max="1"
            step="0.01"
            value={volume}
            onChange={(e) => setVolume(Number(e.target.value))}
          />
        </label>

        {tabId === "tracks" && <audio ref={audioRef} src={item.src} onEnded={() => step(1)} />}
      </div>
    </section>
  );
}

export default MusicPlayer;
