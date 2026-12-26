import { isPriced, type OrderItem } from '../order'
import { ITEM, itemStatus, type StateId } from '../status'

/** Одна секция на позицию: видно, сколько подобрано и какая позиция держит заявку. */
export function Positions({ items, stateId }: { items: OrderItem[]; stateId: StateId }) {
  const ready = items.filter(isPriced).length
  const waiting = items.find((item) => ['searching', 'missing'].includes(itemStatus(item, stateId)))
  const excluded = items.some((item) => itemStatus(item, stateId) === 'excluded')
  const label = excluded ? 'позиций в заказе' : 'позиций подобрано'
  return (
    <div className="positions">
      <p><b>{ready}</b><span> из {items.length} {label}</span></p>
      <div className="segments" aria-hidden="true">
        {items.map((item) => <i key={item.id} className={ITEM[itemStatus(item, stateId)].tone} data-status={itemStatus(item, stateId)} />)}
      </div>
      {waiting && <a href={`#item-${waiting.id}`}>Показать позицию {waiting.id}</a>}
    </div>
  )
}
