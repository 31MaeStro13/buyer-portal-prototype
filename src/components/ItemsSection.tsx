import { ArrowDown, CircleAlert, Hourglass, Search, Truck, X } from 'lucide-react';
import { useMemo, useState } from 'react';
import { formatKopecks } from '../lib/format';
import type { ViewItem } from '../types';
import { Badge, Card } from './ui';

type Filter = 'all' | 'matched' | 'open';

interface Props {
  items: ViewItem[];
  onExclude: () => void;
  onWait: () => void;
}

export function ItemsSection({ items, onExclude, onWait }: Props) {
  const [filter, setFilter] = useState<Filter>('all');
  const [query, setQuery] = useState('');

  const pendingCount = items.filter((i) => i.view === 'pending' || i.view === 'decision').length;
  const excludedCount = items.filter((i) => i.view === 'excluded').length;

  const counts = {
    all: items.length,
    matched: items.filter((i) => i.view === 'matched').length,
    open: items.filter((i) => i.view !== 'matched').length,
  };

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items.filter((i) => {
      if (filter === 'matched' && i.view !== 'matched') return false;
      if (filter === 'open' && i.view === 'matched') return false;
      if (!q) return true;
      return [i.clientName, i.supplierName, i.supplierSku].some((s) => s?.toLowerCase().includes(q));
    });
  }, [items, filter, query]);

  const tabs: { id: Filter; label: string }[] = [
    { id: 'all', label: 'Все' },
    { id: 'matched', label: 'Подобраны' },
    { id: 'open', label: pendingCount === 0 && excludedCount > 0 ? 'Исключены' : 'Без цены' },
  ];

  return (
    <Card>
      <div className="flex flex-col gap-3 border-b border-slate-100 p-5 sm:p-6 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h2 className="text-lg font-semibold text-slate-900">Товары по заявке</h2>
          <p className="mt-0.5 text-sm text-slate-500">
            Сверху — как в вашей заявке, ниже — что мы предлагаем от поставщика
          </p>
        </div>
        <div className="flex flex-col gap-2 sm:flex-row">
          <div className="flex rounded-lg bg-slate-100 p-1" role="tablist">
            {tabs.map((t) => (
              <button
                key={t.id}
                type="button"
                role="tab"
                aria-selected={filter === t.id}
                onClick={() => setFilter(t.id)}
                className={`flex-1 whitespace-nowrap rounded-md px-3 py-1.5 text-sm font-medium transition ${
                  filter === t.id ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {t.label} <span className="tabular-nums text-slate-400">{counts[t.id]}</span>
              </button>
            ))}
          </div>
          <label className="relative block">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              aria-label="Поиск по названию или артикулу"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Поиск по названию или артикулу"
              className="w-full rounded-lg border border-slate-200 py-2 pl-9 pr-3 text-sm outline-none placeholder:text-slate-400 focus:border-blue-400 focus:ring-2 focus:ring-blue-100 sm:w-64"
            />
          </label>
        </div>
      </div>

      {/* Desktop: таблица */}
      <div className="hidden lg:block">
        <table className="w-full table-fixed text-sm">
          <colgroup>
            <col className="w-12" />
            <col />
            <col className="w-28" />
            <col className="w-28" />
            <col className="w-32" />
            <col className="w-44" />
          </colgroup>
          <thead>
            <tr className="border-b border-slate-100 text-left text-xs font-medium uppercase tracking-wide text-slate-500">
              <th className="py-3 pl-6 pr-2">№</th>
              <th className="px-3 py-3">Ваша позиция → предложение поставщика</th>
              <th className="px-3 py-3 text-right">Кол-во</th>
              <th className="px-3 py-3 text-right">Цена</th>
              <th className="px-3 py-3 text-right">Сумма</th>
              <th className="py-3 pl-3 pr-6">Отгрузка</th>
            </tr>
          </thead>
          <tbody>
            {visible.map((item) => (
              <tr
                key={item.id}
                className={`border-b border-slate-100 align-top last:border-0 ${rowBg(item)}`}
              >
                <td className="py-4 pl-6 pr-2 tabular-nums text-slate-400">{item.id}</td>
                <td className="px-3 py-4">
                  <Mapping item={item} onExclude={onExclude} onWait={onWait} />
                </td>
                <td className="whitespace-nowrap px-3 py-4 text-right tabular-nums text-slate-700">
                  {item.quantity} {item.unit}
                </td>
                <td className="whitespace-nowrap px-3 py-4 text-right tabular-nums text-slate-700">
                  {item.view === 'matched' && item.unitPriceKopecks != null ? formatKopecks(item.unitPriceKopecks) : <Dash />}
                </td>
                <td className="whitespace-nowrap px-3 py-4 text-right font-semibold tabular-nums text-slate-900">
                  {item.view === 'matched' && item.lineTotalKopecks != null ? formatKopecks(item.lineTotalKopecks) : <NoPrice item={item} />}
                </td>
                <td className="py-4 pl-3 pr-6">
                  <Eta item={item} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Mobile / tablet: карточки */}
      <ul className="divide-y divide-slate-100 lg:hidden">
        {visible.map((item) => (
          <li key={item.id} className={`p-4 sm:px-6 ${rowBg(item)}`}>
            <div className="flex gap-3">
              <span className="w-5 shrink-0 pt-0.5 text-sm tabular-nums text-slate-400">{item.id}</span>
              <div className="min-w-0 flex-1">
                <Mapping item={item} onExclude={onExclude} onWait={onWait} />
                <dl className="mt-3 grid grid-cols-3 gap-2 rounded-lg bg-slate-50 p-3 text-sm">
                  <div>
                    <dt className="text-xs text-slate-500">Кол-во</dt>
                    <dd className="tabular-nums text-slate-800">
                      {item.quantity} {item.unit}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-slate-500">Цена</dt>
                    <dd className="tabular-nums text-slate-800">
                      {item.view === 'matched' && item.unitPriceKopecks != null ? formatKopecks(item.unitPriceKopecks) : <Dash />}
                    </dd>
                  </div>
                  <div className="text-right">
                    <dt className="text-xs text-slate-500">Сумма</dt>
                    <dd className="font-semibold tabular-nums text-slate-900">
                      {item.view === 'matched' && item.lineTotalKopecks != null ? formatKopecks(item.lineTotalKopecks) : <NoPrice item={item} />}
                    </dd>
                  </div>
                </dl>
                <div className="mt-2">
                  <Eta item={item} />
                </div>
              </div>
            </div>
          </li>
        ))}
      </ul>

      {visible.length === 0 && (
        <p className="p-8 text-center text-sm text-slate-500">Ничего не найдено. Попробуйте изменить запрос или фильтр.</p>
      )}
    </Card>
  );
}

function rowBg(item: ViewItem) {
  if (item.view === 'decision') return 'bg-amber-50/60';
  if (item.view === 'excluded') return 'bg-slate-50/70';
  return '';
}

function Dash() {
  return <span className="text-slate-300">—</span>;
}

function NoPrice({ item }: { item: ViewItem }) {
  if (item.view === 'excluded') return <span className="text-xs font-normal text-slate-400">не входит</span>;
  return <span className="text-xs font-normal text-slate-500">цена уточняется</span>;
}

function Eta({ item }: { item: ViewItem }) {
  if (item.view === 'matched' && item.shippingEta) {
    return (
      <span className="inline-flex items-start gap-1.5 text-xs leading-snug text-slate-600">
        <Truck className="mt-px h-3.5 w-3.5 shrink-0 text-slate-400" />
        {item.shippingEta}
      </span>
    );
  }
  if (item.view === 'excluded') return null;
  return <span className="text-xs text-slate-400">Срок станет известен после подбора</span>;
}

function Mapping({ item, onExclude, onWait }: { item: ViewItem; onExclude: () => void; onWait: () => void }) {
  return (
    <div className="min-w-0">
      <p className="text-[11px] font-medium uppercase tracking-wide text-slate-400">В заявке</p>
      <p className={`break-words text-slate-600 ${item.view === 'excluded' ? 'line-through decoration-slate-300' : ''}`}>
        {item.clientName}
      </p>

      <div className="my-1.5 flex items-center gap-1.5 text-slate-300" aria-hidden>
        <ArrowDown className="h-3.5 w-3.5" />
      </div>

      {item.view === 'matched' && (
        <div className="rounded-lg border border-emerald-100 bg-emerald-50/50 px-3 py-2">
          <p className="text-[11px] font-medium uppercase tracking-wide text-emerald-700">Предлагаем</p>
          <p className="break-words font-medium text-slate-900">{item.supplierName}</p>
          <p className="mt-0.5 text-xs text-slate-500">Арт. {item.supplierSku}</p>
        </div>
      )}

      {item.view === 'pending' && (
        <div className="flex items-start gap-2 rounded-lg border border-dashed border-slate-300 px-3 py-2">
          <Hourglass className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
          <div>
            <p className="font-medium text-slate-700">Ожидает подбора</p>
            <p className="text-xs text-slate-500">Менеджер ищет подходящий товар у поставщиков. Позиция не потеряна.</p>
          </div>
        </div>
      )}

      {item.view === 'decision' && (
        <div className="rounded-lg border border-amber-300 bg-amber-50 px-3 py-2">
          <div className="flex items-start gap-2">
            <CircleAlert className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
            <div>
              <p className="font-medium text-amber-900">Нет в наличии у поставщиков</p>
              <p className="text-xs text-amber-900/80">Подождать поставку (срок уточним) или исключить из заказа?</p>
            </div>
          </div>
          <div className="mt-2 flex flex-wrap gap-2 pl-6">
            <button
              type="button"
              onClick={onWait}
              className="rounded-md bg-white px-2.5 py-1 text-xs font-medium text-slate-800 ring-1 ring-inset ring-slate-300 hover:bg-slate-50"
            >
              Подождать
            </button>
            <button
              type="button"
              onClick={onExclude}
              className="rounded-md bg-amber-600 px-2.5 py-1 text-xs font-medium text-white hover:bg-amber-700"
            >
              Исключить
            </button>
          </div>
        </div>
      )}

      {item.view === 'excluded' && (
        <div className="flex items-center gap-2">
          <Badge>
            <X className="h-3 w-3" /> Исключена по вашему решению
          </Badge>
        </div>
      )}
    </div>
  );
}
