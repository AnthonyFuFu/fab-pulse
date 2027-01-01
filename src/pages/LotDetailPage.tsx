import { useState, type ReactNode } from 'react'
import { Link, useParams } from 'react-router'
import { ApiError } from '../api/client'
import { DataView } from '../components/DataView'
import { PageHeading } from '../components/PageHeading'
import { DisposeDialog } from '../features/lots/DisposeDialog'
import { LotProgress } from '../features/lots/LotProgress'
import { LotStatusLabel } from '../features/lots/LotStatusLabel'
import { useLot, useLotSteps, useReworks } from '../features/lots/queries'
import { describeScale } from '../features/lots/stepTimer'
import { DISPOSITION_LABELS, HOLD_REASON_LABELS, type Lot, type LotStep, type Rework } from '../features/lots/types'
import { StationContacts } from '../features/stations/StationContacts'
import { formatDateTime, formatDuration } from '../utils/format'

export function LotDetailPage() {
  const { lotId = '' } = useParams()
  return <LotDetail key={lotId} lotId={lotId} />
}

function LotDetail({ lotId }: { lotId: string }) {
  const [disposing, setDisposing] = useState(false)
  const [notice, setNotice] = useState('')
  const lot = useLot(lotId)
  const steps = useLotSteps(lotId)
  const reworked = (lot.data?.reworkCount ?? 0) > 0
  const reworks = useReworks(lotId, reworked)
  const missing = lot.error instanceof ApiError && lot.error.status === 404

  return (
    <>
      <Link className="back-link" to="/lots">
        回批次列表
      </Link>
      <PageHeading title={lotId}>{lot.data && <LotStatusLabel status={lot.data.status} />}</PageHeading>
      <p className={notice ? 'notice' : undefined} role="status">
        {notice}
      </p>

      {missing ? (
        <div className="panel data-state">找不到這個批次，請回批次列表重新選擇。</div>
      ) : (
        <>
          <section className="panel" aria-label="批次資訊">
            <DataView query={lot}>{(data) => <LotInfo lot={data} />}</DataView>
          </section>
          {lot.data?.holdReason && <HoldPanel lot={lot.data} onDispose={() => setDisposing(true)} />}
          {lot.data?.status === 'HOLD' && <CurrentStationContacts stepNo={lot.data.currentStepNo} />}
          {reworked && (
            <section className="panel" aria-labelledby="rework-title">
              <div className="panel__heading">
                <h2 id="rework-title">重工紀錄</h2>
              </div>
              <DataView query={reworks}>{(data) => <ReworkTable reworks={data} />}</DataView>
            </section>
          )}
          <section className="panel" aria-labelledby="step-title">
            <div className="panel__heading">
              <h2 id="step-title">製程紀錄</h2>
              <span>{['簡化的示範流程', describeScale(steps.data ?? [])].filter(Boolean).join('，')}</span>
            </div>
            <DataView query={steps}>{(data) => <StepTable steps={data} />}</DataView>
          </section>
        </>
      )}

      {disposing && lot.data && (
        <DisposeDialog
          lot={lot.data}
          onClose={() => setDisposing(false)}
          onDone={(message) => {
            setDisposing(false)
            setNotice(message)
          }}
        />
      )}
    </>
  )
}

function CurrentStationContacts({ stepNo }: { stepNo: number }) {
  return <StationContacts isResponsible={({ steps }) => steps.some((step) => step.stepNo === stepNo)} />
}

