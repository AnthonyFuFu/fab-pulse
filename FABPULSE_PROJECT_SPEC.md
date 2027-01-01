# FabPulse 專案規格書

> **專案名稱：** FabPulse  
> **副標題：** Smart Factory Equipment Monitoring and Event Management Platform  
> **專案類型：** 模擬智慧工廠設備監控與事件處理平台  
> **前端：** React + TypeScript  
> **後端：** Java + Spring Boot + Spring MVC  
> **資料庫：** PostgreSQL  
> **設備訊息：** MQTT + Mosquitto  
> **部署與監控：** Kubernetes、Harbor、GitHub Actions、Argo CD、Prometheus、Grafana、OpenSearch

---

## 1. 專案目的

FabPulse 模擬一座小型工廠。工廠中的設備會定期回報狀態與事件，系統接收資料後，負責：

1. 驗證並保存設備訊息。
2. 更新設備目前狀態。
3. 偵測停機、失聯、事件延遲等異常。
4. 建立並追蹤警報處理流程。
5. 計算設備運行、閒置、停機和事件處理相關指標。
6. 透過網頁儀表板查看設備、事件與警報。
7. 透過監控工具觀察 FabPulse 系統本身的健康狀況。

### 專案要展示的能力

- 前後端完整開發。
- 設備事件模型與訊息接收。
- 資料驗證、去重及狀態管理。
- 製造設備異常與警報流程。
- Kubernetes 部署與 GitOps。
- CI/CD、自動化測試、監控、告警與故障復原。
- 能說明設計取捨、問題定位與實際測試結果。

### 與 TSID 求職方向的連結

本專案以公開可理解的智慧製造與晶圓廠自動化情境設計，展現製造事件處理、設備狀態管理、系統整合、可觀測性及維運能力。

本專案是自行設計的模擬系統，不代表台積電內部系統或實際架構，也不使用任何非公開資料。實際職務內容仍以個別職缺說明為準。

---

## 2. 專案範圍與限制

- 不連接任何真實工廠設備。
- 不使用任何非公開的台積電資料。
- 不控制設備，也不發送設備控制命令。
- 第一版使用 MQTT 模擬設備資料傳輸。
- `RUN`、`IDLE`、`DOWN` 是本專案自行定義的狀態。
- 使用 MQTT 不代表實作了 SECS/GEM 或 OPC UA。
- 未來若加入 OPC UA 或其他設備介面，透過 Adapter 將資料轉成相同的內部事件格式。
- 第一版以模組化單體為主，不要為了使用微服務而過早拆分服務。

---

## 3. 系統架構

    ┌─────────────────────┐
    │ Equipment Simulator │
    │ 設備模擬器           │
    └──────────┬──────────┘
               │ MQTT publish
               ▼
    ┌─────────────────────┐
    │ Mosquitto MQTT Broker│
    └──────────┬──────────┘
               │ MQTT subscribe
               ▼
    ┌───────────────────────────────┐
    │ Spring Boot Backend           │
    │                               │
    │ MQTT Adapter                  │
    │ Event Processing Service      │
    │ Equipment / Alarm Services    │
    │ REST API / SSE                │
    └────────┬─────────────┬────────┘
             │             │
             ▼             ▼
    ┌─────────────┐  ┌────────────────────┐
    │ PostgreSQL  │  │ Prometheus Metrics │
    └─────────────┘  └─────────┬──────────┘
                                ▼
                           ┌─────────┐
                           │ Grafana │
                           └─────────┘

    ┌─────────────────────────┐
    │ React + TypeScript UI   │
    └────────────┬────────────┘
                 │ REST API / SSE
                 ▼
          Spring Boot Backend

### 專案分工

前後端分離，原始碼與部署設定放在四個 repository：

| Repository | 內容 |
|---|---|
| `AnthonyFuFu/FabPulse` | Spring Boot 後端，專案根目錄就是 Maven 專案，可直接匯入 STS 執行 |
| `AnthonyFuFu/FabPulseSimulator` | 設備模擬器，獨立的 Spring Boot 專案，可直接匯入 STS 執行 |
| `AnthonyFuFu/fab-pulse` | React + TypeScript 前端 |
| `AnthonyFuFu/ApplicationDelivery` | 所有部署設定：本機 Docker Compose、Kubernetes、Argo CD、監控，放在 `applications/fabpulse/` |

