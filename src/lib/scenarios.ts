import type { Order, PaymentState, ProcessingStage, ViewItem } from '../types';

export type ScenarioId = 'received' | 'matching' | 'decision' | 'invoiced' | 'paid';

export interface Scenario {
  id: ScenarioId;
  label: string;
  stage: ProcessingStage;
  payment: PaymentState;
  headline: string;
  description: string;
  /** Нужно ли действие покупателя. null — не нужно. */
  action: string | null;
  next: string;
}

export const STAGES: { id: ProcessingStage; title: string }[] = [
  { id: 'received', title: 'Заявка принята' },
  { id: 'matching', title: 'Подбор товаров' },
  { id: 'decision', title: 'Согласование' },
  { id: 'invoiced', title: 'Счёт выставлен' },
  { id: 'fulfillment', title: 'Отгрузка' },
];

export type Tone = 'neutral' | 'info' | 'warning' | 'success';

export const PAYMENT_LABELS: Record<PaymentState, { label: string; tone: Tone }> = {
  not_invoiced: { label: 'Счёт не выставлен', tone: 'neutral' },
  preliminary: { label: 'Не оплачено', tone: 'neutral' },
  awaiting: { label: 'Ожидает оплаты', tone: 'warning' },
  paid: { label: 'Оплачено', tone: 'success' },
};

export const SCENARIOS: Scenario[] = [
  {
    id: 'received',
    label: 'Принята',
    stage: 'received',
    payment: 'not_invoiced',
    headline: 'Заявка принята в работу',
    description: 'Список из 10 позиций получен, менеджер скоро начнёт подбор у поставщиков.',
    action: null,
    next: 'покажем предложения и цены по позициям',
  },
  {
    id: 'matching',
    label: 'Подбор (сейчас)',
    stage: 'matching',
    payment: 'preliminary',
    headline: 'Подбираем товары: 9 из 10 готово',
    description: 'Девять позиций оценены, одну ещё ищем у поставщиков.',
    action: null,
    next: 'доподберём оставшуюся позицию и выставим итоговый счёт',
  },
  {
    id: 'decision',
    label: 'Нужно решение',
    stage: 'decision',
    payment: 'preliminary',
    headline: 'Нужно решение по позиции №10',
    description: '«Тройник DN160/110 45°» сейчас отсутствует на складах поставщиков.',
    action: 'Выберите: подождать поставку или исключить позицию из заказа',
    next: 'сразу после вашего ответа сформируем итоговый счёт',
  },
  {
    id: 'invoiced',
    label: 'Счёт выставлен',
    stage: 'invoiced',
    payment: 'awaiting',
    headline: 'Счёт выставлен и готов к оплате',
    description: 'Позиция №10 исключена по вашему решению, сумма за 9 позиций окончательная.',
    action: 'Скачайте и оплатите PDF-счёт',
    next: 'начнём комплектацию после поступления оплаты',
  },
  {
    id: 'paid',
    label: 'Оплачено',
    stage: 'fulfillment',
    payment: 'paid',
    headline: 'Оплата получена, комплектуем заказ',
    description: 'Собираем позиции на складе и готовим к отгрузке.',
    action: null,
    next: 'первая партия — 2–3 раб. дня, позиции №8–9 — 5–7 раб. дней',
  },
];

export const DEFAULT_SCENARIO: ScenarioId = 'matching';

export function buildItems(order: Order, scenario: ScenarioId): ViewItem[] {
  return order.items.map((item) => {
    if (scenario === 'received') return { ...item, view: 'pending' };
    if (item.status === 'matched') return { ...item, view: 'matched' };
    if (scenario === 'decision') return { ...item, view: 'decision' };
    if (scenario === 'invoiced' || scenario === 'paid') return { ...item, view: 'excluded' };
    return { ...item, view: 'pending' };
  });
}

export function stageIndex(stage: ProcessingStage): number {
  return STAGES.findIndex((s) => s.id === stage);
}
