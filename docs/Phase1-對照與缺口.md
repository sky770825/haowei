# Phase 1 對照與缺口分析

> 對照 SRS Phase 1（Must 上線救火）與目前專案狀態，供廠商估價與開發排程使用。  
> **部分缺口已補**：案件表、進件紀錄、範例資料、後台案件列表/詳情、儀表板漏斗與已報價未預定。

---

## 如何套用 DB 與範例資料

1. 在專案根目錄執行：`npx supabase db push`（若已連結 Supabase 專案），或  
2. 於 Supabase Dashboard → SQL Editor 依序執行：  
   `supabase/migrations/20260205060000_add_cases_and_intake.sql`  
   `supabase/migrations/20260205060100_seed_cases_and_intake.sql`

---

## Phase 1 目標（摘錄）

1. 多管道進件 → 案件池  
2. LINE 自助收集必填資料（含待補件）  
3. 後台案件列表/狀態/指派  
4. 基礎報表：漏斗、已報價未預定（先可手動輸入報價）  

---

## 一、目前專案已有（可沿用或擴充）

### 1. 技術與介面
- **前端**：Vite + React + TypeScript + shadcn/ui + Tailwind，已有 Admin 後台 layout、DataTable、表單元件。
- **後端/DB**：Supabase（Postgres + Auth + RLS）。
- **既有頁面**：Dashboard、Customers、Orders、Quotes、Schedule、Billing、Content、Inventory、Booking、Quote、Portal。

### 2. 資料庫（現有 Schema）

| 現有表 | 對應 SRS 概念 | 備註 |
|--------|----------------|------|
| `user_roles`（admin/staff/customer） | RBAC 雛形 | 需擴充為 Admin/CS/Sales/Approver/Vendor/Finance/Customer |
| `profiles` | 使用者資料 | 可沿用 |
| `customers` | 客戶 | 可對應案件之客戶；可補 `line_user_id` |
| `quotes` + `quote_items` | 報價 | 無版本號、無送審狀態，需擴充 |
| `orders` + `order_stages` | 訂單/階段 | 可對應「已付定後」流程；尚未對應「案件」 |
| `work_orders` | 工單 | 目前綁 order_id；SRS 需綁 case_id + quote_id，需擴充 |
| `payments` | 收款 | 可沿用，需與請款/核銷概念對齊 |
| `bookings` | 預約 | 可視為官網表單進件之一種，需與「案件」串接 |
| `inventory_items` | 庫存 | Phase 1 可暫不依賴 |

**已補**：
- **案件 Case（cases）**：見 migration `20260205060000_add_cases_and_intake.sql`，含來源、客戶、狀態、指派、標籤、時間等。
- **進件紀錄 IntakeLog（intake_logs）**：同上 migration。另含 **case_status_logs**（狀態歷程）。

### 3. 權限（RLS）
- 已有 `is_admin()`、`is_staff_or_admin()`、客戶看自己資料。
- **缺口**：依「指派/所屬團隊/廠商」的案件可見範圍、關主審核權限、廠商只看自己工單等尚未實作。

---

## 二、Phase 1 缺口清單（Must）

### A. 進件 → 案件池
| 項目 | 狀態 | 說明 |
|------|------|------|
| 案件表 `cases` | ✅ 已補 | migration + 範例 5 筆 |
| 進件紀錄表 `intake_logs` | ✅ 已補 | migration + 每案至少 1 筆範例 |
| 後台案件列表/篩選/詳情 | ✅ 已補 | `/admin/cases`、`/admin/cases/:id`，含進件紀錄與狀態歷程 |
| Email 進件 | ❌ 無 | 需接 Mail 或 Webhook，解析後寫入 intake_logs + 建立/關聯 case |
| LINE OA 進件 | ❌ 無 | 需 LINE Webhook 收訊息/表單，寫入 intake_logs + 建立/關聯 case |
| 官網表單進件 | ⚠️ 部分 | 現有 Booking 可視為一種；需統一「提交即建案」並寫入 intake_logs |

### B. LINE 自助收集必填資料（含待補件）
| 項目 | 狀態 | 說明 |
|------|------|------|
| 依服務分類動態必填欄位 | ❌ 無 | 需 LINE 流程或表單邏輯：依分類問尺寸/照片/地區/時間等 |
| 上傳照片、尺寸、日期、預算 | ❌ 無 | LINE 或表單需支援上傳與欄位 |
| 缺資料 → 待補資料狀態 + 一鍵提醒 | ❌ 無 | 案件狀態需含「待補資料」；通知需接 n8n 或 LINE API |

### C. 後台案件列表/狀態/指派
| 項目 | 狀態 | 說明 |
|------|------|------|
| 案件列表（篩選：狀態/來源） | ✅ 已補 | `/admin/cases`，狀態與來源下拉篩選、搜尋、點擊進詳情 |
| 案件詳情（進件紀錄、狀態歷程） | ✅ 已補 | `/admin/cases/:id`，基本資料、進件紀錄、狀態歷程 |
| 指派內勤/估價/廠商 | ⚠️ 部分 | cases 表已有 assignee_user_id / vendor_id；UI 指派表單可後補 |
| 標籤（來源、服務項目、緊急度等） | ✅ 已補 | cases.tags，詳情頁可顯示 |

### D. 基礎報表
| 項目 | 狀態 | 說明 |
|------|------|------|
| 漏斗轉換（案件狀態計數） | ✅ 已補 | 儀表板「案件漏斗」卡片，新詢價/已篩選/報價中/已報價待預定/已結案 |
| 已報價未預定清單 | ✅ 已補 | 儀表板「已報價未預定」卡片 + 連結至 `/admin/cases?status=quoted_pending_booking` |

---

## 三、建議實作順序（Phase 1）

1. **Schema 擴充**  
   - 新增 `cases`、`intake_logs`。  
   - 視需要擴充 `customers`（如 `line_user_id`）、`quotes`（如 `case_id`, `version_no`, 審核狀態）。

2. **後台案件 CRUD + 列表**  
   - 案件列表頁（篩選、分頁）、案件詳情（基本資料、進件紀錄、狀態歷程）。  
   - 指派、標籤、狀態變更。

3. **官網表單進件**  
   - 表單提交 → 建立 `intake_log` + 建立或關聯 `case`（依電話/email 去重規則可後補）。

4. **LINE 進件（最小可行）**  
   - LINE Webhook 收訊息 → 寫入 `intake_log` + 建立 `case`。  
   - 自助問答/表單收齊資料可做簡化版（固定欄位或簡單分支）。

5. **Email 進件（可選或 Phase 1 後）**  
   - 依資源決定：Mail 解析 + Webhook 或手動匯入。

6. **報表**  
   - 漏斗（依案件狀態 count）、已報價未預定清單（可先手動維護報價狀態）。

7. **通知**  
   - 新案通知、待補件提醒等，以 n8n Webhook 或 Supabase Edge Function 觸發。

---

## 四、與 SRS 文件對應

- **完整功能與欄位**：見 `docs/SRS-可交付廠商功能清單.md`。  
- **本文件**：僅對 Phase 1 與現況做對照與缺口整理，供排程與估價使用。  
- 合約交付物（RBAC、API 文件、n8n spec、操作手冊、稽核日誌）仍以 SRS 第 8 節為準。