- 前端與後端只透過 REST API 與 SSE 溝通，可以各自開發、測試、建置與發布。
- 模擬器與後端只透過 MQTT 溝通，不共用程式碼；事件格式以第 6 節為準。
- 前端、後端與模擬器的 repository 只保留各自的 Dockerfile 與 CI，不放部署設定。
- 本規格書在前端與後端 repository 各放一份，修改時兩份要同步。

### 架構原則

- HTTP API 使用 Spring MVC。
- 第一版資料存取使用 Spring Data JPA。
- MQTT 接收與 HTTP API 分層，不要把 MQTT 訊息處理寫在 Controller 裡。
- React 使用 REST API 查詢資料，使用 SSE 接收即時狀態更新。
- 設備通訊介面與事件業務處理分離，方便未來加入不同 Adapter。
- 第一版先完成模組化單體，不要為了使用微服務而過早拆分。

---

## 4. 使用者角色

### Operator（操作人員）

可以：

- 查看設備狀態。
- 搜尋及篩選設備。
- 查看設備事件歷史。
- 查看未處理警報。
- 確認已接手處理警報。
- 將已排除的警報解除。

### Administrator（管理者，第二階段）

可以：

- 新增、停用設備。
- 設定設備基本資料。
- 設定警報門檻。
- 查看系統操作紀錄。

第一版不需要先做完整登入系統。之後加入的員工登入：查看不需要登入，會改變資料的操作必須登入，處理人員由系統依登入的員工記錄。目前不區分操作人員與管理者的權限。

每一個站點要列出負責人、輪班作業員與聯絡方式，並標示現在值班的人；警報、設備與扣留中的批次旁邊要能直接看到該聯絡誰。

---

## 5. 核心使用流程

### 流程 A：設備定期回報

1. 設備模擬器依設定週期產生訊息。
2. 模擬器將訊息發布到 MQTT topic。
3. Spring Boot MQTT Adapter 訂閱 topic 並收到訊息。
4. 後端驗證訊息格式、設備 ID、時間與狀態。
5. 後端檢查 `eventId` 是否重複。
6. 後端保存事件並更新設備最新狀態。
7. 若狀態改變，建立狀態歷史紀錄。
8. 後端更新 Prometheus 指標。
9. React 儀表板收到 SSE 更新，刷新設備狀態。

### 流程 B：設備停機與警報處理

1. 模擬器送出設備 `DOWN` 事件。
2. 後端更新設備狀態為 DOWN。
3. 後端依警報規則建立停機警報。
4. 操作人員在 React 畫面查看警報。
5. 操作人員按下「確認處理」。
6. 後端保存確認人員與確認時間。
7. 設備恢復 `RUN` 後，系統可依規則標記警報已恢復，或等待人員手動解除。
8. 操作人員解除警報，系統保存解除時間與操作紀錄。

### 流程 C：設備沒有回報

1. 設備模擬器停止發布訊息，或送出模擬的斷線狀況。
2. 後端定期檢查設備最後回報時間。
3. 若超過設定時間，建立設備失聯警報。
4. 設備恢復回報後，系統更新最後回報時間，並依規則更新警報狀態。

---

## 6. 設備與事件資料

### 設備狀態

第一版使用以下狀態：

- `RUN`：設備正在運行。
- `IDLE`：設備已連線，但沒有執行工作。
- `DOWN`：設備無法正常運作。
- `UNKNOWN`：尚未收到資料，或超過有效回報期限。

### 設備事件類型

- `HEARTBEAT`：設備定期回報，表示仍在線。
- `STATUS_CHANGED`：設備狀態改變。
- `ALARM_RAISED`：設備產生警報。
- `ALARM_CLEARED`：設備端表示警報已解除。
- `METRIC_REPORTED`：回報溫度、壓力等模擬數值。
- `LOT_STARTED`、`LOT_COMPLETED`：批次在設備上開始或完成一步，`data` 包含 `lotId`、`stepNo`、`recipe`，曝光步驟另外包含光阻批號 `materialLotId`。

