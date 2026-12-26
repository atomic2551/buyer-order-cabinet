import { STATES, type StateId } from '../status'

/** Часть прототипа, а не кабинета: показывает, как меняется интерфейс. */
export function DemoSwitcher({ current, onChange }: { current: StateId; onChange: (id: StateId) => void }) {
  return (
    <label className="demo">
      <span>Прототип. Показать состояние:</span>
      <select value={current} onChange={(event) => onChange(event.target.value as StateId)}>
        {Object.entries(STATES).map(([id, state], index) => (
          <option key={id} value={id}>{index + 1}. {state.demo}</option>
        ))}
      </select>
    </label>
  )
}
