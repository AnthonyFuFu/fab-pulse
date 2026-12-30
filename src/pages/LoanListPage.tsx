import { useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { DataView } from '../components/DataView'
import { PageHeading } from '../components/PageHeading'
import { Pagination } from '../components/Pagination'
import { SelectField } from '../components/SelectField'
import { ShareBar } from '../components/ShareBar'
import { LoanStatusLabel } from '../features/loans/LoanStatusLabel'
import { USAGE_DAYS, useDepartments, useLoans, useLoanUsage } from '../features/loans/queries'
import { RequestLoanDialog } from '../features/loans/RequestLoanDialog'
import { LOAN_PURPOSE_LABELS, LOAN_STATUS_LABELS, LOAN_STATUSES, type Loan, type LoanUsage } from '../features/loans/types'
import { useFilterParams } from '../hooks/useFilterParams'
import { formatDateTime, formatDuration } from '../utils/format'

export function LoanListPage() {
  const { text, option, page, update, clear } = useFilterParams()
  const [requesting, setRequesting] = useState(false)
  const navigate = useNavigate()
  const status = option('status', LOAN_STATUSES)
  const equipmentId = text('equipmentId')
  const departmentCode = text('department')

  const departments = useDepartments()
  const loans = useLoans({ status, equipmentId, departmentCode, page })
  const usage = useLoanUsage()

  const allDepartments = departments.data ?? []
  const equipmentIds = allDepartments.flatMap((department) => department.equipmentIds).sort()
  const filtered = Boolean(status || equipmentId || departmentCode)

  return (
    <>
      <PageHeading title="設備借用" />
      <p className="summary">記錄哪個部門借用哪一台設備。借出期間，設備不能加工生產批次。</p>

      <section className="panel" aria-labelledby="usage-title">
        <div className="panel__heading">
          <h2 id="usage-title">各部門使用時間</h2>
          <span>最近 {USAGE_DAYS} 天</span>
        </div>
        <DataView query={usage} isEmpty={(data) => data.departments.length === 0} empty="這段時間沒有借用紀錄。">
          {(data) => <Usage usage={data} />}
        </DataView>
      </section>

      <div className="filters">
        <SelectField
          label="狀態"
          value={status ?? ''}
          options={[['', '全部'], ...LOAN_STATUSES.map((value) => [value, LOAN_STATUS_LABELS[value]] as const)]}
          onChange={(value) => update({ status: value })}
        />
        <SelectField
          label="借用部門"
          value={departmentCode}
          options={[['', '全部'], ...allDepartments.map(({ code, name }) => [code, name] as const)]}
          onChange={(value) => update({ department: value })}
        />
        <SelectField
          label="設備"
          value={equipmentId}
          options={[['', '全部'], ...equipmentIds.map((id) => [id, id] as const)]}
          onChange={(value) => update({ equipmentId: value })}
        />
        {filtered && (
          <button type="button" className="button--plain" onClick={clear}>
            清除條件
          </button>
        )}
        <button type="button" className="filters__action" disabled={!departments.data} onClick={() => setRequesting(true)}>
          申請借用
        </button>
      </div>

      <section className="panel" aria-label="借用紀錄">
        <DataView
          query={loans}
          isEmpty={(data) => data.totalItems === 0}
          empty={filtered ? '沒有符合條件的借用紀錄。' : '還沒有借用紀錄。'}
        >
          {(data) => (
            <>
              <LoanTable loans={data.items} />
              <Pagination label="借用分頁" data={data} onChange={(next) => update({ page: String(next) })} />
            </>
          )}
        </DataView>
      </section>

      {requesting && (
        <RequestLoanDialog
          departments={allDepartments}
          onClose={() => setRequesting(false)}
          onDone={(loan) => void navigate(`/loans/${loan.id}`)}
        />
      )}
    </>
  )
}

function Usage({ usage }: { usage: LoanUsage }) {
  const { departments, engineeringSeconds, maintenanceSeconds, equipmentSeconds } = usage
  const borrowed = engineeringSeconds + maintenanceSeconds
  return (
    <>
      <dl className="figures figures--two">
        <div>
          <dt>工程使用占全部設備時間</dt>
          <dd>
            <ShareBar part={engineeringSeconds} whole={equipmentSeconds} />
          </dd>
        </div>
        <div>
          <dt>預防保養占全部設備時間</dt>
          <dd>
            <ShareBar part={maintenanceSeconds} whole={equipmentSeconds} />
          </dd>
        </div>
      </dl>
      <h3 className="minor-title">借用時間的分布</h3>
      <ul className="usage-list">
        {departments.map(({ department, loanCount, seconds }) => (
          <li key={department}>
            <span>{department}</span>
            <ShareBar part={seconds} whole={borrowed} />
            <span className="soft">
              {loanCount} 次，{formatDuration(seconds)}
            </span>
          </li>
        ))}
      </ul>
    </>
  )
}

function LoanTable({ loans }: { loans: Loan[] }) {
  return (
    <table className="data-table">
      <thead>
        <tr>
          <th scope="col">設備</th>
          <th scope="col">狀態</th>
          <th scope="col">借用部門</th>
          <th scope="col">用途</th>
          <th scope="col">預定時間</th>
        </tr>
      </thead>
      <tbody>
        {loans.map((loan) => (
          <tr key={loan.id}>
            <th scope="row">
              <Link to={`/loans/${loan.id}`}>{loan.equipmentId}</Link>
              <span className="soft">{loan.ownerDepartment}管理</span>
            </th>
            <td data-label="狀態">
              <LoanStatusLabel loan={loan} />
            </td>
            <td data-label="借用部門">{loan.borrowerDepartment}</td>
            <td data-label="用途">
              <span>
                {LOAN_PURPOSE_LABELS[loan.purpose]}
                <span className="soft">{loan.reason}</span>
              </span>
            </td>
            <td data-label="預定時間">
              <span>
                {formatDateTime(loan.plannedStart)}
                <span className="soft">至 {formatDateTime(loan.plannedEnd)}</span>
              </span>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}
