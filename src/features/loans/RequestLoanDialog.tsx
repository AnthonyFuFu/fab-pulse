import { useState } from 'react'
import { ActionDialog } from '../../components/ActionDialog'
import { toDateTimeInput } from '../../utils/format'
import { ImpactNote } from './ImpactNote'
import { useRequestLoan } from './queries'
import { LOAN_PURPOSE_LABELS, LOAN_PURPOSES, type Department, type Loan } from './types'

const DEFAULT_HOURS = 4

interface RequestLoanDialogProps {
  departments: Department[]
  onClose: () => void
  onDone: (loan: Loan) => void
}

export function RequestLoanDialog({ departments, onClose, onDone }: RequestLoanDialogProps) {
  const [equipmentId, setEquipmentId] = useState('')
  const [openedAt] = useState(() => Date.now())
  const { mutate, isPending, error } = useRequestLoan()
  // 自己管理的設備不需要申請
  const borrowers = departments.filter((department) => !department.equipmentIds.includes(equipmentId))

  return (
    <ActionDialog
      title="申請借用"
      subject="核准後才能使用；用完要通過驗證，才會歸還給生產。"
      error={error}
      isPending={isPending}
      onClose={onClose}
      onSubmit={(form, requestedBy, remember) => {
        const purpose = LOAN_PURPOSES.find((value) => value === form.get('purpose'))
        if (!purpose) return
        mutate(
          {
            equipmentId,
            departmentCode: String(form.get('department')),
            purpose,
            reason: String(form.get('reason')).trim(),
            plannedStart: new Date(String(form.get('start'))).toISOString(),
            plannedEnd: new Date(String(form.get('end'))).toISOString(),
            requestedBy,
          },
          {
            onSuccess: (loan) => {
              remember()
              onDone(loan)
            },
          },
        )
      }}
    >
      <label className="field">
        <span>設備</span>
        <select required value={equipmentId} onChange={(event) => setEquipmentId(event.target.value)}>
          <option value="" disabled>
            請選擇
          </option>
          {departments
            .filter((department) => department.equipmentIds.length > 0)
            .map((department) => (
              <optgroup key={department.code} label={department.name}>
                {department.equipmentIds.map((id) => (
                  <option key={id}>{id}</option>
                ))}
              </optgroup>
            ))}
        </select>
      </label>
      <ImpactNote equipmentId={equipmentId} />
      <label className="field">
        <span>借用部門</span>
        <select name="department" required defaultValue="">
          <option value="" disabled>
            請選擇
          </option>
          {borrowers.map(({ code, name }) => (
            <option key={code} value={code}>
              {name}
            </option>
          ))}
        </select>
      </label>
      <label className="field">
        <span>用途</span>
        <select name="purpose" required defaultValue="">
          <option value="" disabled>
            請選擇
          </option>
          {LOAN_PURPOSES.map((value) => (
            <option key={value} value={value}>
              {LOAN_PURPOSE_LABELS[value]}
            </option>
          ))}
        </select>
      </label>
      <label className="field">
        <span>要做的事</span>
        <textarea name="reason" required rows={2} maxLength={500} />
      </label>
      <label className="field">
        <span>開始時間</span>
        <input name="start" type="datetime-local" required defaultValue={toDateTimeInput(openedAt)} />
      </label>
      <label className="field">
        <span>歸還時間</span>
        <input
          name="end"
          type="datetime-local"
          required
          defaultValue={toDateTimeInput(openedAt + DEFAULT_HOURS * 3_600_000)}
        />
      </label>
    </ActionDialog>
  )
}
