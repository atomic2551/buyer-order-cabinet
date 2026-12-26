import { useEffect, useRef, useState } from 'react'
import { DemoSwitcher } from './components/DemoSwitcher'
import { Items } from './components/Items'
import { Payer } from './components/Payer'
import { Positions } from './components/Positions'
import { Progress } from './components/Progress'
import { Summary } from './components/Summary'
import { order } from './order'
import { STATES, stateFromSearch, visibleItem, type StateId } from './status'

export function App() {
  const [stateId, setStateId] = useState(() => stateFromSearch(window.location.search))
  const heading = useRef<HTMLHeadingElement>(null)
  const state = STATES[stateId]
  const items = order.items.map((item) => visibleItem(item, stateId))

  useEffect(() => {
    const onBack = () => setStateId(stateFromSearch(window.location.search))
    window.addEventListener('popstate', onBack)
    return () => window.removeEventListener('popstate', onBack)
  }, [])

  // Состояние хранится в адресе: ссылку на любое из них можно отправить.
  function show(id: StateId) {
    window.history.pushState(null, '', `?state=${id}`)
    setStateId(id)
  }

  // После решения покупателя кнопка исчезает, поэтому фокус переходит на новый заголовок.
  function act(id: StateId) {
    show(id)
    heading.current?.focus()
    heading.current?.scrollIntoView({ block: 'center' })
  }

  return (
    <>
      <DemoSwitcher current={stateId} onChange={show} />
      <div className="page">
        <header className="top">
          <p className="company">Кабинет покупателя</p>
          <p className="number">Заявка №{order.number}</p>
        </header>
        <main>
          <section className="status" data-action={state.actions.length > 0} aria-label="Статус заявки">
            <div className="hero">
              <div aria-live="polite">
                {state.actions.length > 0 && <p className="flag">Нужно ваше действие</p>}
                <h1 ref={heading} tabIndex={-1}>{state.title}</h1>
                <p className="lead">{state.text}</p>
              </div>
              <Positions items={items} stateId={stateId} />
            </div>
            {state.actions.length > 0 ? (
              <div className="actions">
                {state.actions.map((action) => (
                  <button key={action.label} type="button" className={action.primary ? 'button primary' : 'button'} onClick={() => act(action.to)}>
                    {action.label}
                  </button>
                ))}
              </div>
            ) : (
              <p className="calm">От вас сейчас ничего не требуется.</p>
            )}
            <Progress stage={state.stage} />
            <p className="next"><b>Что дальше.</b> {state.next}</p>
          </section>
          <Summary state={state} items={items} />
          <Items items={items} stateId={stateId} />
          <Payer />
        </main>
        <footer>Учебный прототип. Реквизиты и счёт вымышлены, оплачивать его нельзя.</footer>
      </div>
    </>
  )
}
