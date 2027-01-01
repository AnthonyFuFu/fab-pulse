import { useQuery } from '@tanstack/react-query'
import { getJson } from '../../api/client'

/** 換班時要跟著換人。 */
const REFRESH_MS = 60_000

export const TEAM_LABELS = { A: '日班 A 組', B: '日班 B 組', C: '夜班 C 組', D: '夜班 D 組' } as const

export type Team = keyof typeof TEAM_LABELS

export interface Contact {
  employeeId: string
  name: string
  title: string
  /** null 代表不輪班。 */
  team: Team | null
  extension: string
  email: string
  lead: boolean
  onDuty: boolean
}

export interface Station {
  code: string
  name: string
  department: string
  equipmentIds: string[]
  steps: { stepNo: number; name: string }[]
  contacts: Contact[]
}

export interface Stations {
  shift: { team: Team; endsAt: string }
  stations: Station[]
}

export function useStations() {
  return useQuery({
    queryKey: ['stations'],
    queryFn: ({ signal }) => getJson<Stations>('/api/v1/stations', signal),
    staleTime: REFRESH_MS,
    refetchInterval: REFRESH_MS,
  })
}

/** 先找值班的人，找不到再找負責人。 */
export function toCallFirst({ contacts }: Station): Contact[] {
  return [...contacts.filter((contact) => contact.onDuty), ...contacts.filter((contact) => contact.lead && !contact.onDuty)]
}
