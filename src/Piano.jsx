import { useState } from "react";

const keys = [
  { note: "C", key: "a" },
  { note: "D", key: "s" },
  { note: "E", key: "d" },
  { note: "F", key: "f" },
  { note: "G", key: "g" },
  { note: "A", key: "h" },
  { note: "B", key: "j" },
];

export default function Piano({ onKeyDown, onKeyUp }) {
  const [active, setActive] = useState({});

  return (
    <div className="flex justify-center items-end h-64 gap-2">
      {keys.map((k) => (
        <div
          key={k.key}
          onMouseDown={() => {
            setActive((p) => ({ ...p, [k.key]: true }));
            onKeyDown(k.key);
          }}
          onMouseUp={() => {
            setActive((p) => ({ ...p, [k.key]: false }));
            onKeyUp(k.key);
          }}
          className={`w-16 h-64 rounded-xl flex items-end justify-center pb-4 font-bold cursor-pointer
          ${active[k.key]
              ? "bg-cyan-400 shadow-[0_0_40px_#00ffff] scale-95"
              : "bg-white hover:shadow-[0_0_15px_#00ffff]"
            }`}
        >
          {k.key.toUpperCase()}
        </div>
      ))}
    </div>
  );
}