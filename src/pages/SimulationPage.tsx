import { useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { DataView } from '../components/DataView'
import { PageHeading } from '../components/PageHeading'
import { Pagination } from '../components/Pagination'
import { LotProgress } from '../features/lots/LotProgress'
import { LotStatusLabel } from '../features/lots/LotStatusLabel'
import { useLots } from '../features/lots/queries'
import { ReleaseLotDialog } from '../features/simulation/ReleaseLotDialog'
import { ScenarioPanel } from '../features/simulation/ScenarioPanel'
import { useFilterParams } from '../hooks/useFilterParams'

export function SimulationPage() {
  const { page, update } = useFilterParams()
  const [releasing, setReleasing] = useState(false)
  const navigate = useNavigate()
  const lots = useLots({ released: 'true', page })

  return (
    <>
      <PageHeading title="模擬" />
      <p className="summary">投入自己的批次，看它走完 16 個步驟，每一站都會倒數；也可以製造設備狀況，看系統怎麼反應。</p>

      <section className="panel" aria-labelledby="release-title">
        <div className="panel__heading">
          <h2 id="release-title">我的批次</h2>
          <button type="button" onClick={() => setReleasing(true)}>
            投片
          </button>
        </div>
        <DataView
          query={lots}
          isEmpty={(data) => data.totalItems === 0}
          empty="還沒有投過批次。按「投片」開始，大約 30 到 50 分鐘完成。"
        >
          {(data) => (
            <>
              <ul className="release-list">
                {data.items.map((lot) => (
                  <li key={lot.lotId}>
                    <div className="release-list__name">
                      <Link to={`/lots/${encodeURIComponent(lot.lotId)}`}>{lot.lotId}</Link>
                      <LotStatusLabel status={lot.status} />
                    </div>
                    <LotProgress lot={lot} />
                  </li>
                ))}
              </ul>
              <Pagination label="批次分頁" data={data} onChange={(next) => update({ page: String(next) })} />
            </>
          )}
        </DataView>
      </section>

      <section className="panel" aria-labelledby="scenario-title">
        <div className="panel__heading">
          <h2 id="scenario-title">製造狀況</h2>
          <span>結果會出現在警報、批次與監控頁</span>
        </div>
        <ScenarioPanel />
      </section>

      {releasing && (
        <ReleaseLotDialog
          onClose={() => setReleasing(false)}
          onDone={(lot) => void navigate(`/lots/${encodeURIComponent(lot.lotId)}`)}
        />
      )}
    </>
  )
}
