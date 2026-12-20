import { Package } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { ItemsSection } from './components/ItemsSection';
import { PayerCard } from './components/PayerCard';
import { ScenarioSwitcher } from './components/ScenarioSwitcher';
import { StatusCard } from './components/StatusCard';
import { SummaryCard } from './components/SummaryCard';
import { Badge } from './components/ui';
import rawOrder from './data/order.json';
import {
  DEFAULT_SCENARIO,
  PAYMENT_LABELS,
  SCENARIOS,
  STAGES,
  buildItems,
  type ScenarioId,
} from './lib/scenarios';
import type { Order } from './types';

const order = rawOrder as Order;

// Контроль целостности данных: сумма строк должна совпадать с итогом из учётной системы.
const computed = order.items.reduce((s, i) => s + (i.lineTotalKopecks ?? 0), 0);
if (computed !== order.totalKopecks) {
  console.error(`Итог не сходится: строки ${computed} коп. ≠ totalKopecks ${order.totalKopecks} коп.`);
}

function readScenario(): ScenarioId {
  const v = new URLSearchParams(window.location.search).get('state');
  return SCENARIOS.some((s) => s.id === v) ? (v as ScenarioId) : DEFAULT_SCENARIO;
}

export default function App() {
  const [scenarioId, setScenarioId] = useState<ScenarioId>(readScenario);
  const scenario = SCENARIOS.find((s) => s.id === scenarioId)!;
  const items = useMemo(() => buildItems(order, scenarioId), [scenarioId]);

  // Состояние в URL — можно поделиться ссылкой на конкретный сценарий (?state=decision).
  useEffect(() => {
    const url = new URL(window.location.href);
    url.searchParams.set('state', scenarioId);
    window.history.replaceState(null, '', url);
  }, [scenarioId]);

  const stage = STAGES.find((s) => s.id === scenario.stage)!;
  const payment = PAYMENT_LABELS[scenario.payment];

  return (
    <div className="min-h-screen">
      <ScenarioSwitcher value={scenarioId} onChange={setScenarioId} />

      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-2 font-semibold text-slate-900">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-600 text-white">
              <Package className="h-4 w-4" />
            </span>
            <span className="hidden sm:inline">ТД «Учебный» · Кабинет покупателя</span>
            <span className="sm:hidden">Кабинет покупателя</span>
          </div>
          <span className="truncate text-sm text-slate-500">{order.payer.name}</span>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-8">
        <div className="grid gap-3 lg:grid-cols-3 lg:items-end lg:gap-6">
          <div className="lg:col-span-2">
            <p className="text-sm text-slate-500">Заявка на поставку</p>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">№ {order.number}</h1>
          </div>
          <div className="flex flex-wrap gap-2 lg:justify-center">
            <Badge tone={scenario.action ? 'warning' : scenario.stage === 'fulfillment' ? 'success' : 'info'}>
              Обработка: {stage.title}
            </Badge>
            <Badge tone={payment.tone}>Оплата: {payment.label}</Badge>
          </div>
        </div>

        <div className="mt-6 grid gap-4 lg:grid-cols-3 lg:gap-6">
          <div className="space-y-4 lg:col-span-2 lg:space-y-6">
            <StatusCard
              scenario={scenario}
              onExclude={() => setScenarioId('invoiced')}
              onWait={() => setScenarioId('matching')}
            />
          </div>
          <div className="space-y-4 lg:row-span-2 lg:space-y-6">
            <div className="lg:sticky lg:top-6 space-y-4 lg:space-y-6">
              <SummaryCard order={order} items={items} scenario={scenario} />
              <PayerCard payer={order.payer} />
            </div>
          </div>
          <div className="lg:col-span-2">
            <ItemsSection
              items={items}
              onExclude={() => setScenarioId('invoiced')}
              onWait={() => setScenarioId('matching')}
            />
          </div>
        </div>

        <footer className="mt-10 border-t border-slate-200 pt-6 text-center text-xs text-slate-400">
          Прототип. Все реквизиты и документы учебные, счёт не предназначен для оплаты.
        </footer>
      </main>
    </div>
  );
}
