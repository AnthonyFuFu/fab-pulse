import { useState } from 'react'
import { ApiError, describeError } from '../../api/client'
import { SelectField } from '../../components/SelectField'
import { useAllEquipment } from '../equipment/queries'
import { SCENARIOS, useTriggerScenario, type Scenario } from './queries'

const DEFAULT_EQUIPMENT = 'ETCH-01'

export function ScenarioPanel() {
  const [equipmentId, setEquipmentId] = useState(DEFAULT_EQUIPMENT)
  const equipment = useAllEquipment()
  const { mutate, isPending, error, isSuccess, variables } = useTriggerScenario()
  const ids = equipment.data?.items.map((item) => item.equipmentId) ?? [DEFAULT_EQUIPMENT]

  return (
    <>
      <div className="scenario-target">
        <SelectField label="設備" value={equipmentId} options={ids.map((id) => [id, id] as const)} onChange={setEquipmentId} />
      </div>
      <ul className="scenario-list">
        {SCENARIOS.map((scenario) => (
          <li key={scenario.slug}>
            <button type="button" className="button--plain" disabled={isPending} onClick={() => mutate({ scenario, equipmentId })}>
              {scenario.action}
            </button>
            <span className="soft">{scenario.effect}</span>
          </li>
        ))}
      </ul>
      <div role="status">{isSuccess && <p className="notice">{describe(variables.scenario, variables.equipmentId)}</p>}</div>
      {error && (
        <p className="form-error" role="alert">
          {error instanceof ApiError && error.status < 500 ? describeError(error) : '模擬器沒有回應，請確認模擬器已經啟動。'}
        </p>
      )}
    </>
  )
}

function describe({ action, target }: Scenario, equipmentId: string): string {
  return target ? `已送出：${equipmentId} ${action}。` : `已送出：${action}。`
}
