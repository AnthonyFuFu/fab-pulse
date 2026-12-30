import { Link } from 'react-router'
import { PageHeading } from '../components/PageHeading'

export function NotFoundPage() {
  return (
    <>
      <PageHeading title="找不到這個頁面" />
      <p className="summary">
        網址可能打錯了。<Link to="/">回到總覽</Link>
      </p>
    </>
  )
}
