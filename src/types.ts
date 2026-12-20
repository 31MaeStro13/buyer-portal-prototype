/** Данные заявки — 1:1 со структурой order.json из учётной системы. */
export type ItemStatus = 'matched' | 'pending';

export interface OrderItem {
  id: number;
  clientName: string;
  supplierName: string | null;
  supplierSku: string | null;
  quantity: number;
  unit: string;
  unitPriceKopecks: number | null;
  lineTotalKopecks: number | null;
  shippingEta: string | null;
  status: ItemStatus;
}

export interface Order {
  number: string;
  paymentStatus: string;
  processedCount: number;
  totalCount: number;
  currency: string;
  totalKopecks: number;
  payer: {
    name: string;
    inn: string;
    kpp: string;
    address: string;
    email: string;
    isFictional: boolean;
    note: string;
  };
  invoice: {
    number: string;
    filename: string;
    url: string;
    isTraining: boolean;
    note: string;
  };
  items: OrderItem[];
  processingNote: string;
}

/**
 * Ось 1 — обработка заявки (что делает компания).
 * Линейная цепочка, этапы идут строго по порядку.
 */
export type ProcessingStage =
  | 'received' // заявка принята, менеджер ещё не начал
  | 'matching' // подбираем товары поставщиков
  | 'decision' // нужно решение покупателя по спорной позиции
  | 'invoiced' // предложение сформировано, счёт выставлен
  | 'fulfillment'; // комплектуем и отгружаем

/**
 * Ось 2 — оплата (что делает покупатель). Независима от обработки.
 */
export type PaymentState =
  | 'not_invoiced' // счёта нет — платить нечего
  | 'preliminary' // есть предварительный счёт, оплата пока не требуется
  | 'awaiting' // окончательный счёт выставлен, ждём оплату
  | 'paid'; // оплата получена

/** Представление позиции в конкретном состоянии демо. */
export type ViewItemState = 'matched' | 'pending' | 'decision' | 'excluded';

export interface ViewItem extends OrderItem {
  view: ViewItemState;
}
