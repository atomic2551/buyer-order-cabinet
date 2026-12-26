import { STAGES, type StageId } from '../status'

export function Progress({ stage }: { stage: StageId }) {
  const current = STAGES.findIndex((item) => item.id === stage)
  const finished = current === STAGES.length - 1
  return (
    <ol className="progress" aria-label="Этапы обработки заявки">
      {STAGES.map((item, index) => {
        const mark = index < current || finished ? 'past' : index === current ? 'now' : 'later'
        const hint = { past: 'пройден', now: 'сейчас', later: 'впереди' }[mark]
        return (
          <li key={item.id} className={mark} aria-current={index === current ? 'step' : undefined}>
            <span className="joint" aria-hidden="true" />
            <span>{item.label}</span>
            <span className="sr">: {hint}</span>
          </li>
        )
      })}
    </ol>
  )
}
