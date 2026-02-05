## n8n / 自動化流程規格（精簡版）

> 對應你提供的 4) 流程，整理成給外包實作的規格。

---

### Flow 1：前端收件 → 案件池（Case + IntakeLog）

**觸發：**

- `LINE Webhook Trigger`
- `HTTP Webhook (Email 轉入 / 官網表單)`

**步驟：**

1. **Normalize Input**
   - 統一欄位：`source`（email/line/web）、`contact`（name/phone/line_user_id/email）、`attachments`（URL 陣列）、`raw_text`。
2. **Identify Customer**
   - 依 `phone` / `line_user_id` / `email` 在 `customers` 查找。
   - 若存在 → 取得 `customer_id`；否則建立新客戶。
3. **Upsert Case**
   - 若近一段時間（例如 7 天）已有同客戶未結案案件，可選：
     - 合併為「關聯進件」（寫多筆 `intake_logs`）。
     - 或建立新 `case`，並在 `notes` 標示舊案編號。
   - 寫入 `cases`（status 預設 `new_inquiry`）。
4. **Create IntakeLog**
   - 在 `intake_logs` 新增一筆，紀錄 `channel`、`raw_content`、`attachments`。
5. **Category Router**
   - 依使用者在前端選擇的「服務項目分類」（A~E）決定下一步必填檢核。
6. **Required Fields Check**
   - 使用 `src/config/serviceCategories.ts` 中對應類別的 `fields` 清單。
   - 若共用 + 類別欄位皆齊：
     - `cases.status = 'qualified'`（已篩選可報價）
   - 否則：
     - `cases.status = 'pending_data'`（待補資料）
     - 產生「缺哪些欄位」清單備註。
7. **Notify Internal**
   - 若 `status = qualified` → 推播到內部通知（LINE 群組 / Slack / Email）。

**可交付給外包：**

- n8n workflow JSON，含：
  - Webhook 節點
  - PostgreSQL (Supabase) 節點：customers/cases/intake_logs
  - Switch/If 節點：分類 Router + 必填檢核

---

### Flow 2：報價送審（Quote Approval）

**觸發：**

- 前端按「儲存並送審」，或  
- DB Trigger → n8n Webhook（當 `quotes.status` 改為 `pending`）

**步驟：**

1. **Load Quote + Case**
   - 讀取 `quotes` + `quote_items` + 關聯 `cases`。
2. **Build Quote Summary**
   - 組成一段文字，給關主用：
     - 客戶/地址/類別/總金額/毛利/關鍵施工點/風險標記。
3. **Evaluate Approval Rules**
   - 依 `docs/Quote-Pricing-And-Approval.md` 中的門檻：
     - 金額 ≥ A？
     - 毛利 ≤ B？
     - 折扣 ≥ C？
     - 有無特殊施工標記？
     - 是否有「客製品項」？
4. **決定是否需要審核**
   - **不需審核**：
     - 直接將 `quotes.status` 改為 `approved`。
     - 觸發：發送報價給客戶 + 將案件狀態改為「已報價待預定」。
   - **需審核**：
     - 建立一筆「待審任務」記錄（可在 `quote_approvals` 表）。
     - 傳送通知給關主（LINE/Email/Slack）。
5. **Approver Action（人工步驟）**
   - 關主透過：
     - LINE OA 互動 / 小表單 / Backoffice 頁面
   - 提交：
     - `approve_result`（approved / need_more_info / reprice）
     - `approve_reason`
     - `required_actions`（缺照片/缺尺寸…）
6. **Auto Actions**
   - `approved`：
     - `quotes.status = 'approved'`
     - 案件 `status = 'quoted_pending_booking'`
     - 發送報價與說明給客戶
   - `need_more_info`：
     - 案件 `status = 'pending_data'`
     - 發補件訊息給客戶（列出必補欄位）
   - `reprice`：
     - `quotes.status = 'draft'` 或自訂 `reprice`
     - 回指派估價人員

---

### Flow 3：已報價未預定追蹤

**觸發：**

- n8n 排程（每日一次）

**步驟：**

1. 查詢 `cases` + `quotes`：
   - `cases.status = 'quoted_pending_booking'`
   - 依 `quotes.submitted_at` 判斷天數（1/3/7/14）。
2. 依天數分組：
   - 1 天未回覆 / 3 天 / 7 天 / 14 天。
3. 產出：
   - 內部提醒清單（給 CS/估價）。
   - 客戶提醒訊息（LINE/Email 模板）。
4. 更新：
   - 可在 `cases.tags` 加上 `followup_1d` / `followup_3d` 等標記。

---

### Flow 4：待補資料追蹤

**觸發：**

- n8n 排程（例如每 6 小時）

**步驟：**

1. 查 `cases.status = 'pending_data'`，且 `updated_at` 超過 N 小時。
2. 查 `intake_logs` 取得最新溝通內容。
3. 產出「缺哪些欄位」清單（依 `serviceCategoryConfig` + 實際填寫狀況）。
4. 發送提醒訊息給客戶（LINE/Email），附快速連結或引導。

---

此文件搭配：

- `docs/SRS-可交付廠商功能清單.md`（整體功能）
- `docs/Quote-Pricing-And-Approval.md`（報價與審核規則）
- `src/config/serviceCategories.ts`（前端必填欄位定義）

即可作為外包/內部實作 n8n、自動化與前端表單邏輯的藍本。

