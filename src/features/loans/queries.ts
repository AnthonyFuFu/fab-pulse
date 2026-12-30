import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { getJson, postJson, withQuery } from '../../api/client'
import { STATISTICS_INTERVAL_MS } from '../../api/queryClient'
import type { Page } from '../../types/page'
import { useLiveInterval } from '../live/useLiveInterval'
import type { Department, Loan, LoanAction, LoanImpact, LoanLog, LoanRequest, LoanStatus, LoanUsage } from './types'

const BASE = '/api/v1/loans'

export const USAGE_DAYS = 30

export interface LoanFilter {
  status?: LoanStatus
  equipmentId?: string
  departmentCode?: string
  /** 從 1 開始。 */
  page: number
}

export function useLoans({ page, ...filter }: LoanFilter) {
  const params = { ...filter, page: page - 1, size: 20 }
  return useQuery({
    queryKey: ['loans', 'list', params],
    queryFn: ({ signal }) => getJson<Page<Loan>>(withQuery(BASE, params), signal),
    placeholderData: keepPreviousData,
    refetchInterval: useLiveInterval(),
  })
}

export function useLoan(loanId: string) {
  return useQuery({
    queryKey: ['loans', 'detail', loanId],
    queryFn: ({ signal }) => getJson<Loan>(pathOf(loanId), signal),
    refetchInterval: useLiveInterval(),
  })
}

export function useLoanLogs(loanId: string) {
  return useQuery({
    queryKey: ['loans', 'logs', loanId],
    queryFn: ({ signal }) => getJson<LoanLog[]>(`${pathOf(loanId)}/logs`, signal),
    refetchInterval: useLiveInterval(),
  })
}

export function useLoanUsage() {
  return useQuery({
    queryKey: ['loans', 'usage'],
    queryFn: ({ signal }) => {
      const from = new Date(Date.now() - USAGE_DAYS * 86_400_000).toISOString()
      return getJson<LoanUsage>(withQuery('/api/v1/loan-usage', { from }), signal)
    },
    refetchInterval: STATISTICS_INTERVAL_MS,
  })
}

export function useDepartments() {
  return useQuery({
    queryKey: ['departments'],
    queryFn: ({ signal }) => getJson<Department[]>('/api/v1/departments', signal),
    staleTime: Infinity,
  })
}

export function useLoanImpact(equipmentId: string) {
  return useQuery({
    queryKey: ['loans', 'impact', equipmentId],
    queryFn: ({ signal }) => getJson<LoanImpact>(`/api/v1/equipment/${encodeURIComponent(equipmentId)}/loan-impact`, signal),
    enabled: equipmentId !== '',
  })
}

export function useRequestLoan() {
  const refresh = useRefreshLoans()
  return useMutation({
    mutationFn: (request: LoanRequest) => postJson<Loan>(BASE, request),
    onSettled: refresh,
  })
}

export function useActOnLoan(loanId: number) {
  const refresh = useRefreshLoans()
  return useMutation({
    mutationFn: (request: { action: LoanAction; operator: string; note: string }) =>
      postJson<Loan>(`${pathOf(loanId)}/actions`, request),
    // 失敗也要更新，因為常見的原因是別人已經先處理了
    onSettled: refresh,
  })
}

function useRefreshLoans() {
  const queryClient = useQueryClient()
  return () => {
    for (const key of ['loans', 'equipment', 'wip']) {
      void queryClient.invalidateQueries({ queryKey: [key] })
    }
  }
}

function pathOf(loanId: string | number): string {
  return `${BASE}/${encodeURIComponent(loanId)}`
}
