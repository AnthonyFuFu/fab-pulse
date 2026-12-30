import { useState, type ReactNode } from 'react'
import { Link, useParams } from 'react-router'
import { ApiError } from '../api/client'
import { DataView } from '../components/DataView'
import { PageHeading } from '../components/PageHeading'
import { LoanActionDialog } from '../features/loans/LoanActionDialog'
import { LoanStatusLabel } from '../features/loans/LoanStatusLabel'
import { useLoan, useLoanLogs } from '../features/loans/queries'
import { LOAN_ACTION_LABELS, LOAN_PURPOSE_LABELS, NEXT_ACTIONS, type Loan, type LoanAction, type LoanLog } from '../features/loans/types'
import { formatDateTime } from '../utils/format'

export function LoanDetailPage() {
  const { loanId = '' } = useParams()
  return <LoanDetail key={loanId} loanId={loanId} />
}

function LoanDetail({ loanId }: { loanId: string }) {
  const [action, setAction] = useState<LoanAction | null>(null)
  const [notice, setNotice] = useState('')
  const loan = useLoan(loanId)
  const logs = useLoanLogs(loanId)
  const missing = loan.error instanceof ApiError && (loan.error.status === 404 || loan.error.status === 400)

  return (
    <>
      <Link className="back-link" to="/loans">
        回借用紀錄
      </Link>
      <PageHeading title={loan.data ? `${loan.data.equipmentId} 借用` : '設備借用'}>
        {loan.data && <LoanStatusLabel loan={loan.data} />}
      </PageHeading>
      <p className={notice ? 'notice' : undefined} role="status">
        {notice}
      </p>

      {missing ? (
        <div className="panel data-state">找不到這筆借用，請回借用紀錄重新選擇。</div>
      ) : (
        <>
          <section className="panel" aria-label="借用資訊">
            <DataView query={loan}>{(data) => <LoanInfo loan={data} onAct={setAction} />}</DataView>
          </section>
          <section className="panel" aria-labelledby="log-title">
            <div className="panel__heading">
              <h2 id="log-title">處理紀錄</h2>
            </div>
            <DataView query={logs}>{(data) => <LogList logs={data} />}</DataView>
          </section>
        </>
      )}

      {action && loan.data && (
        <LoanActionDialog
          loan={loan.data}
          action={action}
          onClose={() => setAction(null)}
          onDone={(message) => {
            setAction(null)
            setNotice(message)
          }}
        />
      )}
    </>
  )
}

function LoanInfo({ loan, onAct }: { loan: Loan; onAct: (action: LoanAction) => void }) {
  const actions = NEXT_ACTIONS[loan.status]
  return (
    <>
      <dl className="figures figures--lot">
        <Info name="設備">
          <Link to={`/equipment/${encodeURIComponent(loan.equipmentId)}`}>{loan.equipmentName}</Link>
        </Info>
        <Info name="管理部門">{loan.ownerDepartment}</Info>
        <Info name="借用部門">{loan.borrowerDepartment}</Info>
        <Info name="用途">{LOAN_PURPOSE_LABELS[loan.purpose]}</Info>
        <Info name="預定開始">{formatDateTime(loan.plannedStart)}</Info>
        <Info name="預定歸還">{formatDateTime(loan.plannedEnd)}</Info>
        <Info name="實際開始">{loan.startedAt ? formatDateTime(loan.startedAt) : '還沒開始'}</Info>
        <Info name="實際歸還">{loan.returnedAt ? formatDateTime(loan.returnedAt) : '還沒歸還'}</Info>
      </dl>
      <p className="loan-reason">{loan.reason}</p>
      {actions.length > 0 && (
        <div className="action-row">
          {actions.map((action, index) => (
            <button key={action} type="button" className={index === 0 ? undefined : 'button--plain'} onClick={() => onAct(action)}>
              {LOAN_ACTION_LABELS[action]}
            </button>
          ))}
        </div>
      )}
    </>
  )
}

function Info({ name, children }: { name: string; children: ReactNode }) {
  return (
    <div>
      <dt>{name}</dt>
      <dd>{children}</dd>
    </div>
  )
}

function LogList({ logs }: { logs: LoanLog[] }) {
  return (
    <ul className="rejection-list">
      {logs.map((log) => (
        <li key={`${log.actedAt}-${log.action}`}>
          <span>
            {log.action === 'REQUEST' ? '申請借用' : LOAN_ACTION_LABELS[log.action]}，{log.operator}
          </span>
          <time dateTime={log.actedAt}>{formatDateTime(log.actedAt)}</time>
          {log.note && <span className="soft">{log.note}</span>}
        </li>
      ))}
    </ul>
  )
}
