import { money, plural, range } from '../format'
import { isPriced, type OrderItem } from '../order'
import { ITEM, itemStatus, type ItemStatus, type StateId } from '../status'
import { Badge } from './Badge'

/** Что написать вместо товара, если предложения нет. */
const NO_OFFER: Partial<Record<ItemStatus, string>> = {
  queued: 'Подбор ещё не начался',
  searching: 'Ищем подходящий товар у поставщиков',
  missing: 'У поставщиков нет подходящего товара',
  excluded: 'Поставщика не нашли, позиция исключена',
}

export function Items({ items, stateId }: { items: OrderItem[]; stateId: StateId }) {
  const priced = items.filter(isPriced).length
  // Позиции, по которым ещё идёт работа, стоят первыми: ради них покупатель и открывает список.
  const open = (item: OrderItem) => ['searching', 'missing'].includes(itemStatus(item, stateId))
  const sorted = [...items].sort((a, b) => Number(open(b)) - Number(open(a)))
  return (
    <section className="items" aria-labelledby="items-title">
      <div className="items-head">
        <h2 id="items-title">Товары</h2>
        <p>{priced > 0 ? `Есть предложение по ${priced} из ${items.length}` : plural(items.length, 'позиция', 'позиции', 'позиций')}</p>
      </div>
      <ol>
        {sorted.map((item) => <Item key={item.id} item={item} status={itemStatus(item, stateId)} />)}
      </ol>
    </section>
  )
}

function Item({ item, status }: { item: OrderItem; status: ItemStatus }) {
  const quantity = `${item.quantity}\u00a0${item.unit}`
  return (
    <li id={`item-${item.id}`} className="item" data-status={status}>
      <span className="index"><span className="sr">Позиция </span>{item.id}</span>
      <div className="names">
        <p className="asked"><span>В вашей заявке</span>{item.clientName}</p>
        {isPriced(item) ? (
          <p className="offered"><span>Предлагаем</span><b>{item.supplierName}</b><small>Артикул {item.supplierSku}</small></p>
        ) : (
          <p className="offered none"><span>Предложение</span>{NO_OFFER[status]}</p>
        )}
      </div>
      <div className="facts">
        <Badge {...ITEM[status]} />
        {item.shippingEta && status !== 'shipped' && <p>Отгрузка: {range(item.shippingEta)}</p>}
      </div>
      <div className="price">
        {isPriced(item) ? (
          <>
            <p className="line">{money(item.lineTotalKopecks)}</p>
            <p>{quantity} × {money(item.unitPriceKopecks)}</p>
          </>
        ) : (
          <>
            <p className="line unknown">{status === 'excluded' ? 'Не в счёте' : 'Цены пока нет'}</p>
            <p>{quantity}</p>
          </>
        )}
      </div>
    </li>
  )
}
