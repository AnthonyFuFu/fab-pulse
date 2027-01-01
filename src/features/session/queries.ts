import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { getJson, postJson } from '../../api/client'

const BASE = '/api/v1/session'

export const SESSION_KEY = ['session']

/** employee 是 null 代表還沒登入。 */
export interface Session {
  employee: { employeeId: string; name: string } | null
}

export const SIGNED_OUT: Session = { employee: null }

export function useSession() {
  return useQuery({ queryKey: SESSION_KEY, queryFn: ({ signal }) => getJson<Session>(BASE, signal) })
}

export function useLogin() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (credentials: { employeeId: string; password: string }) => postJson<Session>(`${BASE}/login`, credentials),
    onSuccess: (session) => queryClient.setQueryData(SESSION_KEY, session),
  })
}

export function useLogout() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: () => postJson<void>(`${BASE}/logout`, {}),
    onSuccess: () => queryClient.setQueryData(SESSION_KEY, SIGNED_OUT),
  })
}
