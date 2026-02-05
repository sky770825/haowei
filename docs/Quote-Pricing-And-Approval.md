## 報價必填欄位與計價規則（規則引擎雛形）

> 對應你提供的 2) 報價必填欄位與計價規則、3) 關主審核規則。  
> 目的：讓外包在實作時有「欄位與公式對照表」，不會做歪。

---

### 1. 報價單結構（Quote Schema）

**Header（報價頭）：**

- `case_id`: 關聯案件
- `quote_version`: 版號（整數，V1/V2…）
- `estimator_id`: 估價人員（使用者 id）
- `valid_until`: 報價有效期限（日期）
- `includes_site_visit`: 是否含到府場勘（bool）
- `expected_work_date`: 預估施工日期（可空）
- `notes`: 備註/限制條款（文字）

**Items（品項陣列）：**

- `category`: 類別（扶手/坡道/樓梯/浴廁/門檻）
- `item_name`: 類似「不鏽鋼扶手 304」
- `spec`: 規格文字（直徑/厚度/止滑條型號…）
- `qty`: 數量
- `measure`: 計價基礎（米/㎡/階/組/趟…）
- `unit_price`: 單價（含材料+人工，或純材料）
- `labor_price`: 分列工資（可為 0）
- `material_price`: 分列材料費（可為 0）
- `subtotal`: 小計（可由 `qty * unit_price` 或 `labor + material` 算）

**Totals（總計區）：**

- `subtotal_sum`: 所有品項小計合計
- `transport_fee`: 車馬/樓層費
- `extra_fee`: 特殊施工/保護工程/拆除清運等
- `discount`: 折扣（可為金額或百分比，建議欄位切兩個：`discount_amount` / `discount_rate`）
- `tax`: 稅額（或 `tax_rate`）
- `total`: 報價總額
- `gross_profit_amount`: 毛利金額（可選）
- `gross_profit_rate`: 毛利率（可選）

---

### 2. 計價規則分層

#### Layer 1：量測換算

- 扶手：`length_m = Σ(各段長度 cm) / 100`
- 坡道：`area_m2 = 長(m) × 寬(m)` 或 每座一組價
- 止滑：`steps * 單價` 或 `面積 * 單價`

#### Layer 2：材料單價（PriceBook）

建議建一張 **PriceBook** 表（或設定檔）：

- `category`（扶手/坡道/樓梯/浴廁/門檻）
- `material_code`
- `unit`（m/㎡/階/組…）
- `unit_price`

範例：

- 扶手 304 φ38：`category=A_HANDRAIL, unit=m, unit_price=XXX`
- 止滑條：`category=C_STAIRS, unit=step, unit_price=YYY`

#### Layer 3：工時/施工費（Labor Rules）

通則：

```text
labor = base_labor(category) + variable_labor(measure, complexity)
```

complexity 因子可來自：

- 牆面材質困難（磁磚/輕隔間/空心磚...）
- 轉角數、空間是否狹小
- 高樓無電梯、夜間/假日施工

#### Layer 4：附加費（Surcharges）

- 車馬費：依地區或距離
- 樓層費：無電梯每層加價
- 保護工程：地板/家具防護
- 拆除清運：舊件拆除與清運

---

### 3. 各類別公式模板（可直接實作）

#### A 扶手（以米計價）

```text
length_m      = Σ各段長度(cm) / 100
material      = 扶手單價(元/米) * length_m
labor         = 基本施工費
                + length_m * 每米工資
                + 轉角數 * 每轉角加價
                + 材質難度加成
subtotal_item = material + labor + 配件(端頭/壁座)
```

關鍵欄位：`length_m`、轉角數、牆面材質、是否戶外。

#### B 坡道（座/㎡）

模式 1：組件式（以「座」計）

```text
subtotal_item = 基礎價(一座)
                + 加長加寬費
                + 防滑/防鏽等級差價
                + 安裝費
```

模式 2：面積式（以 ㎡ 計）

```text
area_m2       = 長(m) * 寬(m)
material      = 坡道板單價(元/㎡) * area_m2
labor         = 基本施工
                + 室外加成
                + 排水/固定方式加成
subtotal_item = material + labor
```

關鍵欄位：落差 H、可用長度 L、寬 W、室內外/淋雨、固定方式。

#### C 樓梯止滑（以階計）

```text
material      = 止滑條單價(元/階) * 階數
labor         = 基本施工費
                + 階數 * 每階工資
                + (若破損) * 修補費
subtotal_item = material + labor
```

關鍵欄位：階數、踏面材質、破損程度、是否夜間/假日。

#### D 浴廁無障礙（套餐 + 加項）

```text
package_price = 基礎套餐價格  ; (例如 扶手*2 + 止滑 + 基本安裝)
extras        = Σ(浴椅 / 額外扶手 / 門檻處理 ... )
subtotal_item = package_price
                + extras
                + 牆面材質難度加成
```

關鍵欄位：是否乾濕分離、牆面材質、需求多選、空間尺寸。

---

## 關主審核規則（門檻 + 多關卡）

可實作成一張 `approval_rules` 設定表，欄位建議：

- `min_total_amount`（金額門檻 A）
- `max_gross_margin_rate`（毛利門檻 B）
- `min_discount_rate`（折扣門檻 C）
- `require_approval_on_custom_item`（客製/非標準套餐是否必審）
- `require_approval_on_special_flag`（有特殊施工標記是否必審）
- `flow_type`（single / double）

### 1. 送審觸發條件（任一符合即送審）

- `total >= 金額門檻_A`
- `gross_margin_rate <= 毛利門檻_B`
- 存在特殊施工標記（牆面不可鑽、需拆除、戶外高風險）
- 折扣 ≥ 折扣門檻_C
- 有非標準套餐/客製項目

### 2. 審核流程型態

**方案 1：單關卡**

- 估價人員 → 關主（營運/主管）

**方案 2：雙關卡**

- 估價人員 → 營運關主（合理性/可行性）→ 財務關主（毛利/折扣/付款條件）

可在 `approval_rules` 中儲存每一關的角色/群組。

### 3. 關主輸出欄位（DB 建議）

在 `quote_approvals`（或 `quotes` 上）紀錄：

- `approve_result`: `approved | need_more_info | reprice`
- `approve_reason`: 關主填寫原因（必填）
- `required_actions`: JSON 多選（缺照片/缺尺寸/材質不明/需場勘…）
- `approved_by`: 使用者 id
- `approved_at`: 時間

**關聯狀態更新：**

- `approved` → 發送報價 + 案件狀態改為「已報價待預定」
- `need_more_info` → 案件狀態改為「待補資料」+ 發補件訊息
- `reprice` → 案件狀態改為「報價中」+ 指派回估價人員

