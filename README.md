# FabPulse 前端

FabPulse 是模擬智慧工廠的設備監控與事件處理平台，這裡是 React 前端。設備資料全部由模擬器產生，沒有連接真實設備。完整規格見 [FABPULSE_PROJECT_SPEC.md](FABPULSE_PROJECT_SPEC.md)。

| 專案 | 內容 |
|---|---|
| [fab-pulse](https://github.com/AnthonyFuFu/fab-pulse)（這裡） | React 前端 |
| [FabPulse](https://github.com/AnthonyFuFu/FabPulse) | Spring Boot 後端 |
| [FabPulseSimulator](https://github.com/AnthonyFuFu/FabPulseSimulator) | 設備模擬器 |
| [ApplicationDelivery](https://github.com/AnthonyFuFu/ApplicationDelivery) | 本機 Docker Compose，以及之後的 Kubernetes 部署設定 |

## 目前進度

目前只有「系統狀態」頁，顯示後端、資料庫與 MQTT 是否正常。儀表板、設備列表、設備詳細頁與警報中心在 Milestone 4 製作。

## 使用技術

Node.js 24、React 19、TypeScript 6、Vite 8、Vitest 5。

TypeScript 停在 6.0，因為 typescript-eslint 8 還不支援 TypeScript 7。

## 啟動

先依 [FabPulse](https://github.com/AnthonyFuFu/FabPulse) 的說明啟動後端，再執行：

```bash
npm ci
npm run dev
```

打開 http://localhost:5173 。後端沒有啟動時畫面仍會出現，並顯示連不上後端。

## 如何連到後端

程式一律呼叫自己網址下的 `/api` 與 `/actuator/health`，由開發伺服器（Vite）或容器裡的 nginx 轉送到後端，所以不需要設定 CORS。

| 環境變數 | 預設值 |
|---|---|
| `BACKEND_URL` | 開發 `http://localhost:8080`，容器 `http://backend:8080` |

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
| `src/components/` | 共用元件 |
| `src/hooks/` | 取得與更新資料 |
| `src/api/` | 呼叫後端 |
| `src/types/` | 資料格式 |
| `src/styles/` | 樣式 |
