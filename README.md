# FabPulse 前端

FabPulse 是模擬智慧工廠的設備監控與事件處理平台，這裡是 React 前端。設備資料全部由模擬器產生，沒有連接真實設備。完整規格見 [FABPULSE_PROJECT_SPEC.md](FABPULSE_PROJECT_SPEC.md)。

| 專案 | 內容 |
|---|---|
| [fab-pulse](https://github.com/AnthonyFuFu/fab-pulse)（這裡） | React 前端 |
| [FabPulse](https://github.com/AnthonyFuFu/FabPulse) | Spring Boot 後端 |
| [FabPulseSimulator](https://github.com/AnthonyFuFu/FabPulseSimulator) | 設備模擬器 |
| [ApplicationDelivery](https://github.com/AnthonyFuFu/ApplicationDelivery) | 本機 Docker Compose，以及之後的 Kubernetes 部署設定 |

## 目前進度

| 頁面 | 網址 | 內容 |
|---|---|---|
| 總覽 | `/` | 各狀態的設備數、產線現況、未解除的警報、批次數、最近的狀態變化、最近 1 小時的訊息狀況 |
| 監控 | `/monitoring` | 最近 1、6 或 24 小時全部設備的狀態時間軸，以及各時段完成的步驟與批次、扣留與警報 |
| 設備列表 | `/equipment` | 搜尋、依產線與狀態篩選、排序、分頁 |
| 站點負責人 | `/stations` | 每一站的負責人、輪班作業員、分機與郵件，標示現在值班的人 |
| 設備詳細 | `/equipment/{設備代碼}` | 運行、閒置、停機時間，依 SEMI E10 分類的時間用途，狀態時間軸，溫度與壓力，狀態紀錄與事件 |
| 批次列表 | `/lots` | 依狀態、經過的設備、用過的原料與日期篩選；扣留中與等待期限最近的在前 |
| 批次詳細 | `/lots/{批次編號}` | 扣留原因與判定、重工紀錄，這一站的倒數，每一步的設備、配方、光阻、標準時間與等待時間 |
| 原料 | `/materials` | 光阻批號、用過的批次，停用不合格的一批 |
| WIP | `/wip` | 投片建議、在製量與生產週期、各站等待與加工的批次 |
| 借機列表 | `/loans` | 各部門借用設備的申請與使用時間，依狀態、設備與部門篩選，送出申請 |
| 借機詳細 | `/loans/{編號}` | 核准、開始使用、驗證與歸還，以及操作紀錄 |
| 警報中心 | `/alarms` | 依設備、狀態、嚴重程度、類型與日期篩選，確認與解除警報 |
| 模擬 | `/simulation` | 投入自己的批次並看進度，按按鈕製造停機、失聯、溫度漂移、加工超時等狀況 |
| 系統狀態 | `/system` | 後端、資料庫與 MQTT 是否正常 |

- 設備狀態、警報、批次與借用改變時，由後端即時推送（SSE），畫面立刻更新；最後回報時間、事件與統計圖表每 15 秒更新一次。
- 每一站的倒數由瀏覽器依後端給的時間每秒計算，不需要每秒查詢。人員投的批次快完成或超時時，每一頁的右下角都會提醒。
- 推送中斷時上方會提示並自動重新連線，這段時間改為每 5 秒更新一次；恢復後會補查錯過的資料。
- 切到其他分頁時中斷推送並暫停更新，回來時重新連線。
- 後端中斷時保留最後一次的資料，並註明是什麼時間的資料。
- 設備列表、批次列表、原料、借機列表與警報中心的篩選條件放在網址，重新整理或分享連結都會保留。
- 查看不需要登入；處理警報、判定批次、投片、停用原料或借用設備時會先要求登入，處理人員由後端依登入的員工記錄。示範帳號見 [FabPulse 的說明](https://github.com/AnthonyFuFu/FabPulse#員工登入)。
- 警報、設備與扣留的批次會列出現在值班的人與分機。

## 使用技術

Node.js 24、React 19、React Router 8、TanStack Query 5、TypeScript 6、Vite 8、Vitest 5。圖表用 SVG 與 CSS 自行繪製，沒有使用圖表套件。

TypeScript 停在 6.0，因為 typescript-eslint 8 還不支援 TypeScript 7。

## 啟動

先依 [FabPulse](https://github.com/AnthonyFuFu/FabPulse) 的說明啟動後端，再執行：

```bash
npm ci
npm run dev
```

打開 http://localhost:5173 。後端沒有啟動時畫面仍會出現，並顯示連不上後端。

## 如何連到後端

程式一律呼叫自己網址下的 `/api`、`/simulator` 與 `/actuator/health`，由開發伺服器（Vite）或容器裡的 nginx 轉送到後端與模擬器，所以不需要設定 CORS。

| 環境變數 | 預設值 |
|---|---|
| `BACKEND_URL` | 開發 `http://localhost:8080`，容器 `http://backend:8080` |
| `SIMULATOR_URL`（「模擬」頁製造狀況用） | 開發 `http://localhost:8090`，容器 `http://simulator:8090` |

## 檢查與測試

```bash
npm run lint
npm test
npm run build
```

## 資料夾

| 路徑 | 內容 |
|---|---|
| `src/pages/` | 頁面 |
| `src/features/` | 依功能分類的元件、查詢與資料格式：`equipment`、`lots`、`materials`、`wip`、`loans`、`alarms`、`dashboard`、`monitoring`、`simulation`、`live`（即時推送） |
| `src/components/` | 各頁共用的元件，例如載入、失敗、沒有資料的畫面 |
| `src/hooks/` | 共用的 hook |
| `src/api/` | 呼叫後端的共用程式 |
| `src/utils/` | 時間與數字格式 |
| `src/test/` | 測試共用的工具與資料 |
| `src/types/` | 共用的資料格式 |
| `src/styles/` | 樣式 |
