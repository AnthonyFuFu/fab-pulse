import { PhoneLink } from './PhoneLink'
import { useStations } from './queries'

/** 設備目前的值班人員；用在已經有其他資料的表格，還沒查到時不顯示。 */
export function OnDuty({ equipmentId }: { equipmentId: string }) {
  const stations = useStations()
  const station = stations.data?.stations.find(({ equipmentIds }) => equipmentIds.includes(equipmentId))

  return station?.contacts
    .filter((contact) => contact.onDuty)
    .map((contact) => (
      <span key={contact.employeeId} className="soft nowrap">
        值班 {contact.name}
        <br />
        <PhoneLink contact={contact} />
      </span>
    ))
}
