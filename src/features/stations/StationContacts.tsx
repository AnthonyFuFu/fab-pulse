import { Link } from 'react-router'
import { DataView } from '../../components/DataView'
import { ContactList } from './ContactList'
import { toCallFirst, useStations, type Station } from './queries'

/** 出狀況時要找的人：值班人員與站點負責人。 */
export function StationContacts({ isResponsible }: { isResponsible: (station: Station) => boolean }) {
  const stations = useStations()

  return (
    <section className="panel" aria-labelledby="contact-title">
      <div className="panel__heading">
        <h2 id="contact-title">有狀況找誰</h2>
        <span>先找值班人員，找不到再找負責人</span>
      </div>
      <DataView query={stations} isEmpty={(data) => !data.stations.some(isResponsible)} empty="這一站還沒有設定負責的員工。">
        {(data) =>
          data.stations.filter(isResponsible).map((station) => (
            <div key={station.code}>
              <ContactList contacts={toCallFirst(station)} />
              <Link className="panel__more" to={`/stations?station=${encodeURIComponent(station.code)}`}>
                {station.name}站的全部人員
              </Link>
            </div>
          ))
        }
      </DataView>
    </section>
  )
}
