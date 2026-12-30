import { Route, Routes } from 'react-router'
import { AppLayout } from '../components/AppLayout'
import { AlarmCenterPage } from '../pages/AlarmCenterPage'
import { DashboardPage } from '../pages/DashboardPage'
import { EquipmentDetailPage } from '../pages/EquipmentDetailPage'
import { EquipmentListPage } from '../pages/EquipmentListPage'
import { LotDetailPage } from '../pages/LotDetailPage'
import { LotListPage } from '../pages/LotListPage'
import { NotFoundPage } from '../pages/NotFoundPage'
import { SystemStatusPage } from '../pages/SystemStatusPage'

export function App() {
  return (
    <Routes>
      <Route element={<AppLayout />}>
        <Route index element={<DashboardPage />} />
        <Route path="equipment" element={<EquipmentListPage />} />
        <Route path="equipment/:equipmentId" element={<EquipmentDetailPage />} />
        <Route path="lots" element={<LotListPage />} />
        <Route path="lots/:lotId" element={<LotDetailPage />} />
        <Route path="alarms" element={<AlarmCenterPage />} />
        <Route path="system" element={<SystemStatusPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  )
}
