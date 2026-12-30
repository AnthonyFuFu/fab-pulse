import type { Page } from '../types/page'

interface PaginationProps {
  label: string
  data: Page<unknown>
  onChange: (page: number) => void
}

/** onChange 的頁碼從 1 開始。 */
export function Pagination({ label, data, onChange }: PaginationProps) {
  const current = data.page + 1
  return (
    <nav className="pagination" aria-label={label}>
      <span>
        共 {data.totalItems.toLocaleString('zh-TW')} 筆
        {data.totalPages > 1 && `，第 ${current} / ${data.totalPages} 頁`}
      </span>
      {(data.totalPages > 1 || current > 1) && (
        <span className="pagination__buttons">
          <button type="button" className="button--plain" disabled={current <= 1} onClick={() => onChange(Math.max(1, Math.min(current - 1, data.totalPages)))}>
            上一頁
          </button>
          <button type="button" className="button--plain" disabled={current >= data.totalPages} onClick={() => onChange(current + 1)}>
            下一頁
          </button>
        </span>
      )}
    </nav>
  )
}
