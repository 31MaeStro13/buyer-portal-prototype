import { Download, FileText, Info, Lock } from 'lucide-react';
import { formatKopecks, pluralize } from '../lib/format';
import type { Scenario } from '../lib/scenarios';
import type { Order, ViewItem } from '../types';
import { Badge, Card } from './ui';

interface Props {
  order: Order;
  items: ViewItem[];
  scenario: Scenario;
}

export function SummaryCard({ order, items, scenario }: Props) {
  const invoiceHref = `${import.meta.env.BASE_URL}${order.invoice.url.replace(/^\//, '')}`;
  const priced = items.filter((i) => i.view === 'matched');
  const pending = items.filter((i) => i.view === 'pending' || i.view === 'decision');
  const excluded = items.filter((i) => i.view === 'excluded');
  const total = priced.reduce((sum, i) => sum + (i.lineTotalKopecks ?? 0), 0);

  const hasInvoice = scenario.payment !== 'not_invoiced';
  const isFinal = scenario.payment === 'awaiting' || scenario.payment === 'paid';

  return (
    <Card className="flex flex-col p-5 sm:p-6">
      <div className="flex items-center justify-between gap-2">
        <h2 className="whitespace-nowrap text-xs font-semibold uppercase tracking-wide text-slate-500">
          {isFinal ? 'Итого к оплате' : 'Сумма заявки'}
        </h2>
        {!isFinal && priced.length > 0 && <Badge tone="info">Предварительно</Badge>}
      </div>

      {priced.length === 0 ? (
        <p className="mt-2 text-2xl font-semibold text-slate-400">Цены уточняются</p>
      ) : (
        <div className="mt-2">
          <p className="text-3xl font-bold tracking-tight text-slate-900 tabular-nums sm:text-4xl">
            {formatKopecks(total)}
          </p>
          <p className="mt-0.5 text-xs text-slate-500">
            {priced.length} {pluralize(priced.length, ['позиция', 'позиции', 'позиций'])} из {items.length}
            {excluded.length > 0 && ` · ${excluded.length} исключена`}
          </p>
        </div>
      )}

      <div className="mt-4">
        <div className="flex justify-between text-xs text-slate-500">
          <span>Подобрано</span>
          <span className="font-medium text-slate-700 tabular-nums">
            {priced.length} из {items.length - excluded.length}
          </span>
        </div>
        <div className="mt-1.5 flex h-2 gap-0.5 overflow-hidden rounded-full">
          {items
            .filter((i) => i.view !== 'excluded')
            .map((i) => (
              <div
                key={i.id}
                className={`flex-1 ${i.view === 'matched' ? 'bg-emerald-500' : i.view === 'decision' ? 'bg-amber-400' : 'bg-slate-200'}`}
              />
            ))}
        </div>
      </div>

      {pending.length > 0 && priced.length > 0 && (
        <div className="mt-3.5 flex gap-2 rounded-xl bg-blue-50 px-3 py-2.5 text-xs leading-relaxed text-blue-900">
          <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" />
          <p>
            Ещё {pending.length} {pluralize(pending.length, ['позиция', 'позиции', 'позиций'])} без цены — итоговая
            сумма изменится после подбора.
          </p>
        </div>
      )}

      <div className="mt-4">
        {hasInvoice ? (
          <>
            <a
              href={invoiceHref}
              download={`Счёт-${order.invoice.number}.pdf`}
              className={`flex w-full items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition ${
                scenario.payment === 'awaiting'
                  ? 'bg-blue-600 text-white shadow-sm hover:bg-blue-700'
                  : 'bg-slate-900 text-white hover:bg-slate-800'
              }`}
            >
              <Download className="h-4 w-4" />
              {isFinal ? 'Скачать счёт (PDF)' : 'Скачать предварительный счёт'}
            </a>
            <a
              href={invoiceHref}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-2 flex items-center justify-center gap-1.5 text-xs text-slate-500 hover:text-slate-800"
            >
              <FileText className="h-3.5 w-3.5" />
              Открыть PDF · № {order.invoice.number}
            </a>
          </>
        ) : (
          <button
            type="button"
            disabled
            className="flex w-full cursor-not-allowed items-center justify-center gap-2 rounded-xl bg-slate-100 px-4 py-2.5 text-sm font-medium text-slate-400"
          >
            <Lock className="h-4 w-4" /> Счёт появится после подбора
          </button>
        )}
        <p className="mt-2.5 text-center text-[11px] text-slate-400">{order.invoice.note}</p>
      </div>
    </Card>
  );
}
