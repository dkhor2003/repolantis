import { useMemo, useState } from "react";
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
      <div className="h-full"></div>

      <header className="absolute top-16 left-4 rounded-xl bg-white/90 px-4 py-3 text-slate-900 shadow-lg">
        <h1 className="text-lg font-bold">RepoLantis</h1>
        <p className="text-xs text-slate-500">Instancing spike</p>
      </header>

      {selected !== null && <InfoPanel building={selected} onClose={() => setSelectedId(null)} />}
    </div>
  );
}