### MQTT Topic

    fabpulse/line/{lineId}/equipment/{equipmentId}/events

範例：

    fabpulse/line/LINE-01/equipment/ETCH-01/events

### MQTT 訊息範例

```json
{
  "eventId": "evt-10025",
  "equipmentId": "ETCH-01",
  "lineId": "LINE-01",
  "eventType": "STATUS_CHANGED",
  "status": "DOWN",
  "occurredAt": "2026-05-15T10:15:30Z",
  "sequence": 1052,
  "data": {
    "alarmCode": "VACUUM_LOW",
    "message": "Vacuum pressure below threshold",
    "temperature": 68.2
  }
}
```

後端另記錄伺服器接收時間：

- `occurredAt`：設備或模擬器宣稱事件發生的時間。
- `receivedAt`：Spring Boot 實際收到訊息的時間。

兩者差值可用來計算訊息延遲。

---

## 7. 必須處理的訊息情況

### 重複訊息

如果相同的 `eventId` 已經處理過，不得重複建立事件或警報。

### 延遲訊息

事件的 `occurredAt` 可能遠早於 `receivedAt`。系統應保存兩個時間並記錄延遲，不得把設備事件時間直接當成伺服器收到時間。

### 順序錯亂

訊息可能不是依設備事件發生順序抵達。可以利用 `sequence` 和事件時間辨識較舊訊息，避免舊事件覆蓋較新的設備狀態。

### 無效訊息

如果訊息缺少必要欄位、設備不存在或狀態值無效：

- 不得使後端服務整體當機。
- 記錄錯誤與來源資訊。
- 增加錯誤指標。
- 設計保存失敗訊息的方式，例如錯誤資料表或 dead-letter topic。
- 不要在 log 中輸出密碼或敏感資料。

### 設備沒有訊息

若設備超過設定時間未回報，應能標示為 `UNKNOWN` 或建立失聯警報。門檻應透過設定檔或環境變數調整，不要散落在程式碼中。

---

## 8. 警報規則與處理狀態

### 第一版警報規則

1. 設備進入 `DOWN`：建立停機警報。
2. 設備超過回報期限：建立失聯警報。
3. `receivedAt - occurredAt` 超過門檻：記錄延遲警報或事件。
4. 短時間內頻繁切換 RUN／DOWN：建立頻繁狀態變更警報。
5. 運轉中的感測數值超出管制界限（目標值加減 3 個標準差）：建立製程超出管制界限警報。
6. 批次超過這一站的標準時間還沒出站：建立加工超時警報，出站後自動解除。

門檻應可設定。第一版可以使用應用程式設定值，不必先做完整規則管理介面。

### 警報狀態

    OPEN → ACKNOWLEDGED → RESOLVED

欄位至少包括：

- 警報類型。
- 嚴重程度。
- 設備 ID。
- 建立時間。
- 確認時間。
- 確認人員。
- 解除時間。
- 解除原因或備註。

同一設備的相同警報，在原警報尚未解除時，應避免每次收到相同事件就重複建立一筆 OPEN 警報。

### 批次與扣留

批次依固定的製程流程前進，下列情況要扣留，等待人員判定重工、報廢或可以使用：

1. 上一步完成後，超過製程允許的等待時間還沒開始下一步。
2. 步驟順序、設備種類或配方與製程流程不符，或上一步沒有完成的紀錄。
3. 太久沒有任何進度。
4. 用了停用的原料。

判定重工的批次回到曝光步驟重新走流程；只有剛曝光完、還沒進行下一步的批次可以重工。

原料批號第一次使用時自動登記。人員停用某一批後，還在生產而且用過它的批次全部扣留。

本系統不控制設備，也不派工；扣留與判定只留下紀錄。文獻依據寫在後端的 `docs/fab-scenarios.md` 與 `docs/references.md`。

