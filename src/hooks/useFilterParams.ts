import { useCallback } from 'react'
import { useSearchParams } from 'react-router'

/** 篩選條件放在網址，重新整理、上一頁與分享連結都能保留。 */
export function useFilterParams() {
  const [params, setParams] = useSearchParams()

  const update = useCallback(
    (changes: Record<string, string>) => {
      setParams((current) => {
        const next = new URLSearchParams(current)
        // 換了條件就從第一頁開始
        next.delete('page')
        for (const [name, value] of Object.entries(changes)) {
          if (value) next.set(name, value)
          else next.delete(name)
        }
        return next
      })
    },
    [setParams],
  )

  const clear = useCallback(() => setParams({}), [setParams])

  const text = (name: string) => params.get(name) ?? ''

  /** 網址可以任意修改，不在選項裡的值當作沒有填。 */
  const option = <T extends string>(name: string, options: readonly T[]) =>
    options.find((candidate) => candidate === params.get(name))

  const pageNumber = Number(params.get('page') ?? 1)
  const page = Number.isInteger(pageNumber) && pageNumber > 0 ? pageNumber : 1

  return { text, option, page, update, clear }
}
