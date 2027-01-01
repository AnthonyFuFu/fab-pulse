import type { Contact } from './queries'

/** 手機或有裝網路電話的電腦，點了就能撥號。 */
export function PhoneLink({ contact }: { contact: Contact }) {
  return (
    <a href={`tel:${contact.extension}`} aria-label={`打給${contact.name}，分機 ${contact.extension}`}>
      分機 {contact.extension}
    </a>
  )
}