### 在製品（WIP）

- 批次從第一步開始加工，到完成或判定為止都是在製品，包含扣留中的批次。
- 依設備種類統計等待、加工與扣留的批次，並找出瓶頸站。
- 瓶頸站負荷超過上限，或沒有可用設備時，建議暫停投片。系統不控制投片。

### 部門借用設備

1. 部門提出申請，填寫用途、原因與時段。
2. 核准後，同一台設備的時段不能重疊；申請也可以退回或取消。
3. 開始使用後，設備不能加工生產批次。
4. 使用完畢要驗證通過才能歸還；沒有通過時，處理後重新驗證。
5. 每一次操作都保存人員、時間與說明。

---

## 9. 設備統計與 KPI

### 設備狀態統計

- RUN、IDLE、DOWN、UNKNOWN 設備數量。
- 設備最後回報時間。
- 指定時間區間內的狀態變更次數。
- 各設備的狀態時間軸。

### 時間統計

- 運行時間。
- 閒置時間。
- 停機時間。
- 警報確認所需時間。
- 設備從 DOWN 恢復到 RUN 的時間。
- 依 SEMI E10 分類的時間：生產、待機、工程、計畫停機、非計畫停機。
- 各部門借用設備的時間。

計算必須以狀態歷史紀錄為基礎，並清楚定義時間區間。例如，設備從 RUN 轉成 DOWN 的時間，作為該次停機的開始時間。

如果設備目前仍處於某狀態，統計區間的結束時間可採用目前時間。

### Prometheus 指標命名範例

    fabpulse_mqtt_messages_received_total
    fabpulse_mqtt_messages_rejected_total
    fabpulse_equipment_events_processed_total
    fabpulse_event_processing_duration_seconds
    fabpulse_event_delivery_lag_seconds
    fabpulse_open_alarms
    fabpulse_equipment_current_state

避免把設備 ID 等高變動資料放進 Prometheus label，避免造成高基數問題。設備個別歷史分析主要查詢 PostgreSQL，不要讓 Prometheus 承擔事件資料庫的角色。

---

## 10. 資料庫建議

第一版使用 PostgreSQL。

### `equipment`

保存設備基本資料及目前狀態。

建議欄位：

    id
    equipment_code
    name
    line_id
    location
    current_status
    last_event_at
    last_received_at
    created_at
    updated_at

`equipment_code` 必須唯一。

### `equipment_event`

保存收到的設備事件。

建議欄位：

    id
    event_id
    equipment_id
    line_id
    event_type
    reported_status
    occurred_at
    received_at
    sequence
    payload_json
    processing_status
    error_message
    created_at

`event_id` 必須有唯一約束，以支援事件去重。

### `equipment_status_history`

保存設備狀態變更。

建議欄位：

    id
    equipment_id
    previous_status
    new_status
    event_id
    started_at
    ended_at
    created_at

若目前狀態尚未結束，`ended_at` 可為空值。

### `alarm`

保存警報及處理狀態。

建議欄位：

    id
    equipment_id
    alarm_type
    severity
    status
    alarm_code
    message
    opened_at
    acknowledged_at
    acknowledged_by
    resolved_at
    resolved_by
    resolution_note
    created_at
    updated_at

### `audit_log`

保存使用者操作紀錄，例如警報確認與解除。

建議欄位：

    id
    actor
    action
    resource_type
    resource_id
    details_json
    created_at

第一版可先完成 `equipment`、`equipment_event`、`equipment_status_history`、`alarm`；`audit_log` 可放在下一階段。

---

## 11. REST API

所有 API 使用統一錯誤格式，並採用版本路徑 `/api/v1`。

### 設備

    GET /api/v1/equipment
    GET /api/v1/equipment/{equipmentId}
    GET /api/v1/equipment/{equipmentId}/events
    GET /api/v1/equipment/{equipmentId}/status-history
    GET /api/v1/equipment/{equipmentId}/metrics
    GET /api/v1/equipment/{equipmentId}/readings
    GET /api/v1/lines
    GET /api/v1/dashboard

