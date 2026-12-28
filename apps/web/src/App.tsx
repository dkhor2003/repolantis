import { useMemo, useState } from "react";
import { CityScene } from "./spike/CityScene";
import { createFakeCity } from "./spike/fake-city";
import { InfoPanel } from "./spike/InfoPanel";

const COUNTS = [1_000, 10_000, 50_000];

export function App() {
  const [count, setCount] = useState(10_000);
  const [selectedId, setSelectedId] = useState<number | null>(null);

  const buildings = useMemo(() => createFakeCity(count, 42), [count]);
  const selected = selectedId === null ? null : (buildings[selectedId] ?? null);

  return (
    <div className="relative h-full">
      <CityScene buildings={buildings} selectedId={selectedId} onSelect={setSelectedId} />

      <header className="absolute top-16 left-4 rounded-xl bg-white/90 px-4 py-3 text-slate-900 shadow-lg">
        <h1 className="text-lg font-bold">RepoLantis</h1>
        <p className="text-xs text-slate-500">Instancing spike</p>
        <fieldset className="mt-2 flex gap-1">
          <legend className="sr-only">Number of buildings</legend>
          {COUNTS.map((option) => (
            <button
              key={option}
              type="button"
              onClick={() => {
                setCount(option);
                setSelectedId(null);
              }}
              aria-pressed={option === count}
              className={`rounded px-2 py-1 text-xs ${option === count ? "bg-slate-900 text-white" : "bg-slate-200 hover:bg-slate-300"}`}
            >
              {option.toLocaleString()}
            </button>
          ))}
        </fieldset>
      </header>

      {selected !== null && <InfoPanel building={selected} onClose={() => setSelectedId(null)} />}
    </div>
  );
}
