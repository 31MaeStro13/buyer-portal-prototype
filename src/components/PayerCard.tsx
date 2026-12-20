import { Check, Copy } from 'lucide-react';
import { useState } from 'react';
import type { Order } from '../types';
import { Card } from './ui';

export function PayerCard({ payer }: { payer: Order['payer'] }) {
  const rows: { label: string; value: string; copy?: boolean }[] = [
    { label: 'ИНН', value: payer.inn, copy: true },
    { label: 'КПП', value: payer.kpp, copy: true },
    { label: 'Адрес', value: payer.address },
    { label: 'Email для документов', value: payer.email },
  ];

  return (
    <Card className="p-5 sm:p-6">
      <h2 className="text-xs font-semibold uppercase tracking-wide text-slate-500">Покупатель и плательщик</h2>
      <p className="mt-2 font-semibold text-slate-900">{payer.name}</p>
      <dl className="mt-3 divide-y divide-slate-100 text-sm">
        {rows.map((r) => (
          <div key={r.label} className="flex items-center justify-between gap-3 py-2">
            <dt className="text-slate-500">{r.label}</dt>
            <dd className="flex min-w-0 items-center gap-1.5 text-right text-slate-800">
              <span className="break-all tabular-nums">{r.value}</span>
              {r.copy && <CopyButton value={r.value} label={r.label} />}
            </dd>
          </div>
        ))}
      </dl>
      {payer.isFictional && <p className="mt-3 text-[11px] text-slate-400">{payer.note}</p>}
    </Card>
  );
}

function CopyButton({ value, label }: { value: string; label: string }) {
  const [done, setDone] = useState(false);
  return (
    <button
      type="button"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(value);
          setDone(true);
          setTimeout(() => setDone(false), 1500);
        } catch {
          /* clipboard недоступен (http/iframe) — молча игнорируем */
        }
      }}
      aria-label={`Скопировать ${label}`}
      className="rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
    >
      {done ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />}
    </button>
  );
}
