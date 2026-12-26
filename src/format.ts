const whole = new Intl.NumberFormat('ru-RU', { maximumFractionDigits: 0 })
const exact = new Intl.NumberFormat('ru-RU', { minimumFractionDigits: 2, maximumFractionDigits: 2 })

/** Деньги хранятся в копейках, чтобы не было ошибок округления. */
export function money(kopecks: number): string {
  const format = kopecks % 100 === 0 ? whole : exact
  return `${format.format(kopecks / 100)}\u00a0₽`
}

/** plural(2, 'позиция', 'позиции', 'позиций') → «2 позиции» */
export function plural(count: number, one: string, few: string, many: string): string {
  const tens = count % 100
  const ones = count % 10
  const word = tens > 10 && tens < 15 ? many : ones === 1 ? one : ones > 1 && ones < 5 ? few : many
  return `${count}\u00a0${word}`
}

/** «2-3 рабочих дня» → «2–3 рабочих дня» */
export function range(text: string): string {
  return text.replace(/(\d)-(\d)/g, '$1–$2')
}
