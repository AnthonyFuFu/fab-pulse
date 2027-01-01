import { Link } from 'react-router'
import { DataView } from '../components/DataView'
import { PageHeading } from '../components/PageHeading'
import { SelectField } from '../components/SelectField'
import { ContactList } from '../features/stations/ContactList'
import { TEAM_LABELS, toCallFirst, useStations, type Station } from '../features/stations/queries'
import { useFilterParams } from '../hooks/useFilterParams'
import { formatTime } from '../utils/format'

export function StationListPage() {
  const { text, update } = useFilterParams()
  const stations = useStations()
  const selected = text('station')

  return (
    <>
      <PageHeading title="站點負責人" />
      <p className="summary">
        每一站由誰負責、現在誰值班。
        {stations.data && `目前是${TEAM_LABELS[stations.data.shift.team]}，到 ${formatTime(stations.data.shift.endsAt)}。`}
      </p>
      <div className="filters">
        <SelectField
          label="站點"
          value={selected}
          options={[['', '全部'], ...(stations.data?.stations ?? []).map(({ code, name }) => [code, name] as const)]}
          onChange={(value) => update({ station: value })}
        />
      </div>

      <DataView
        query={stations}
        isEmpty={(data) => !data.stations.some(({ code }) => !selected || code === selected)}
        empty="找不到這個站點，請重新選擇。"
      >
        {(data) => (
          <div className="station-grid">
            {data.stations
              .filter(({ code }) => !selected || code === selected)
              .map((station) => (
                <StationPanel key={station.code} station={station} />
              ))}
          </div>
        )}
      </DataView>
    </>
  )
}

function StationPanel({ station }: { station: Station }) {
  const first = toCallFirst(station)
  const others = station.contacts.filter((contact) => !first.includes(contact))
  const titleId = `station-${station.code}`

  return (
    <section className="panel" aria-labelledby={titleId}>
      <div className="panel__heading">
        <h2 id={titleId}>{station.name}</h2>
        <span>{station.department}</span>
      </div>
      <p className="soft">負責步驟：{station.steps.map(({ stepNo, name }) => `${stepNo}. ${name}`).join('、') || '沒有'}</p>
      <p className="station-equipment">
        {station.equipmentIds.map((id) => (
          <Link key={id} to={`/equipment/${encodeURIComponent(id)}`}>
            {id}
          </Link>
        ))}
      </p>
      {station.contacts.length === 0 ? (
        <p className="empty-note">還沒有設定負責的員工。</p>
      ) : (
        <ContactList contacts={[...first, ...others]} />
      )}
    </section>
  )
}
