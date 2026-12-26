import data from './data/order.json'

export interface OrderItem {
  id: number
  clientName: string
  supplierName: string | null
  supplierSku: string | null
  quantity: number
  unit: string
  unitPriceKopecks: number | null
  lineTotalKopecks: number | null
  shippingEta: string | null
}

export type PricedItem = OrderItem & {
  supplierName: string
  unitPriceKopecks: number
  lineTotalKopecks: number
}

export const order = data as Omit<typeof data, 'items'> & { items: OrderItem[] }

export function isPriced(item: OrderItem): item is PricedItem {
  return item.supplierName !== null && item.unitPriceKopecks !== null && item.lineTotalKopecks !== null
}

/** Сумма считается из строк: позиция без цены в итог не попадает и не становится нулём. */
export function pricedTotal(items: OrderItem[]): number {
  return items.filter(isPriced).reduce((sum, item) => sum + item.lineTotalKopecks, 0)
}

/** Сколько подобранных позиций отгрузят за каждый срок. */
export function shippingGroups(items: OrderItem[]): { eta: string; count: number }[] {
  const groups = new Map<string, number>()
  for (const item of items) {
    if (isPriced(item) && item.shippingEta) groups.set(item.shippingEta, (groups.get(item.shippingEta) ?? 0) + 1)
  }
  return [...groups].map(([eta, count]) => ({ eta, count }))
}