設備清單支援以下篩選：

    status
    lineId
    keyword
    page
    size
    sort

### 警報

    GET  /api/v1/alarms
    GET  /api/v1/alarms/{alarmId}
    POST /api/v1/alarms/{alarmId}/acknowledge
    POST /api/v1/alarms/{alarmId}/resolve

解除警報的 request 範例：

```json
{
  "resolutionNote": "Vacuum issue cleared in simulator."
}
```

### 批次

    GET  /api/v1/lots
    POST /api/v1/lots
    GET  /api/v1/lots/{lotId}
    GET  /api/v1/lots/{lotId}/steps
    GET  /api/v1/lots/{lotId}/reworks
    POST /api/v1/lots/{lotId}/dispose

### 原料

    GET  /api/v1/materials
    GET  /api/v1/materials/{materialLotId}
    POST /api/v1/materials/{materialLotId}/block

### 在製品與借用設備

    GET  /api/v1/monitoring
    GET  /api/v1/wip
    GET  /api/v1/departments
    GET  /api/v1/loans
    GET  /api/v1/loans/{loanId}
    GET  /api/v1/loans/{loanId}/logs
    POST /api/v1/loans
    POST /api/v1/loans/{loanId}/actions
    GET  /api/v1/loan-usage
    GET  /api/v1/equipment/{equipmentId}/loan-impact

### 即時更新

    GET /api/v1/stream

此端點使用 SSE 推送設備狀態、警報、批次及借用更新。

### 健康與監控

    GET /actuator/health
    GET /actuator/prometheus

---

## 12. 前端頁面

前端使用 React + TypeScript。

### A. Dashboard

顯示：

- 設備總數。
- RUN、IDLE、DOWN、UNKNOWN 數量。
- 尚未處理警報數。
- 最近設備狀態變化。
- 近期事件延遲或系統錯誤摘要。

### B. Equipment List

顯示：

- 設備代碼與名稱。
- 產線。
- 目前狀態。
- 最後回報時間。
- 未處理警報數。
- 搜尋、篩選和分頁。

### C. Equipment Detail

顯示：

- 設備資訊。
- 目前狀態與最後回報時間。
- 狀態歷史時間軸。
- 設備事件列表。
- 運行、閒置、停機時間統計。
- 模擬的設備感測資料。

### D. Alarm Center

顯示：

- 警報類型、嚴重程度、設備、建立時間。
- 警報處理狀態。
- 確認與解除操作。
- 依設備、狀態、嚴重程度與時間範圍篩選。

### E. WIP

顯示投片建議、在製批數的趨勢、生產週期，以及各站等待、加工與扣留的批次。

### F. 借用設備

- 列表：依狀態、設備與部門篩選，統計各部門的借用時間，送出申請。
- 詳細：核准、退回、取消、開始使用、驗證與歸還，以及操作紀錄。

### G. 原料

顯示光阻批號、是否停用、用過的批次數，並可停用不合格的一批。

### H. 監控

顯示全部設備的狀態時間軸，以及各時段完成的步驟與批次、被扣留的批次與新警報。程式本身的狀況由 Grafana 監控。

### I. 模擬

- 投片：人員命名一個批次，後端建立後在第一步等待，由模擬器接手加工，畫面顯示走到第幾步，以及這一站還剩多久；快完成或超時時，每一頁都會提醒。
- 製造狀況：選擇設備，觸發停機、失聯、溫度漂移、用錯配方、加工超時等情境。由前端轉送到模擬器，不經過後端。
- 正式站對外開放，限制每個 IP 的操作頻率。

### UI 狀態要求

每個資料頁至少處理：

- Loading。
- Empty。
- Error。
- 正常資料。
- SSE 連線中斷與重新連線提示。

---

## 13. 設備模擬器

獨立的 Spring Boot 程式，放在 `FabPulseSimulator` repository，定時向 MQTT Broker 發布資料。

### 模擬器需要的功能

