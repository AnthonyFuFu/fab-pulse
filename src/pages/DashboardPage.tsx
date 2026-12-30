import { Link } from 'react-router'
import { DataView } from '../components/DataView'
import { PageHeading } from '../components/PageHeading'
import { UNRESOLVED, useAlarms } from '../features/alarms/queries'
import { SeverityLabel } from '../features/alarms/SeverityLabel'
import { ALARM_STATUS_LABELS, ALARM_TYPE_LABELS } from '../features/alarms/types'
import { LineBoard } from '../features/dashboard/LineBoard'
import { REJECTION_LABELS, useDashboard } from '../features/dashboard/queries'
import { StatusOverview } from '../features/dashboard/StatusOverview'
import { useAllEquipment } from '../features/equipment/queries'
import { STATUS_LABELS } from '../features/equipment/types'
import { formatAgo, formatDateTime } from '../utils/format'

export function DashboardPage() {
  const dashboard = useDashboard()
  const equipment = useAllEquipment()
  const alarms = useAlarms({ status: UNRESOLVED, size: 5 })

  return (
    <>
      <PageHeading title="總覽" />

      <section className="panel" aria-labelledby="status-title">
        <div className="panel__heading">
          <h2 id="status-title">設備狀態</h2>
          {dashboard.data && <span>共 {dashboard.data.equipmentTotal} 台</span>}
        </div>
        <DataView query={dashboard} isEmpty={(data) => data.equipmentTotal === 0} empty="還沒有登記任何設備。">
          {(data) => <StatusOverview dashboard={data} />}
        </DataView>
      </section>

      <div className="columns">
        <div className="columns__side">
          <section className="panel" aria-labelledby="line-title">
            <div className="panel__heading">
              <h2 id="line-title">產線現況</h2>
            </div>
            <DataView query={equipment} isEmpty={(data) => data.items.length === 0} empty="還沒有登記任何設備。">
              {(data) => <LineBoard equipment={data.items} />}
            </DataView>
          </section>

          <section className="panel columns__later" aria-labelledby="change-title">
            <div className="panel__heading">
              <h2 id="change-title">最近的狀態變化</h2>
            </div>
            <DataView query={dashboard} isEmpty={(data) => data.recentStatusChanges.length === 0} empty="還沒有狀態變化的紀錄。">
              {(data) => (
                <ul className="change-list">
                  {data.recentStatusChanges.map((change) => (
                    <li key={`${change.equipmentId}-${change.startedAt}-${change.newStatus}`}>
                      <Link to={`/equipment/${encodeURIComponent(change.equipmentId)}`}>{change.equipmentId}</Link>
                      <span>
                        由{STATUS_LABELS[change.previousStatus]}轉為{STATUS_LABELS[change.newStatus]}
                      </span>
                      <time dateTime={change.startedAt}>{formatDateTime(change.startedAt)}</time>
                    </li>
                  ))}
                </ul>
              )}
            </DataView>
          </section>
        </div>

        <div className="columns__side">
          <section className="panel" aria-labelledby="alarm-title">
            <div className="panel__heading">
              <h2 id="alarm-title">未解除的警報</h2>
              {dashboard.data && (
                <span>
                  待確認 {dashboard.data.openAlarmCount}，處理中 {dashboard.data.acknowledgedAlarmCount}
                </span>
              )}
            </div>
            <DataView query={alarms} isEmpty={(data) => data.items.length === 0} empty="目前沒有未解除的警報。">
              {(data) => (
                <ul className="record-list">
                  {data.items.map((alarm) => (
                    <li key={alarm.id}>
                      <SeverityLabel severity={alarm.severity} />
                      <div>
                        <p>
                          <Link to={`/alarms?equipmentId=${encodeURIComponent(alarm.equipmentId)}`}>
                            {alarm.equipmentId} {ALARM_TYPE_LABELS[alarm.alarmType]}
                          </Link>
                        </p>
                        <p className="soft">{alarm.message}</p>
                        <p className="soft">
                          {ALARM_STATUS_LABELS[alarm.status]}，{formatAgo(alarm.openedAt, alarms.dataUpdatedAt)}
                        </p>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </DataView>
            <Link className="panel__more" to="/alarms">
              前往警報中心
            </Link>
          </section>

          <section className="panel" aria-labelledby="lot-title">
            <div className="panel__heading">
              <h2 id="lot-title">批次</h2>
            </div>
            <DataView query={dashboard}>
              {({ lotsInProcess, lotsOnHold }) => (
                <dl className="figures figures--two">
                  <Figure name="生產中" value={lotsInProcess} />
                  <Figure name="扣留中，等待判定" value={lotsOnHold} />
                </dl>
              )}
            </DataView>
            <Link className="panel__more" to="/lots">
              前往批次列表
            </Link>
          </section>

          <section className="panel columns__later" aria-labelledby="message-title">
            <div className="panel__heading">
              <h2 id="message-title">設備訊息</h2>
              <span>最近 1 小時</span>
            </div>
            <DataView query={dashboard}>
              {({ messageQuality }) => (
                <>
                  <dl className="figures figures--three">
                    <Figure name="已保存" value={messageQuality.storedCount} />
                    <Figure name="延遲送達" value={messageQuality.delayedCount} />
                    <Figure name="拒收" value={messageQuality.rejectedCount} />
                  </dl>
                  {messageQuality.recentRejections.length > 0 && (
                    <>
                      <h3 className="minor-title">最近拒收的訊息</h3>
                      <ul className="rejection-list">
                        {messageQuality.recentRejections.map((rejection, index) => (
                          <li key={`${rejection.receivedAt}-${index}`}>
                            <span>{REJECTION_LABELS[rejection.reason]}</span>
                            <time dateTime={rejection.receivedAt}>{formatDateTime(rejection.receivedAt)}</time>
                            <span className="soft">{rejection.topic}</span>
                          </li>
                        ))}
                      </ul>
                    </>
                  )}
                </>
              )}
            </DataView>
          </section>
        </div>
      </div>
    </>
  )
}

function Figure({ name, value }: { name: string; value: number }) {
  return (
    <div>
      <dt>{name}</dt>
      <dd>{value.toLocaleString('zh-TW')}</dd>
    </div>
  )
}
