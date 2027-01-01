import { Route, Routes } from 'react-router'
import { AppLayout } from '../components/AppLayout'
import { AlarmCenterPage } from '../pages/AlarmCenterPage'
import { DashboardPage } from '../pages/DashboardPage'
import { EquipmentDetailPage } from '../pages/EquipmentDetailPage'
import { EquipmentListPage } from '../pages/EquipmentListPage'
import { LoanDetailPage } from '../pages/LoanDetailPage'
import { LoanListPage } from '../pages/LoanListPage'
import { LotDetailPage } from '../pages/LotDetailPage'
import { LotListPage } from '../pages/LotListPage'
import { MaterialListPage } from '../pages/MaterialListPage'
import { MonitoringPage } from '../pages/MonitoringPage'
import { NotFoundPage } from '../pages/NotFoundPage'
import { SimulationPage } from '../pages/SimulationPage'
import { StationListPage } from '../pages/StationListPage'
import { SystemStatusPage } from '../pages/SystemStatusPage'
import { WipPage } from '../pages/WipPage'

export function App() {
  return (
    <Routes>
      <Route element={<AppLayout />}>
        <Route index element={<DashboardPage />} />
        <Route path="monitoring" element={<MonitoringPage />} />
        <Route path="equipment" element={<EquipmentListPage />} />
        <Route path="equipment/:equipmentId" element={<EquipmentDetailPage />} />
        <Route path="stations" element={<StationListPage />} />
        <Route path="lots" element={<LotListPage />} />
        <Route path="lots/:lotId" element={<LotDetailPage />} />
        <Route path="materials" element={<MaterialListPage />} />
        <Route path="wip" element={<WipPage />} />
        <Route path="loans" element={<LoanListPage />} />
        <Route path="loans/:loanId" element={<LoanDetailPage />} />
        <Route path="alarms" element={<AlarmCenterPage />} />
        <Route path="simulation" element={<SimulationPage />} />
        <Route path="system" element={<SystemStatusPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  )
}