function LotInfo({ lot }: { lot: Lot }) {
  return (
    <>
      <LotProgress lot={lot} />
      <dl className="figures figures--lot">
        <Info name="目前步驟">
          第 {lot.currentStepNo} 步，共 {lot.totalSteps} 步
        </Info>
        <Info name="晶圓">{lot.waferCount} 片</Info>
        <Info name="投片時間">{formatDateTime(lot.startedAt)}</Info>
        {lot.completedAt ? (
          <Info name="完成時間">{formatDateTime(lot.completedAt)}</Info>
        ) : (
          <Info name="最晚開始下一步">{lot.queueDeadline ? formatDateTime(lot.queueDeadline) : '沒有限制'}</Info>
        )}
        {lot.releasedBy && <Info name="投片人員">{lot.releasedBy}</Info>}
      </dl>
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

function HoldPanel({ lot, onDispose }: { lot: Lot; onDispose: () => void }) {
  return (
    <section className="panel" aria-labelledby="hold-title">
      <div className="panel__heading">
        <h2 id="hold-title">扣留原因：{lot.holdReason && HOLD_REASON_LABELS[lot.holdReason]}</h2>
        {lot.heldAt && <span>{formatDateTime(lot.heldAt)}</span>}
      </div>
      <p>{lot.holdMessage}</p>
      {lot.disposition ? (
        <p className="soft">
          {lot.disposedBy} 於 {lot.disposedAt && formatDateTime(lot.disposedAt)} 判定為
          {DISPOSITION_LABELS[lot.disposition]}。{lot.dispositionNote}
        </p>
      ) : (
        <button type="button" className="panel__action" onClick={onDispose}>
          判定批次
        </button>
      )}
    </section>
  )
}

function ReworkTable({ reworks }: { reworks: Rework[] }) {
  return (
    <table className="data-table">
      <thead>
        <tr>
          <th scope="col">重做的步驟</th>
          <th scope="col">原因</th>
          <th scope="col">說明</th>
          <th scope="col">處理人員</th>
          <th scope="col">時間</th>
        </tr>
      </thead>
      <tbody>
        {reworks.map((rework) => (
          <tr key={rework.reworkedAt}>
            <th scope="row">
              {rework.stepNo}. {rework.stepName}
            </th>
            <td data-label="原因">{HOLD_REASON_LABELS[rework.holdReason]}</td>
            <td data-label="說明">{rework.note}</td>
            <td data-label="處理人員">{rework.operator}</td>
            <td data-label="時間" className="nowrap">
              {formatDateTime(rework.reworkedAt)}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}

function StepTable({ steps }: { steps: LotStep[] }) {
  return (
    <table className="data-table data-table--steps">
      <thead>
        <tr>
          <th scope="col">步驟</th>
          <th scope="col">設備</th>
          <th scope="col">配方</th>
          <th scope="col">開始前等待</th>
          <th scope="col">加工時間</th>
          <th scope="col">開始與完成</th>
        </tr>
      </thead>
      <tbody>
        {steps.map((step) => (
          <tr key={`${step.stepNo}-${step.startedAt}`} className={step.startedAt ? undefined : 'data-table__pending'}>
            <th scope="row">
              {step.stepNo}. {step.name}
            </th>
            <td data-label="設備">
              {step.equipmentId ? <Link to={`/equipment/${encodeURIComponent(step.equipmentId)}`}>{step.equipmentId}</Link> : '還沒開始'}
            </td>
            <td data-label="配方">
              <span>
                {step.usedRecipe && step.usedRecipe !== step.recipe ? (
                  <strong className="form-error">
                    {step.usedRecipe}，應為 {step.recipe}
                  </strong>
                ) : (
                  step.recipe
                )}
                {step.materialLotId && (
                  <Link className="soft" to={`/materials?keyword=${encodeURIComponent(step.materialLotId)}`}>
                    光阻 {step.materialLotId}
                  </Link>
                )}
              </span>
            </td>
            <td data-label="開始前等待">
              <Waited step={step} />
            </td>
            <td data-label="加工時間">
              <span>
                <Processed step={step} />
                <span className="soft">標準 {formatDuration(step.standardMinutes * 60)}</span>
              </span>
            </td>
            <td data-label="開始與完成" className="nowrap">
              {step.startedAt && (
                <span>
                  {formatDateTime(step.startedAt)}
                  {step.endedAt && <span className="soft">{formatDateTime(step.endedAt)}</span>}
                </span>
              )}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}

/** 舊紀錄沒有應該出站的時間，只顯示花了多久。 */
function Processed({ step: { startedAt, endedAt, dueAt } }: { step: LotStep }) {
  if (!startedAt) return null
  if (!endedAt) return '還沒出站'
  const late = dueAt === null ? 0 : (Date.parse(endedAt) - Date.parse(dueAt)) / 1_000
  return (
    <span className={late >= 1 ? 'form-error' : undefined}>
      {formatDuration((Date.parse(endedAt) - Date.parse(startedAt)) / 1_000)}
      {late >= 1 && `（超時 ${formatDuration(late)}）`}
    </span>
  )
}

function Waited({ step: { waitedSeconds, maxQueueMinutes } }: { step: LotStep }) {
  const limit = maxQueueMinutes === null ? '' : `上限 ${maxQueueMinutes} 分`
  if (waitedSeconds === null) return limit
  const exceeded = maxQueueMinutes !== null && waitedSeconds > maxQueueMinutes * 60
  return (
    <span className={exceeded ? 'form-error' : undefined}>
      {formatDuration(waitedSeconds)}
      {limit && `（${limit}）`}
    </span>
  )
}