- 建立多台模擬設備。
- 定期發布 HEARTBEAT 或 METRIC_REPORTED。
- 隨機或依腳本產生 RUN、IDLE、DOWN 狀態。
- 產生設備警報。
- 可設定訊息發布週期。
- 可手動觸發測試情境。
- 支援延遲、重複、順序錯亂與停止發布等故障情境。

### 建議測試情境

    normal-operation
    equipment-down
    equipment-disconnected
    duplicate-event
    delayed-event
    out-of-order-event
    rapid-state-flapping
    invalid-payload
    process-drift
    wrong-recipe
    queue-time-exceeded

每個情境要能透過設定或命令選擇，不要每次都依賴隨機行為，否則展示時不容易重現。

---

## 14. 監控與可靠度

分開監控「工廠模擬業務」與「FabPulse 軟體平台」。

### FabPulse 軟體監控

- HTTP request rate、error rate、latency。
- JVM heap、GC、thread 等狀態。
- MQTT 接收量與拒收量。
- 事件處理時間與事件延遲。
- PostgreSQL 連線錯誤。
- SSE 連線狀態。

### 工廠模擬業務監控

- RUN、IDLE、DOWN、UNKNOWN 設備數。
- 未處理警報數。
- 設備失聯數。
- 事件延遲分布。
- 設備狀態快速變更次數。

### SLI／SLO

在 README 中寫出專案自行訂定的 SLI／SLO，例如：

- API 成功率。
- API 回應時間。
- 設備事件成功處理比例。
- 設備事件處理延遲。
- 警報建立時間。

這些是作品集的測試目標，不是任何公司的正式標準。數值應在專案完成後依實測結果設定，不要預先宣稱尚未驗證的成果。

### 故障演練

至少完成並記錄以下演練：

1. MQTT Broker 中斷。
2. Spring Boot 重啟。
3. PostgreSQL 暫時不可用。
4. 錯誤訊息大量進入。
5. Argo CD 部署錯誤版本並回退。
6. 設備模擬器停止回報。

每次演練記錄：

    故障現象
    影響範圍
    如何偵測
    如何定位
    根本原因
    修復方式
    預防措施
    實測恢復時間

---

## 15. CI/CD 與 Kubernetes

前端、後端與模擬器 repository 各自有 GitHub Actions，各自建置映像檔。整合目前已有的工具：

    GitHub Actions
        → 執行測試與程式碼檢查
        → 建置 Docker Image
        → 推送 Image 至 Harbor
        → 更新 ApplicationDelivery 的部署設定
        → Argo CD 部署至 Kubernetes

### Kubernetes 部署要求

- Backend 與 Frontend 使用容器。
- 設定 liveness 與 readiness probe。
- 設定 CPU／記憶體 requests 和 limits。
- PostgreSQL、MQTT Broker 的連線資訊由環境變數或 Secret 管理。
- 不得把密碼、Token 或私鑰提交到 Git。
- 支援設定版本標籤與回退。
- 部署設定集中在 `ApplicationDelivery`，不放在應用程式的 repository。
- 準備本機開發環境設定，避免開發者一開始就必須依賴 Kubernetes。

---

## 16. 建議程式碼結構

### 後端：`FabPulse`

    pom.xml
    mvnw
    Dockerfile
    src/main/java/com/fabpulse/
      equipment/
        controller/
        service/
        repository/
        domain/
        dto/
      event/
        mqtt/
        service/
        repository/
        domain/
      alarm/
        controller/
        service/
        repository/
        domain/
      common/
        config/
        exception/
        observability/
        validation/
    src/main/resources/
      application.yml
    src/test/

### 前端：`fab-pulse`

    package.json
    Dockerfile
    src/
      app/
      pages/
      components/
      features/
        equipment/
        alarms/
        dashboard/
      api/
      hooks/
      types/
      styles/

### 設備模擬器：`FabPulseSimulator`

    pom.xml
    mvnw
    Dockerfile
    src/main/java/com/fabpulse/simulator/
    src/main/resources/
      application.yml
    src/test/

