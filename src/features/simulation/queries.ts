import { useMutation } from '@tanstack/react-query'
import { postJson, withQuery } from '../../api/client'

/** action 是按鈕的文字；target 是 false 的情境不需要選設備。 */
export const SCENARIOS = [
  { slug: 'equipment-down', action: '設備停機', target: true, effect: '設備停下來並送出警報，手上的批次會停在原地。' },
  { slug: 'equipment-disconnected', action: '設備失聯', target: true, effect: '設備停止回報，30 秒後出現警報。' },
  { slug: 'process-drift', action: '溫度漂移', target: true, effect: '溫度慢慢升高，約 1 到 4 分鐘後超出管制界限。' },
  { slug: 'wrong-recipe', action: '用錯配方', target: true, effect: '這台設備的下一個批次用錯配方，會被扣留。' },
  { slug: 'queue-time-exceeded', action: '等待超時', target: false, effect: '下一個清洗完的批次進不了爐管，約 11 分鐘後被扣留。' },
  {
    slug: 'process-overtime',
    action: '加工超時',
    target: false,
    effect: '下一個該出站的批次多停留約 2 分鐘，會出現加工超時警報；優先選你投的批次。',
  },
  { slug: 'normal-operation', action: '全部恢復正常', target: false, effect: '停機與失聯的設備恢復運作，溫度回到正常。' },
] as const

export type Scenario = (typeof SCENARIOS)[number]

/** 情境由模擬器執行，不經過後端；後端只看到設備送來的結果。 */
export function useTriggerScenario() {
  return useMutation({
    mutationFn: ({ scenario, equipmentId }: { scenario: Scenario; equipmentId: string }) =>
      postJson<unknown>(
        withQuery(`/simulator/scenarios/${scenario.slug}`, { equipmentId: scenario.target ? equipmentId : undefined }),
        {},
      ),
  })
}
