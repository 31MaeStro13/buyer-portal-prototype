import { Download, FileText, Info, Lock } from 'lucide-react';
import { formatKopecks, pluralize } from '../lib/format';
import { PAYMENT_LABELS, type Scenario } from '../lib/scenarios';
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
  const payment = PAYMENT_LABELS[scenario.payment];

  const hasInvoice = scenario.payment !== 'not_invoiced';
  const isFinal = scenario.payment === 'awaiting' || scenario.payment === 'paid';

  return (
    <Card className="flex flex-col p-5 sm:p-6">
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-xs font-semibold uppercase tracking-wide text-slate-500">
          {isFinal ? 'Итого к оплате' : 'Сумма заявки'}
        </h2>
        {!isFinal && priced.length > 0 && <Badge tone="info">Предварительно</Badge>}
      </div>

      {priced.length === 0 ? (
        <div className="mt-3">
          <p className="text-2xl font-semibold text-slate-400">Цены уточняются</p>
          <p className="mt-1 text-sm text-slate-500">Сумма появится, когда менеджер подберёт товары.</p>
        </div>
      ) : (
        <div className="mt-2">
          <p className="text-3xl font-bold tracking-tight text-slate-900 tabular-nums sm:text-4xl">
            {formatKopecks(total)}
          </p>
          <p className="mt-1 text-sm text-slate-500">
            за {priced.length} {pluralize(priced.length, ['позицию', 'позиции', 'позиций'])} из {items.length}
            {excluded.length > 0 && ` · ${excluded.length} исключена`}
          </p>
        </div>
      )}

      {/* Прогресс подбора */}
      <div className="mt-4">
        <div className="flex justify-between text-xs text-slate-500">
          <span>Подобрано позиций</span>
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
        <div className="mt-4 flex gap-2.5 rounded-xl bg-blue-50 p-3 text-sm text-blue-900">
          <Info className="mt-0.5 h-4 w-4 shrink-0" />
          <p>
            Итог может измениться: {pending.length} {pluralize(pending.length, ['позиция', 'позиции', 'позиций'])}{' '}
            ещё без цены и в сумму не входит. Окончательную сумму зафиксирует счёт после подбора.
          </p>
        </div>
      )}

      {/* Оплата — отдельная ось */}
      <div className="mt-5 border-t border-slate-100 pt-4">
        <div className="flex items-center justify-between gap-2">
          <span className="text-sm text-slate-500">Оплата</span>
          <Badge tone={payment.tone}>{payment.label}</Badge>
        </div>
        <p className="mt-1 text-xs text-slate-500">{payment.hint}</p>
      </div>

      {/* Счёт */}
      <div className="mt-5">
        {hasInvoice ? (
          <>
            <a
              href={invoiceHref}
              download={`Счёт-${order.invoice.number}.pdf`}
              className={`flex w-full items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-semibold transition ${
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
              Открыть в браузере · № {order.invoice.number}
            </a>
          </>
        ) : (
          <button
            type="button"
            disabled
            className="flex w-full cursor-not-allowed items-center justify-center gap-2 rounded-xl bg-slate-100 px-4 py-3 text-sm font-medium text-slate-400"
          >
            <Lock className="h-4 w-4" /> Счёт появится после подбора
          </button>
        )}
        <p className="mt-3 text-center text-[11px] leading-snug text-slate-400">{order.invoice.note}</p>
      </div>
    </Card>
  );
}
