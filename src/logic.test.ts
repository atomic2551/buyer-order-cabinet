import { describe, expect, it } from 'vitest'
import { money, plural, range } from './format'
import { isPriced, order, pricedTotal, shippingGroups } from './order'
import { itemStatus, stateFromSearch, STATES, visibleItem, type StateId } from './status'

const ids = Object.keys(STATES) as StateId[]
const flat = (text: string) => text.replace(/\u00a0/g, ' ')

describe('данные заявки', () => {
  it('сумма строки равна цене, умноженной на количество', () => {
    for (const item of order.items.filter(isPriced)) {
      expect(item.lineTotalKopecks, item.clientName).toBe(item.unitPriceKopecks * item.quantity)
    }
  })

  it('итог строк совпадает с заявкой и равен 131 786 ₽', () => {
    expect(pricedTotal(order.items)).toBe(order.totalKopecks)
    expect(flat(money(pricedTotal(order.items)))).toBe('131 786 ₽')
  })

  it('подобраны 9 позиций из 10', () => {
    expect(order.items).toHaveLength(order.totalCount)
    expect(order.items.filter(isPriced)).toHaveLength(order.processedCount)
  })

  it('сроки отгрузки покрывают все подобранные позиции', () => {
    expect(shippingGroups(order.items).map((g) => g.count)).toEqual([7, 2])
  })
})

describe('статусы', () => {
  const pending = order.items.find((item) => !isPriced(item))!

  it('действие требуется только на согласовании и оплате', () => {
    expect(ids.filter((id) => STATES[id].actions.length > 0)).toEqual(['decision', 'invoice'])
  })

  it('позиция без предложения никогда не показана подобранной или отгруженной', () => {
    for (const id of ids) expect(['matched', 'packing', 'shipped']).not.toContain(itemStatus(pending, id))
  })

  it('до подбора нет ни цен, ни итога, ни счёта', () => {
    const items = order.items.map((item) => visibleItem(item, 'received'))
    expect(items.some(isPriced)).toBe(false)
    expect(STATES.received.total).toBeNull()
    expect(STATES.received.payment).toBe('none')
  })

  it('отгрузка начинается только после оплаты', () => {
    for (const id of ids) {
      if (['shipping', 'done'].includes(STATES[id].stage)) expect(STATES[id].payment).toBe('paid')
      else expect(STATES[id].payment).not.toBe('paid')
    }
  })

  it('неизвестное состояние в адресе открывает состояние из данных', () => {
    expect(stateFromSearch('?state=invoice')).toBe('invoice')
    expect(stateFromSearch('?state=toString')).toBe('matching')
    expect(stateFromSearch('')).toBe('matching')
  })
})

describe('форматирование', () => {
  it('деньги, склонения и диапазоны', () => {
    expect(flat(money(90550))).toBe('905,50 ₽')
    expect([1, 2, 5, 11, 21].map((n) => flat(plural(n, 'позиция', 'позиции', 'позиций')))).toEqual([
      '1 позиция', '2 позиции', '5 позиций', '11 позиций', '21 позиция',
    ])
    expect(range('5-7 рабочих дней')).toBe('5–7 рабочих дней')
  })
})
