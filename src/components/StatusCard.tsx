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
  const isDone = (i: number) => i < current;

  return (
    <Card className="p-5 sm:p-6">
      <h2 className="text-xs font-semibold uppercase tracking-wide text-slate-500">Статус обработки заявки</h2>

      {/* Степпер */}
      <ol className="mt-4 grid grid-cols-5 gap-1.5 sm:gap-2" aria-label="Этапы обработки">
        {STAGES.map((stage, i) => {
          const done = isDone(i);
          const active = i === current;
          return (
            <li key={stage.id} className="min-w-0" aria-current={active ? 'step' : undefined}>
              <div
                className={`h-1.5 rounded-full ${
                  done ? 'bg-emerald-500' : active ? (scenario.action ? 'bg-amber-500' : 'bg-blue-600') : 'bg-slate-200'
                }`}
              />
              <div className="mt-2 flex items-start gap-1.5">
                <span
                  className={`mt-0.5 hidden h-4 w-4 shrink-0 items-center justify-center rounded-full sm:flex ${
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
                <div className="min-w-0">
                  <p
                    className={`text-[11px] leading-tight sm:text-sm ${
                      active ? 'font-semibold text-slate-900' : done ? 'text-slate-700' : 'text-slate-400'
                    }`}
                  >
                    {stage.title}
                  </p>
                  <p className="mt-0.5 hidden text-xs text-slate-400 md:block">{stage.hint}</p>
                </div>
              </div>
            </li>
          );
        })}
      </ol>

      {/* Что происходит */}
      <div className="mt-6">
        <p className="text-lg font-semibold text-slate-900 sm:text-xl">{scenario.headline}</p>
        <p className="mt-1.5 text-sm leading-relaxed text-slate-600 sm:text-base">{scenario.description}</p>
      </div>

      <div className="mt-5 grid gap-3 sm:grid-cols-2">
        {scenario.action ? (
          <div className="rounded-xl border border-amber-200 bg-amber-50 p-4">
            <p className="flex items-center gap-2 text-sm font-semibold text-amber-900">
              <CircleAlert className="h-4 w-4 shrink-0" /> Требуется ваше действие
            </p>
            <p className="mt-1 text-sm text-amber-900/80">{scenario.action}</p>
            {scenario.id === 'decision' && (
              <div className="mt-3 flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={onWait}
                  className="rounded-lg bg-white px-3 py-1.5 text-sm font-medium text-slate-800 ring-1 ring-inset ring-slate-300 hover:bg-slate-50"
                >
                  Подождать поставку
                </button>
                <button
                  type="button"
                  onClick={onExclude}
                  className="rounded-lg bg-amber-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-amber-700"
                >
                  Исключить позицию
                </button>
              </div>
            )}
          </div>
        ) : (
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
            <p className="flex items-center gap-2 text-sm font-semibold text-slate-800">
              <Clock className="h-4 w-4 shrink-0 text-slate-500" /> От вас ничего не требуется
            </p>
            <p className="mt-1 text-sm text-slate-600">Мы пришлём уведомление на почту, когда статус изменится.</p>
          </div>
        )}
        <div className="rounded-xl border border-slate-200 p-4">
          <p className="flex items-center gap-2 text-sm font-semibold text-slate-800">
            <ArrowRight className="h-4 w-4 shrink-0 text-slate-500" /> Что дальше
          </p>
          <p className="mt-1 text-sm text-slate-600">{scenario.next}</p>
        </div>
      </div>
    </Card>
  );
}
