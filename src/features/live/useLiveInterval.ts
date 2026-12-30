import { useLiveState } from './LiveUpdates'

/** 推送只通知狀態與警報；最後回報時間、事件與訊息數仍要定期更新。 */
const CONNECTED_MS = 15_000

/** 推送中斷時改成較密集的查詢，畫面仍會更新。 */
const FALLBACK_MS = 5_000

/** 分頁切到背景時，定期更新會暫停。 */
export function useLiveInterval() {
  return useLiveState() === 'live' ? CONNECTED_MS : FALLBACK_MS
}
