import { useRef, useState, useEffect } from "react";
import Piano from "./Piano";
import Visualizer from "./Visualizer";

export default function App() {
  const audioCtxRef = useRef(null);
  const analyserRef = useRef(null);
  const masterGainRef = useRef(null);
  const delayRef = useRef(null);
  const activeNotes = useRef({});

  const [wave, setWave] = useState("sine");
  const [mode, setMode] = useState("wave");
  const [sustain, setSustain] = useState(false);
  const [octave, setOctave] = useState(1);

  const keyMap = {
    a: 261.63,
    s: 293.66,
    d: 329.63,
    f: 349.23,
    g: 392.0,
    h: 440.0,
    j: 493.88,
  };

  const getAudioContext = () => {
    if (!audioCtxRef.current) {
      const ctx = new (window.AudioContext || window.webkitAudioContext)();

      const analyser = ctx.createAnalyser();
      const masterGain = ctx.createGain();
      const delay = ctx.createDelay();

      delay.delayTime.value = 0.25;
      masterGain.gain.value = 0.5;

      delay.connect(masterGain);
      masterGain.connect(analyser);
      analyser.connect(ctx.destination);

      audioCtxRef.current = ctx;
      analyserRef.current = analyser;
      masterGainRef.current = masterGain;
      delayRef.current = delay;
    }
    return audioCtxRef.current;
  };

  const playNote = (key) => {
    if (activeNotes.current[key]) return;

    const ctx = getAudioContext();
    const freq = keyMap[key];
    if (!freq) return;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = wave;
    osc.frequency.value = freq * octave;

    const velocity = Math.random() * 0.3 + 0.1;

    gain.gain.setValueAtTime(0, ctx.currentTime);
    gain.gain.linearRampToValueAtTime(velocity, ctx.currentTime + 0.02);

    // 🎧 Bass filter
    const filter = ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.value = 800;

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(delayRef.current);

    osc.start();

    activeNotes.current[key] = { osc, gain };
  };

  const stopNote = (key) => {
    if (sustain) return;

    const ctx = getAudioContext();
    const note = activeNotes.current[key];
    if (!note) return;

    note.gain.gain.linearRampToValueAtTime(0, ctx.currentTime + 0.05);

    setTimeout(() => {
      note.osc.stop();
    }, 50);

    delete activeNotes.current[key];
  };

  useEffect(() => {
    const down = (e) => playNote(e.key.toLowerCase());
    const up = (e) => stopNote(e.key.toLowerCase());

    window.addEventListener("keydown", down);
    window.addEventListener("keyup", up);

    return () => {
      window.removeEventListener("keydown", down);
      window.removeEventListener("keyup", up);
    };
  }, [wave, sustain, octave]);

  return (
    <div className="h-screen bg-gradient-to-br from-black via-gray-900 to-black flex flex-col items-center justify-center gap-6 text-white">

      {/* 🎛️ Controls */}
      <div className="flex flex-wrap gap-4 justify-center">

        {/* Wave */}
        {["sine", "square", "sawtooth", "triangle"].map((type) => (
          <button
            key={type}
            onClick={() => setWave(type)}
            className={`px-4 py-2 rounded-lg
              ${wave === type
                ? "bg-cyan-400 text-black shadow-[0_0_20px_#00ffff]"
                : "bg-gray-800 hover:bg-gray-700"}`}
          >
            {type}
          </button>
        ))}

        {/* Visual modes */}
        {["wave", "bars", "particles"].map((m) => (
          <button
            key={m}
            onClick={() => setMode(m)}
            className={`px-3 py-2 rounded
              ${mode === m ? "bg-cyan-400 text-black" : "bg-gray-700"}`}
          >
            {m}
          </button>
        ))}

        {/* Sustain */}
        <button
          onClick={() => setSustain(!sustain)}
          className="px-4 py-2 bg-purple-500 rounded shadow-[0_0_20px_purple]"
        >
          Sustain: {sustain ? "ON" : "OFF"}
        </button>

        {/* Octave */}
        <button onClick={() => setOctave(octave * 2)} className="px-3 py-2 bg-green-500 rounded">
          Oct +
        </button>
        <button onClick={() => setOctave(octave / 2)} className="px-3 py-2 bg-green-500 rounded">
          Oct -
        </button>

        {/* Delay */}
        <input
          type="range"
          min="0"
          max="1"
          step="0.01"
          onChange={(e) => delayRef.current.delayTime.value = e.target.value}
        />
      </div>

      {/* 🌊 Visualizer */}
      <Visualizer analyser={analyserRef.current} mode={mode} />

      {/* 🎹 Piano */}
      <Piano onKeyDown={playNote} onKeyUp={stopNote} />
    </div>
  );
}