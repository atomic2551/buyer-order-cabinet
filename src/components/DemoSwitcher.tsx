import { STATES, type StateId } from '../status'

const states = Object.entries(STATES) as [StateId, (typeof STATES)[StateId]][]

/** Часть прототипа, а не кабинета: показывает, как меняется интерфейс. На телефоне вместо кнопок список. */
export function DemoSwitcher({ current, onChange }: { current: StateId; onChange: (id: StateId) => void }) {
  return (
    <div className="demo" role="group" aria-label="Состояния прототипа">
      <span>Состояния прототипа</span>
      <div className="demo-buttons">
        {states.map(([id, state], index) => (
          <button key={id} type="button" aria-pressed={id === current} onClick={() => onChange(id)}>{index + 1}. {state.demo}</button>
        ))}
      </div>
      <select aria-label="Состояние" value={current} onChange={(event) => onChange(event.target.value as StateId)}>
        {states.map(([id, state], index) => <option key={id} value={id}>{index + 1}. {state.demo}</option>)}
      </select>
    </div>
  )
}
