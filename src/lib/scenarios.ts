import type { Order, PaymentState, ProcessingStage, ViewItem } from '../types';

export type ScenarioId = 'received' | 'matching' | 'decision' | 'invoiced' | 'paid';

export interface Scenario {
  id: ScenarioId;
  label: string;
  stage: ProcessingStage;
  payment: PaymentState;
  /** Что происходит прямо сейчас — человеческим языком. */
  headline: string;
  description: string;
  /** Нужно ли действие покупателя. null — не нужно. */
  action: string | null;
  next: string;
}

export const STAGES: { id: ProcessingStage; title: string; hint: string }[] = [
  { id: 'received', title: 'Заявка принята', hint: 'Менеджер получил список' },
  { id: 'matching', title: 'Подбор товаров', hint: 'Ищем у поставщиков' },
  { id: 'decision', title: 'Согласование', hint: 'Если нужен ваш ответ' },
  { id: 'invoiced', title: 'Счёт выставлен', hint: 'Окончательная сумма' },
  { id: 'fulfillment', title: 'Отгрузка', hint: 'Комплектуем заказ' },
];

export const PAYMENT_LABELS: Record<PaymentState, { label: string; tone: Tone; hint: string }> = {
  not_invoiced: { label: 'Счёт ещё не выставлен', tone: 'neutral', hint: 'Платить пока нечего' },
  preliminary: {
    label: 'Не оплачено',
    tone: 'neutral',
    hint: 'Счёт предварительный — оплата пока не требуется',
  },
  awaiting: { label: 'Ожидает оплаты', tone: 'warning', hint: 'Оплатите счёт, чтобы мы начали отгрузку' },
  paid: { label: 'Оплачено', tone: 'success', hint: 'Оплата получена' },
};

export type Tone = 'neutral' | 'info' | 'warning' | 'success';

export const SCENARIOS: Scenario[] = [
  {
    id: 'received',
    label: 'Принята',
    stage: 'received',
    payment: 'not_invoiced',
    headline: 'Заявка принята в работу',
    description: 'Мы получили ваш список из 10 позиций. Менеджер начнёт подбор товаров у поставщиков в ближайшее время.',
    action: null,
    next: 'Подберём товары и покажем цены по каждой позиции.',
  },
  {
    id: 'matching',
    label: 'Подбор (сейчас)',
    stage: 'matching',
    payment: 'preliminary',
    headline: 'Подбираем товары: 9 из 10 готово',
    description:
      'Для 9 позиций найдены товары поставщиков и цены. Одну позицию ещё ищем — её стоимость добавится к итогу после подбора.',
    action: null,
    next: 'Закончим подбор и выставим окончательный счёт. Предварительный счёт уже можно скачать.',
  },
  {
    id: 'decision',
    label: 'Нужно решение',
    stage: 'decision',
    payment: 'preliminary',
    headline: 'Нужно ваше решение по 1 позиции',
    description:
      'Поставщики не держат «Тройник DN160/110 45°» в наличии. Мы можем подождать поставку или исключить позицию, чтобы выставить счёт на остальное.',
    action: 'Выберите, что сделать с позицией №10',
    next: 'После вашего ответа выставим окончательный счёт.',
  },
  {
    id: 'invoiced',
    label: 'Счёт выставлен',
    stage: 'invoiced',
    payment: 'awaiting',
    headline: 'Счёт выставлен — ожидаем оплату',
    description:
      'Позиция №10 исключена по вашему решению. Сумма окончательная: 9 позиций.',
    action: 'Оплатите счёт по реквизитам из PDF',
    next: 'После поступления оплаты начнём комплектацию. Сроки отгрузки отсчитываются от даты оплаты.',
  },
  {
    id: 'paid',
    label: 'Оплачено',
    stage: 'fulfillment',
    payment: 'paid',
    headline: 'Оплата получена, комплектуем заказ',
    description: 'Спасибо! Оплата поступила. Товары со склада поставщиков собираются к отгрузке.',
    action: null,
    next: 'Первая партия — через 2–3 рабочих дня, трубы DN160 и обратные клапаны — через 5–7 рабочих дней.',
  },
];

export const DEFAULT_SCENARIO: ScenarioId = 'matching';

/** Как выглядят позиции в каждом состоянии. Цены берутся только из данных — ничего не выдумываем. */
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