### 部署：`ApplicationDelivery`

    applications/
      fabpulse/
        local/          本機 Docker Compose
        backend/        Kubernetes，Milestone 6 加入
        frontend/       Kubernetes，Milestone 6 加入
        simulator/      Kubernetes，Milestone 6 加入
        database/       PostgreSQL，Milestone 6 加入
        mqtt/           Mosquitto，Milestone 6 加入

Argo CD Application 與監控設定沿用 `ApplicationDelivery` 既有的位置：`clusters/production/applications/` 與 `platform/monitoring/`。

`ApplicationDelivery` 也管理其他專案，AI Agent 不要搬移或覆寫其他專案的設定；應先檢查既有內容，再提出整合方式。

---

## 17. 測試要求

### Backend 單元測試

- 訊息格式驗證。
- 重複事件不重複寫入。
- 舊序號事件不覆蓋新狀態。
- RUN／IDLE／DOWN 狀態轉換。
- 停機警報建立。
- 重複警報抑制。
- 警報確認與解除。
- 設備失聯判斷。
- API 查詢和錯誤回應。

### Integration Test

- 接收事件後，資料庫資料正確。
- 狀態更新後，事件與警報關聯正確。
- 無效訊息不使服務崩潰。
- MQTT Broker 中斷後，服務能記錄錯誤並在恢復後重連。

### Frontend 測試

- 設備列表及狀態篩選。
- 警報確認與解除操作。
- Loading、Empty、Error 畫面。
- SSE 連線中斷提示。

### CI 必須執行

- Backend 單元測試。
- Frontend lint 與測試。
- Build。
- Docker image build。
- 必要的安全或依賴檢查。

---

## 18. 建議開發順序

請依以下階段實作，不要一次建立過度複雜的系統。

### Milestone 1：專案骨架

- React + TypeScript 專案（`fab-pulse`）。
- Spring Boot MVC 專案（`FabPulse`）。
- PostgreSQL 設定。
- 建立資料庫的 SQL（`FabPulse/fabpulse.sql`，整個專案只有這一份）。
- Health endpoint。
- Docker Compose 本機環境（`ApplicationDelivery`）。
- README 說明如何啟動。

### Milestone 2：設備與事件基本流程

- 設備資料表及初始測試資料。
- Equipment API。
- 設備模擬器。
- MQTT Broker。
- Spring Boot MQTT 訊息接收。
- 將訊息儲存至 PostgreSQL。

### Milestone 3：狀態與警報流程

- 設備目前狀態。
- 狀態歷史紀錄。
- 設備 DOWN 警報。
- 設備失聯偵測。
- 警報確認與解除 API。

### Milestone 4：React 介面

- Dashboard。
- 設備列表。
- 設備詳細頁。
- 警報中心。
- Loading、Error、Empty 狀態。

### Milestone 5：即時更新與觀測

- SSE 推送。
- Prometheus 指標。
- Grafana Dashboard。
- 結構化日誌。
- OpenSearch 日誌查詢；如果目前環境已架設，再整合。

### Milestone 6：Kubernetes 與可靠度演練

- 建置容器映像。
- 推送 Harbor。
- Argo CD 部署。
- 健康檢查與資源限制。
- 執行故障演練。
- 撰寫故障紀錄與實測結果。

---

## 19. MVP 完成標準

以下全部完成，才算完成第一版：

- [ ] 模擬設備可透過 MQTT 發送事件。
- [ ] Spring Boot 可訂閱 MQTT topic 並接收訊息。
- [ ] 事件會儲存到 PostgreSQL。
- [ ] 重複事件不會重複處理。
- [ ] 設備狀態會依事件更新。
- [ ] DOWN 事件會產生警報。
- [ ] 使用者能在 React 查看設備、事件與警報。
- [ ] 使用者能確認及解除警報。
- [ ] 設備失聯可以被偵測。
- [ ] Prometheus 能抓取應用程式指標。
- [ ] Grafana 有可讀的服務與設備儀表板。
- [ ] CI 能執行測試並建置映像。
- [ ] 應用程式可部署至 Kubernetes。
- [ ] README 有架構圖、啟動方式、API、測試與故障演練紀錄。
- [ ] 所有成效數字均來自實際量測，沒有編造。

---

