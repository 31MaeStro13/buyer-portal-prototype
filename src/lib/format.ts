const rub = (fractionDigits: number) =>
  new Intl.NumberFormat('ru-RU', {
    style: 'currency',
    currency: 'RUB',
    minimumFractionDigits: fractionDigits,
    maximumFractionDigits: fractionDigits,
  });

const RUB0 = rub(0);
const RUB2 = rub(2);

/** Деньги храним в копейках (целые числа) — без ошибок float. */
export function formatKopecks(kopecks: number): string {
  return kopecks % 100 === 0 ? RUB0.format(kopecks / 100) : RUB2.format(kopecks / 100);
}

export function pluralize(n: number, forms: [string, string, string]): string {
  const mod10 = n % 10;
  const mod100 = n % 100;
  if (mod10 === 1 && mod100 !== 11) return forms[0];
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 10 || mod100 >= 20)) return forms[1];
  return forms[2];
}
