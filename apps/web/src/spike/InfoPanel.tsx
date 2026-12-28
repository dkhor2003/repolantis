import type { FakeBuilding } from "./fake-city";

type Props = {
  building: FakeBuilding;
  onClose: () => void;
};

// A small card describing the selected building
export function InfoPanel({ building, onClose }: Props) {
  return (
    <aside className="absolute right-4 bottom-4 w-64 rounded-xl bg-white/90 p-4 text-sm text-slate-900 shadow-lg backdrop-blur">
      <div className="flex items-start justify-between gap-2">
        <h2 className="font-semibold break-all">{building.name}</h2>
        <button
          type="button"
          onClick={onClose}
          className="rounded px-2 text-slate-500 hover:bg-slate-200"
          aria-label="Close"
        >
          ×
        </button>
      </div>
      <dl className="mt-2 grid grid-cols-2 gap-x-2 gap-y-1">
        <dt className="text-slate-500">Height</dt>
        <dd>{building.height.toFixed(1)}</dd>
        <dt className="text-slate-500">Color</dt>
        <dd className="flex items-center gap-2">
          <span
            className="inline-block h-3 w-3 rounded-sm"
            style={{ background: building.color }}
          />
          {building.color}
        </dd>
      </dl>
    </aside>
  );
}
