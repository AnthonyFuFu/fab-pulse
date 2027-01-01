import { PhoneLink } from './PhoneLink'
import { TEAM_LABELS, type Contact } from './queries'

export function ContactList({ contacts }: { contacts: Contact[] }) {
  return (
    <ul className="contact-list">
      {contacts.map((contact) => (
        <li key={contact.employeeId}>
          <span className="contact-list__name">
            <strong>{contact.name}</strong>
            {contact.onDuty && <span className="lot-status lot-status--completed">值班中</span>}
            {contact.lead && <span className="lot-status">負責人</span>}
          </span>
          <span className="soft">
            {contact.title}
            {contact.team && `，${TEAM_LABELS[contact.team]}`}
          </span>
          <PhoneLink contact={contact} />
          <a href={`mailto:${contact.email}`}>{contact.email}</a>
        </li>
      ))}
    </ul>
  )
}
