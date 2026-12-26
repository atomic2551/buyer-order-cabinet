import { order } from '../order'

export function Payer() {
  const { name, inn, kpp, address, email } = order.payer
  return (
    <section className="payer" aria-labelledby="payer-title">
      <h2 id="payer-title">Плательщик</h2>
      <dl>
        <div><dt>Организация</dt><dd>{name}</dd></div>
        <div><dt>ИНН</dt><dd>{inn}</dd></div>
        <div><dt>КПП</dt><dd>{kpp}</dd></div>
        <div><dt>Адрес</dt><dd>{address}</dd></div>
        <div><dt>Почта для документов</dt><dd>{email}</dd></div>
      </dl>
    </section>
  )
}
