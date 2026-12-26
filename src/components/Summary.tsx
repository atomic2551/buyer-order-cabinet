import { money, plural, range } from '../format'
import { isPriced, order, pricedTotal, shippingGroups, type OrderItem } from '../order'
import { PAYMENT, type State } from '../status'
import { Badge } from './Badge'

export function Summary({ state, items }: { state: State; items: OrderItem[] }) {
  const { total, payment } = state
  return (
    <section className="summary" aria-label="Сумма и счёт">
      <div>
        <h2>{total?.label ?? 'Сумма заявки'}</h2>
        {total ? (
          <>
            <p className="total">{money(pricedTotal(items))}</p>
            <p className="note">{total.note}</p>
          </>
        ) : (
          <p className="note">Появится, когда подберём первые товары и узнаем цены.</p>
        )}
      </div>
      <div>
        <h2>Счёт и оплата</h2>
        <Badge {...PAYMENT[payment]} />
        {payment === 'none' ? (
          <p className="note">Счёт можно будет скачать здесь.</p>
        ) : (
          <>
            <a className={payment === 'due' ? 'button primary download' : 'button download'} href={`${import.meta.env.BASE_URL}${order.invoice.filename}`} download={`Счёт ${order.invoice.number}.pdf`}>
              Скачать счёт, PDF
            </a>
            <p className="note">
              {payment === 'unpaid' ? 'Предварительный счёт' : 'Счёт'} № {order.invoice.number} на {plural(items.filter(isPriced).length, 'позицию', 'позиции', 'позиций')}.
              {payment === 'unpaid' && ' Оплачивать его пока рано.'}
            </p>
          </>
        )}
      </div>
      {total && state.stage !== 'done' && (
        <div>
          <h2>Сроки отгрузки</h2>
          <ul className="eta">
            {shippingGroups(items).map(({ eta, count }) => (
              <li key={eta}><b>{plural(count, 'позиция', 'позиции', 'позиций')}:</b> {range(eta)}</li>
            ))}
          </ul>
        </div>
      )}
    </section>
  )
}
