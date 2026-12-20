import { ArrowRight, Check, CircleAlert, Clock } from 'lucide-react';
import { STAGES, stageIndex, type Scenario } from '../lib/scenarios';
import { Card } from './ui';

interface Props {
  scenario: Scenario;
  onExclude: () => void;
  onWait: () => void;
}

export function StatusCard({ scenario, onExclude, onWait }: Props) {
  const current = stageIndex(scenario.stage);

  return (
    <Card className="p-5 sm:p-6">
      <ol className="grid grid-cols-5 gap-1.5 sm:gap-2" aria-label="Этапы обработки">
        {STAGES.map((stage, i) => {
          const done = i < current;
          const active = i === current;
          return (
            <li key={stage.id} className="min-w-0" aria-current={active ? 'step' : undefined}>
              <div
                className={`h-1.5 rounded-full ${
                  done ? 'bg-emerald-500' : active ? (scenario.action ? 'bg-amber-500' : 'bg-blue-600') : 'bg-slate-200'
                }`}
              />
              <div className="mt-2 flex items-center gap-1.5">
                <span
                  className={`hidden h-4 w-4 shrink-0 items-center justify-center rounded-full sm:flex ${
                    done
                      ? 'bg-emerald-500 text-white'
                      : active
                        ? scenario.action
                          ? 'bg-amber-500 text-white'
                          : 'bg-blue-600 text-white'
                        : 'bg-slate-200 text-slate-500'
                  }`}
                >
                  {done ? <Check className="h-3 w-3" strokeWidth={3} /> : <span className="text-[9px] font-bold">{i + 1}</span>}
                </span>
                <p
                  className={`truncate text-[11px] leading-tight sm:text-xs ${
                    active ? 'font-semibold text-slate-900' : done ? 'text-slate-700' : 'text-slate-400'
                  }`}
                >
                  {stage.title}
                </p>
              </div>
            </li>
          );
        })}
      </ol>

      <div className="mt-5">
        <p className="text-lg font-semibold text-slate-900 sm:text-xl">{scenario.headline}</p>
        <p className="mt-1 text-sm text-slate-600">{scenario.description}</p>
      </div>

      {scenario.action ? (
        <div className="mt-4 rounded-xl border border-amber-200 bg-amber-50 p-3.5">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="flex items-center gap-1.5 text-sm font-semibold text-amber-900">
                <CircleAlert className="h-4 w-4 shrink-0" /> Требуется действие
              </p>
              <p className="mt-0.5 text-xs text-amber-900/80 sm:text-sm">{scenario.action}</p>
            </div>
            {scenario.id === 'decision' && (
              <div className="flex shrink-0 flex-wrap gap-2">
                <button
                  type="button"
                  onClick={onWait}
                  className="rounded-lg bg-white px-3 py-1.5 text-xs font-medium text-slate-800 ring-1 ring-inset ring-slate-300 hover:bg-slate-50 sm:text-sm"
                >
                  Подождать
                </button>
                <button
                  type="button"
                  onClick={onExclude}
                  className="rounded-lg bg-amber-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-amber-700 sm:text-sm"
                >
                  Исключить
                </button>
              </div>
            )}
          </div>
          <p className="mt-2.5 flex items-center gap-1.5 border-t border-amber-200/70 pt-2 text-xs text-amber-900/75">
            <ArrowRight className="h-3.5 w-3.5 shrink-0" /> Дальше: {scenario.next}
          </p>
        </div>
      ) : (
        <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1 rounded-xl bg-slate-50 px-3.5 py-2.5 text-xs text-slate-600 sm:text-sm">
          <span className="inline-flex items-center gap-1.5 font-medium text-slate-700">
            <Clock className="h-3.5 w-3.5 text-slate-400" /> Действий не требуется
          </span>
          <span className="text-slate-300">·</span>
          <span>Дальше: {scenario.next}</span>
        </div>
      )}
    </Card>
  );
}
