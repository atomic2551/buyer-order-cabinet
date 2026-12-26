import { isPriced, type OrderItem } from './order'

/** Этапы обработки заявки. Оплата сюда не входит: у неё отдельный статус. */
export const STAGES = [
  { id: 'received', label: 'Получена' },
  { id: 'matching', label: 'Подбор товаров' },
  { id: 'approval', label: 'Согласование' },
  { id: 'invoice', label: 'Счёт к оплате' },
  { id: 'shipping', label: 'Отгрузка' },
  { id: 'done', label: 'Выполнена' },
] as const

export type StageId = (typeof STAGES)[number]['id']

export const PAYMENT = {
  none: { label: 'Счёта пока нет', tone: 'idle' },
  unpaid: { label: 'Не оплачено', tone: 'idle' },
  due: { label: 'Ждём оплату', tone: 'action' },
  checking: { label: 'Проверяем оплату', tone: 'active' },
  paid: { label: 'Оплачено', tone: 'done' },
} as const

export const ITEM = {
  queued: { label: 'В очереди на подбор', tone: 'idle' },
  matched: { label: 'Подобрано', tone: 'done' },
  searching: { label: 'Подбираем', tone: 'active' },
  missing: { label: 'Не нашли, нужно решение', tone: 'action' },
  excluded: { label: 'Не входит в заказ', tone: 'idle' },
  packing: { label: 'Готовим к отгрузке', tone: 'active' },
  shipped: { label: 'Отгружено', tone: 'done' },
} as const

export type ItemStatus = keyof typeof ITEM

export type StateId = 'received' | 'matching' | 'decision' | 'invoice' | 'checking' | 'shipping' | 'done'

export interface Action {
  label: string
  to: StateId
  primary?: boolean
}

export interface State {
  /** Короткое имя для переключателя прототипа. */
  demo: string
  stage: StageId
  payment: keyof typeof PAYMENT
  title: string
  text: string
  /** Что будет дальше. */
  next: string
  /** Пусто, если от покупателя ничего не требуется. */
  actions: Action[]
  /** Статус строк, для которых есть предложение, и строк, для которых его нет. */
  priced: ItemStatus
  unpriced: ItemStatus
  total: { label: string; note: string } | null
}

export const STATES: Record<StateId, State> = {
  received: {
    demo: 'Получена',
    stage: 'received',
    payment: 'none',
    title: 'Заявка получена',
    text: 'Все 10 позиций у нас. Менеджер проверит список и начнёт подбор у поставщиков.',
    next: 'Подберём товары и покажем цены по каждой позиции.',
    actions: [],
    priced: 'queued',
    unpriced: 'queued',
    total: null,
  },
  matching: {
    demo: 'Подбор: 9 из 10',
    stage: 'matching',
    payment: 'unpaid',
    title: 'Подобрали 9 позиций из 10',
    text: 'Ищем последнюю: тройник DN160/110 45°. По остальным уже есть товар, цена и срок отгрузки.',
    next: 'Найдём тройник или спросим, как поступить. Платить пока не нужно: состав заказа ещё может измениться.',
    actions: [],
    priced: 'matched',
    unpriced: 'searching',
    total: {
      label: 'Предварительный итог за 9 позиций из 10',
      note: 'Сумма вырастет, когда подберём тройник DN160/110 45°. Сейчас его цены в итоге нет.',
    },
  },
  decision: {
    demo: 'Нужно решение',
    stage: 'approval',
    payment: 'unpaid',
    title: 'Нужно ваше решение по одной позиции',
    text: 'Тройник DN160/110 45° (4 шт.) не нашли у поставщиков. Остальные 9 позиций готовы к заказу.',
    next: 'Без тройника сразу перейдём к счёту. Если искать дальше, заявка вернётся в подбор.',
    actions: [
      { label: 'Оформить без тройника', to: 'invoice', primary: true },
      { label: 'Искать дальше', to: 'matching' },
    ],
    priced: 'matched',
    unpriced: 'missing',
    total: {
      label: 'Итог за 9 подобранных позиций',
      note: 'Без тройника сумма не изменится. Если его найдём, она вырастет.',
    },
  },
  invoice: {
    demo: 'Счёт выставлен',
    stage: 'invoice',
    payment: 'due',
    title: 'Счёт готов, можно оплачивать',
    text: 'Скачайте счёт ниже, оплатите его и сообщите нам. В заказе 9 позиций, тройник DN160/110 45° в него не входит.',
    next: 'После оплаты передадим товары в отгрузку.',
    actions: [{ label: 'Сообщить об оплате', to: 'checking' }],
    priced: 'matched',
    unpriced: 'excluded',
    total: { label: 'К оплате за 9 позиций', note: 'Сумма окончательная и совпадает со счётом.' },
  },
  checking: {
    demo: 'Проверяем оплату',
    stage: 'invoice',
    payment: 'checking',
    title: 'Проверяем оплату',
    text: 'Вы сообщили об оплате. Ждём, когда деньги поступят на счёт.',
    next: 'Подтвердим оплату и начнём отгрузку. Повторно платить не нужно.',
    actions: [],
    priced: 'matched',
    unpriced: 'excluded',
    total: { label: 'Сумма по счёту за 9 позиций', note: 'Сумма окончательная и совпадает со счётом.' },
  },
  shipping: {
    demo: 'Отгрузка',
    stage: 'shipping',
    payment: 'paid',
    title: 'Оплата получена, готовим отгрузку',
    text: 'Товары отгрузят в разные сроки: они указаны у каждой позиции и считаются от дня оплаты.',
    next: 'Отметим каждую позицию, когда её отгрузят.',
    actions: [],
    priced: 'packing',
    unpriced: 'excluded',
    total: { label: 'Оплачено за 9 позиций', note: 'Сумма совпадает со счётом.' },
  },
  done: {
    demo: 'Выполнена',
    stage: 'done',
    payment: 'paid',
    title: 'Заявка выполнена',
    text: 'Все 9 оплаченных позиций отгружены.',
    next: 'Счёт останется доступен на этой странице.',
    actions: [],
    priced: 'shipped',
    unpriced: 'excluded',
    total: { label: 'Оплачено за 9 позиций', note: 'Сумма совпадает со счётом.' },
  },
}

/** Состояние из учебных данных: 9 позиций подобраны, одна ждёт, счёт не оплачен. */
export const DEFAULT_STATE: StateId = 'matching'

export function stateFromSearch(search: string): StateId {
  const id = new URLSearchParams(search).get('state')
  return id !== null && Object.hasOwn(STATES, id) ? (id as StateId) : DEFAULT_STATE
}

/** Пока подбор не начат, предложения покупателю не показываем, даже если они есть в данных. */
export function visibleItem(item: OrderItem, state: StateId): OrderItem {
  if (state !== 'received') return item
  return { ...item, supplierName: null, supplierSku: null, unitPriceKopecks: null, lineTotalKopecks: null, shippingEta: null }
}

export function itemStatus(item: OrderItem, state: StateId): ItemStatus {
  return isPriced(item) ? STATES[state].priced : STATES[state].unpriced
}
