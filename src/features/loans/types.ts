export const LOAN_STATUSES = ['REQUESTED', 'APPROVED', 'IN_USE', 'QUALIFYING', 'RETURNED', 'REJECTED', 'CANCELLED'] as const
export type LoanStatus = (typeof LOAN_STATUSES)[number]

export const LOAN_STATUS_LABELS: Record<LoanStatus, string> = {
  REQUESTED: '等待核准',
  APPROVED: '已核准',
  IN_USE: '使用中',
  QUALIFYING: '驗證中',
  RETURNED: '已歸還',
  REJECTED: '已退回',
  CANCELLED: '已取消',
}

export const LOAN_PURPOSES = [
  'PRODUCT_DEVELOPMENT',
  'PROCESS_DEVELOPMENT',
  'EQUIPMENT_VERIFICATION',
  'PREVENTIVE_MAINTENANCE',
] as const
export type LoanPurpose = (typeof LOAN_PURPOSES)[number]

export const LOAN_PURPOSE_LABELS: Record<LoanPurpose, string> = {
  PRODUCT_DEVELOPMENT: '產品開發',
  PROCESS_DEVELOPMENT: '製程開發',
  EQUIPMENT_VERIFICATION: '設備驗證',
  PREVENTIVE_MAINTENANCE: '預防保養',
}

export interface Loan {
  id: number
  equipmentId: string
  equipmentName: string
  ownerDepartment: string
  borrowerDepartment: string
  purpose: LoanPurpose
  reason: string
  plannedStart: string
  plannedEnd: string
  status: LoanStatus
  overdue: boolean
  startedAt: string | null
  returnedAt: string | null
}

export type LoanAction = 'APPROVE' | 'REJECT' | 'CANCEL' | 'START' | 'FINISH' | 'PASS' | 'FAIL'

export const LOAN_ACTION_LABELS: Record<LoanAction, string> = {
  APPROVE: '核准',
  REJECT: '退回',
  CANCEL: '取消申請',
  START: '開始使用',
  FINISH: '結束使用',
  PASS: '驗證通過，歸還',
  FAIL: '驗證沒有通過',
}

/** 目前狀態可以做的操作，第一個是主要的；是否允許仍以後端為準。 */
export const NEXT_ACTIONS: Record<LoanStatus, LoanAction[]> = {
  REQUESTED: ['APPROVE', 'REJECT', 'CANCEL'],
  APPROVED: ['START', 'CANCEL'],
  IN_USE: ['FINISH'],
  QUALIFYING: ['PASS', 'FAIL'],
  RETURNED: [],
  REJECTED: [],
  CANCELLED: [],
}

export interface LoanLog {
  action: 'REQUEST' | LoanAction
  operator: string
  note: string | null
  actedAt: string
}

export interface LoanRequest {
  equipmentId: string
  departmentCode: string
  purpose: LoanPurpose
  reason: string
  plannedStart: string
  plannedEnd: string
  requestedBy: string
}

export interface LoanImpact {
  equipmentId: string
  groupName: string
  otherAvailable: number
  lotsWaiting: number
}

export interface Department {
  code: string
  name: string
  equipmentIds: string[]
}

export interface LoanUsage {
  equipmentSeconds: number
  engineeringSeconds: number
  maintenanceSeconds: number
  departments: { department: string; loanCount: number; seconds: number }[]
}
