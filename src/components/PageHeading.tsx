import { useEffect, type ReactNode } from 'react'

/** 頁面標題，同時更新瀏覽器分頁的名稱。 */
export function PageHeading({ title, children }: { title: string; children?: ReactNode }) {
  useEffect(() => {
    document.title = `${title} | FabPulse`
  }, [title])

  return (
    <div className="page-heading">
      <h1>{title}</h1>
      {children}
    </div>
  )
}