## 20. AI Agent 協作規則

請 AI Agent 遵守以下規則：

1. 開始 coding 前，先檢查四個 repository 的現況與既有工具版本；程式碼要放在第 3 節「專案分工」指定的 repository，不要把前端、後端與模擬器放在一起。
2. 不要一次產生所有功能；依 Milestone 分階段實作。
3. 每個階段先說明要新增或修改的檔案，再進行修改。
4. 不要自行覆寫現有 GitHub Actions、Kubernetes、Argo CD 或監控設定；先檢查並提出整合計畫。
5. 使用相容的穩定版本，並說明採用的 Java、Spring Boot、Node.js 與資料庫版本。
6. 每個功能都要包含必要的錯誤處理和測試。
7. 遇到不確定的業務規則，先列出假設，不要假裝它是工廠標準。
8. 不要把 MQTT 模擬描述成 SECS/GEM、OPC UA 或真實設備整合。
9. 不要在原始碼內硬編碼密碼或 Token。
10. 完成每個 Milestone 後，提供修改檔案清單、啟動方式、測試方式與未完成事項。
11. 不要加入不必要的微服務、Kafka、Redis 或複雜框架，除非先說明需求及取捨。
12. README 中的數據、效能結果及可靠度聲明都必須有實際測試證據。

### 給 AI Agent 的第一個 Prompt

    請先檢查 FabPulse、fab-pulse、FabPulseSimulator 與 ApplicationDelivery 四個 repository 的目錄、Java、Spring Boot、Node.js、Docker、
    Kubernetes、GitHub Actions、Harbor、Argo CD、Prometheus、Grafana 和
    OpenSearch 設定。

    目前不要直接實作全部功能，也不要覆寫既有設定。

    請先依 FABPULSE_PROJECT_SPEC.md 回報：

    1. 四個 repository 的架構摘要。
    2. 已有功能與工具。
    3. 缺少的功能。
    4. 建議的 Milestone 1 實作計畫。
    5. 預計新增或修改的檔案清單。
    6. 需要我確認的假設或風險。

    等我確認後，再只實作 Milestone 1，並為新增功能加入測試與啟動說明。

---

## 21. 面試說明方式

### 30 秒版本

> 我做了一個叫 FabPulse 的模擬智慧工廠設備監控平台。設備模擬器透過 MQTT 發送事件，Spring Boot 接收並處理設備狀態、歷史事件和警報，React 提供操作介面。我也將系統部署到 Kubernetes，使用 GitHub Actions、Harbor 和 Argo CD 建立部署流程，並用 Prometheus／Grafana 觀察應用與事件處理狀況。

### 面試時要準備回答

- 為什麼使用 MQTT？什麼情況下會選其他設備介面？
- 如何處理重複或順序錯亂的事件？
- 如何避免較舊訊息覆蓋目前設備狀態？
- 停機時間是怎麼計算的？
- 設備失聯如何偵測？怎麼避免誤報？
- 警報為什麼需要 OPEN、ACKNOWLEDGED、RESOLVED 狀態？
- Prometheus 指標和 PostgreSQL 事件資料各自負責什麼？
- MQTT Broker、資料庫或應用程式故障時，系統如何復原？
- 部署錯誤時如何回退？
- 你實際量測到哪些結果？測試條件是什麼？

---

## 22. 專案定位說明

FabPulse 是自行設計的模擬智慧工廠專案，參考公開可理解的智慧製造、設備自動化、雲原生開發、監控與維運概念。它不代表台積電內部產品、系統架構、標準或實際流程。

---

## 23. 最後建議

你的 Kubernetes、GitHub Actions、Harbor、Argo CD、Prometheus／Grafana 已經架好，專案價值不在於再重複展示工具，而在於做出一條完整、可重現的流程：

> 設備事件進來 → 系統判斷 → 使用者處理 → 監控驗證 → 故障復原

建議先從 **Milestone 1：專案骨架**開始，確認本機能啟動 React、Spring Boot 和 PostgreSQL，再逐步增加 MQTT、設備事件、警報、即時更新與 Kubernetes 部署。
