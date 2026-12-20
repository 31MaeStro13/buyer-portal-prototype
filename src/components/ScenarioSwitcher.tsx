import { SCENARIOS, type ScenarioId } from '../lib/scenarios';

interface Props {
  value: ScenarioId;
  onChange: (id: ScenarioId) => void;
}

/** Панель демонстрации состояний — в реальном кабинете её нет. */
export function ScenarioSwitcher({ value, onChange }: Props) {
  return (
    <div className="border-b border-dashed border-violet-300 bg-violet-50">
      <div className="mx-auto flex max-w-7xl flex-col gap-2 px-4 py-2.5 sm:flex-row sm:items-center sm:gap-4 sm:px-6">
        <p className="shrink-0 text-xs font-medium text-violet-800">
          Демо-режим · состояние заявки:
        </p>
        <div
          role="tablist"
          aria-label="Демонстрационные состояния заявки"
          className="-mx-4 flex gap-1.5 overflow-x-auto px-4 pb-0.5 sm:mx-0 sm:px-0"
        >
          {SCENARIOS.map((s, i) => {
            const active = s.id === value;
            return (
              <button
                key={s.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => onChange(s.id)}
                className={`shrink-0 rounded-full px-3 py-1.5 text-xs font-medium transition ${
                  active
                    ? 'bg-violet-600 text-white shadow-sm'
                    : 'bg-white text-violet-800 ring-1 ring-inset ring-violet-200 hover:bg-violet-100'
                }`}
              >
                {i + 1}. {s.label}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
