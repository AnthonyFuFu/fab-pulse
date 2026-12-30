import { useState, type FormEvent } from 'react'
import { Link } from 'react-router'
import { DataView } from '../components/DataView'
import { PageHeading } from '../components/PageHeading'
import { Pagination } from '../components/Pagination'
import { SelectField } from '../components/SelectField'
import { BlockMaterialDialog } from '../features/materials/BlockMaterialDialog'
import { useMaterials } from '../features/materials/queries'
import type { Material } from '../features/materials/types'
import { useFilterParams } from '../hooks/useFilterParams'
import { formatDateTime } from '../utils/format'

export function MaterialListPage() {
  const { text, option, page, update, clear } = useFilterParams()
  const [blocking, setBlocking] = useState<Material>()
  const [notice, setNotice] = useState('')
  const blocked = option('blocked', ['true', 'false'])
  const keyword = text('keyword')
  const materials = useMaterials({ blocked, keyword, page })
  const filtered = Boolean(blocked || keyword)

  function search(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    update({ keyword: String(new FormData(event.currentTarget).get('keyword')).trim() })
  }

  return (
    <>
      <PageHeading title="原料" />
      <p className="summary">記錄每次曝光用了哪一批光阻。發現某一批不合格時，可以找出用過它的批次並停用。</p>
      <p className={notice ? 'notice' : undefined} role="status">
        {notice}
      </p>
      <div className="filters">
        {/* 網址的關鍵字改變時重新帶入輸入框 */}
        <form key={keyword} className="search" role="search" onSubmit={search}>
          <label className="field">
            <span>搜尋原料批號</span>
            <input name="keyword" type="search" maxLength={50} defaultValue={keyword} />
          </label>
          <button type="submit">搜尋</button>
        </form>
        <SelectField
          label="狀態"
          value={blocked ?? ''}
          options={[
            ['', '全部'],
            ['false', '可以使用'],
            ['true', '已停用'],
          ]}
          onChange={(value) => update({ blocked: value })}
        />
        {filtered && (
          <button type="button" className="button--plain" onClick={clear}>
            清除條件
          </button>
        )}
      </div>

      <section className="panel" aria-label="原料批號">
        <DataView
          query={materials}
          isEmpty={(data) => data.totalItems === 0}
          empty={filtered ? '沒有符合條件的原料。' : '還沒有使用原料的紀錄。'}
        >
          {(data) => (
            <>
              <MaterialTable materials={data.items} onBlock={setBlocking} />
              <Pagination label="原料分頁" data={data} onChange={(next) => update({ page: String(next) })} />
            </>
          )}
        </DataView>
      </section>

      {blocking && (
        <BlockMaterialDialog
          material={blocking}
          onClose={() => setBlocking(undefined)}
          onDone={({ materialLotId }) => {
            setBlocking(undefined)
            setNotice(`${materialLotId}：已停用。`)
          }}
        />
      )}
    </>
  )
}

function MaterialTable({ materials, onBlock }: { materials: Material[]; onBlock: (material: Material) => void }) {
  return (
    <table className="data-table">
      <thead>
        <tr>
          <th scope="col">原料批號</th>
          <th scope="col">狀態</th>
          <th scope="col">用過的批次</th>
          <th scope="col">第一次使用</th>
          <th scope="col">處理</th>
        </tr>
      </thead>
      <tbody>
        {materials.map((material) => (
          <tr key={material.materialLotId}>
            <th scope="row">
              {material.materialLotId}
              <span className="soft">光阻</span>
            </th>
            <td data-label="狀態">
              {material.blockedAt ? (
                <span>
                  <span className="lot-status lot-status--hold">已停用</span>
                  <span className="soft">{material.blockReason}</span>
                </span>
              ) : (
                <span className="lot-status">可以使用</span>
              )}
            </td>
            <td data-label="用過的批次">
              <span>
                <Link to={`/lots?status=all&materialLotId=${encodeURIComponent(material.materialLotId)}`}>
                  {material.lotCount} 個批次
                </Link>
                <span className="soft">其中 {material.unfinishedLotCount} 個還沒結束</span>
              </span>
            </td>
            <td data-label="第一次使用" className="nowrap">
              {formatDateTime(material.firstUsedAt)}
            </td>
            <td data-label="處理">
              {material.blockedAt ? (
                <span>
                  {material.blockedBy}
                  <span className="soft">{formatDateTime(material.blockedAt)}</span>
                </span>
              ) : (
                <button
                  type="button"
                  className="button--plain"
                  aria-label={`停用 ${material.materialLotId}`}
                  onClick={() => onBlock(material)}
                >
                  停用
                </button>
              )}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}
