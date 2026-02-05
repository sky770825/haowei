export type FieldType =
  | "text"
  | "textarea"
  | "number"
  | "select"
  | "multi-select"
  | "boolean"
  | "photo";

export type CategoryKey = "A_HANDRAIL" | "B_RAMP" | "C_STAIRS" | "D_BATH" | "E_THRESHOLD";

export interface FieldOption {
  value: string;
  label: string;
}

export interface FieldSpec {
  /** 前端顯示用標題 */
  label: string;
  /** 唯一欄位 key，用於 API / DB / 驗證 */
  key: string;
  type: FieldType;
  required: boolean;
  /** 文字說明或提示 */
  helpText?: string;
  /** 適用分類（不填代表共用） */
  categories?: CategoryKey[];
  /** 下拉/多選項目 */
  options?: FieldOption[];
  /** 最小數量（例如照片至少 2 張） */
  minCount?: number;
}

/** 1.1 共用必填欄位（所有類別都要） */
export const commonRequiredFields: FieldSpec[] = [
  {
    label: "客戶姓名",
    key: "customer_name",
    type: "text",
    required: true,
  },
  {
    label: "稱呼",
    key: "customer_title",
    type: "text",
    required: false,
    helpText: "先生/小姐/爸/媽…（選填）",
  },
  {
    label: "電話",
    key: "phone",
    type: "text",
    required: true,
  },
  {
    label: "LINE userId",
    key: "line_user_id",
    type: "text",
    required: false,
    helpText: "由系統從 LINE Webhook 帶入",
  },
  {
    label: "縣市",
    key: "city",
    type: "text",
    required: true,
  },
  {
    label: "區",
    key: "district",
    type: "text",
    required: true,
  },
  {
    label: "詳細地址",
    key: "address_detail",
    type: "textarea",
    required: true,
    helpText: "至少到路段/巷弄，方便估距離與車馬費",
  },
  {
    label: "樓層",
    key: "floor",
    type: "text",
    required: true,
    helpText: "例如：5F/5F-1",
  },
  {
    label: "有無電梯",
    key: "has_elevator",
    type: "boolean",
    required: true,
  },
  {
    label: "希望施作日期區間",
    key: "desired_date_range",
    type: "text",
    required: true,
  },
  {
    label: "是否可平日施作",
    key: "weekday_ok",
    type: "boolean",
    required: true,
  },
  {
    label: "現場全景照片",
    key: "photo_overview",
    type: "photo",
    required: true,
    minCount: 1,
  },
  {
    label: "施作位置近照",
    key: "photo_closeup",
    type: "photo",
    required: true,
    minCount: 1,
  },
  {
    label: "主要需求",
    key: "main_purpose",
    type: "select",
    required: true,
    options: [
      { value: "safety", label: "安全" },
      { value: "accessibility", label: "無障礙" },
      { value: "repair", label: "修繕" },
      { value: "flow", label: "改善動線" },
      { value: "other", label: "其他" },
    ],
  },
  {
    label: "牆面材質/是否可鑽孔",
    key: "wall_drillable",
    type: "multi-select",
    required: false,
    helpText: "若已知可先勾選，缺資料可進待補",
    options: [
      { value: "rc", label: "RC" },
      { value: "brick", label: "磚牆" },
      { value: "lightwall", label: "輕隔間" },
      { value: "tile", label: "磁磚" },
      { value: "unknown", label: "不確定" },
    ],
  },
  {
    label: "是否需保護施工（地板/家具）",
    key: "need_protection",
    type: "boolean",
    required: false,
  },
  {
    label: "聯繫偏好",
    key: "contact_pref",
    type: "select",
    required: true,
    options: [
      { value: "self_quote", label: "自助報價" },
      { value: "human", label: "真人回覆" },
    ],
  },
];

/** 類別 A：扶手（走道/浴廁/樓梯旁） */
export const categoryAFields: FieldSpec[] = [
  {
    label: "安裝位置",
    key: "handrail_location",
    type: "select",
    required: true,
    options: [
      { value: "bath", label: "浴廁" },
      { value: "corridor", label: "走道" },
      { value: "bedside", label: "床邊" },
      { value: "stairs", label: "樓梯旁" },
      { value: "outdoor", label: "戶外" },
    ],
  },
  {
    label: "總長度 (cm)",
    key: "handrail_total_length_cm",
    type: "number",
    required: true,
  },
  {
    label: "段數",
    key: "handrail_segments",
    type: "number",
    required: true,
    helpText: "直線可填 1，有轉折則填多段",
  },
  {
    label: "各段長度說明",
    key: "handrail_segment_lengths",
    type: "textarea",
    required: false,
    helpText: "例如：120/80/60 cm",
  },
  {
    label: "高度需求",
    key: "handrail_height_mode",
    type: "select",
    required: true,
    options: [
      { value: "standard", label: "標準" },
      { value: "custom", label: "客製" },
    ],
  },
  {
    label: "客製高度 (cm)",
    key: "handrail_custom_height_cm",
    type: "number",
    required: false,
    helpText: "當選擇客製高度時必填",
  },
  {
    label: "固定面",
    key: "handrail_mount",
    type: "multi-select",
    required: true,
    options: [
      { value: "wall", label: "牆面" },
      { value: "floor", label: "地面" },
      { value: "both", label: "牆面+地面" },
    ],
  },
  {
    label: "牆面材質",
    key: "handrail_wall_material",
    type: "select",
    required: true,
    options: [
      { value: "rc", label: "RC" },
      { value: "brick", label: "磚牆" },
      { value: "lightwall", label: "輕隔間" },
      { value: "tile", label: "磁磚" },
      { value: "other", label: "其他/不確定" },
    ],
  },
  {
    label: "轉角",
    key: "handrail_corners",
    type: "select",
    required: true,
    options: [
      { value: "none", label: "無" },
      { value: "90", label: "90 度" },
      { value: "multi", label: "多轉角" },
    ],
  },
  {
    label: "多轉角照片",
    key: "handrail_corner_photos",
    type: "photo",
    required: false,
    minCount: 1,
  },
  {
    label: "使用者狀況",
    key: "user_profile",
    type: "multi-select",
    required: false,
    options: [
      { value: "elderly", label: "長者" },
      { value: "rehab", label: "復健" },
      { value: "wheelchair", label: "輪椅" },
      { value: "other", label: "其他" },
    ],
  },
  {
    label: "安裝牆面近照",
    key: "handrail_wall_photo",
    type: "photo",
    required: true,
    minCount: 1,
  },
  {
    label: "全景（含動線）",
    key: "handrail_overview_photo",
    type: "photo",
    required: true,
    minCount: 1,
  },
];

/** 類別 B：坡道（門檻/玄關/室內外落差） */
export const categoryBFields: FieldSpec[] = [
  {
    label: "落差高度 H(cm)",
    key: "ramp_height_cm",
    type: "number",
    required: true,
  },
  {
    label: "可用水平長度 L(cm)",
    key: "ramp_length_cm",
    type: "number",
    required: true,
  },
  {
    label: "入口淨寬 W(cm)",
    key: "ramp_width_cm",
    type: "number",
    required: true,
  },
  {
    label: "坡道用途",
    key: "ramp_usage",
    type: "multi-select",
    required: true,
    options: [
      { value: "wheelchair", label: "輪椅" },
      { value: "walker", label: "助行器" },
      { value: "cart", label: "推車" },
      { value: "general", label: "一般" },
    ],
  },
  {
    label: "坡道位置",
    key: "ramp_location",
    type: "select",
    required: true,
    options: [
      { value: "indoor", label: "室內" },
      { value: "outdoor", label: "室外" },
    ],
  },
  {
    label: "是否會淋雨",
    key: "ramp_rain_exposed",
    type: "boolean",
    required: true,
  },
  {
    label: "地面材質",
    key: "ramp_floor_material",
    type: "select",
    required: true,
    options: [
      { value: "tile", label: "磁磚" },
      { value: "concrete", label: "水泥" },
      { value: "wood", label: "木地板" },
      { value: "other", label: "其他" },
    ],
  },
  {
    label: "落差正面+側面照片",
    key: "ramp_diff_photos",
    type: "photo",
    required: true,
    minCount: 2,
  },
  {
    label: "可用長度全景",
    key: "ramp_overview_photos",
    type: "photo",
    required: true,
    minCount: 1,
  },
];

/** 類別 C：樓梯改善（止滑/踏面/扶手增設/坡化） */
export const categoryCFields: FieldSpec[] = [
  {
    label: "樓梯型式",
    key: "stair_type",
    type: "select",
    required: true,
    options: [
      { value: "straight", label: "直梯" },
      { value: "turn", label: "轉折" },
      { value: "spiral", label: "螺旋" },
      { value: "irregular", label: "不規則" },
    ],
  },
  {
    label: "階數",
    key: "stair_steps",
    type: "number",
    required: true,
  },
  {
    label: "踏面深 D(cm)",
    key: "stair_tread_depth_cm",
    type: "number",
    required: true,
  },
  {
    label: "階高 R(cm)",
    key: "stair_riser_height_cm",
    type: "number",
    required: true,
  },
  {
    label: "寬度 W(cm)",
    key: "stair_width_cm",
    type: "number",
    required: true,
  },
  {
    label: "既有扶手",
    key: "stair_handrail_existing",
    type: "select",
    required: true,
    options: [
      { value: "none", label: "無" },
      { value: "single", label: "單側" },
      { value: "double", label: "雙側" },
    ],
  },
  {
    label: "施作需求",
    key: "stair_needs",
    type: "multi-select",
    required: true,
    options: [
      { value: "anti_slip", label: "止滑" },
      { value: "add_handrail", label: "增設扶手" },
      { value: "tread_repair", label: "踏面修補" },
      { value: "lighting", label: "照明改善" },
    ],
  },
  {
    label: "由上往下全景",
    key: "stair_photo_top",
    type: "photo",
    required: true,
    minCount: 1,
  },
  {
    label: "由下往上全景",
    key: "stair_photo_bottom",
    type: "photo",
    required: true,
    minCount: 1,
  },
  {
    label: "階邊近照",
    key: "stair_edge_photo",
    type: "photo",
    required: true,
    minCount: 1,
  },
];

/** 類別 D：浴廁無障礙（扶手/浴椅/防滑/門檻處理） */
export const categoryDFields: FieldSpec[] = [
  {
    label: "浴廁型式",
    key: "bath_type",
    type: "select",
    required: true,
    options: [
      { value: "dry_wet", label: "乾濕分離" },
      { value: "non_dry_wet", label: "非乾濕分離" },
    ],
  },
  {
    label: "空間尺寸（長×寬 cm）",
    key: "bath_size",
    type: "text",
    required: true,
  },
  {
    label: "安裝位置",
    key: "bath_locations",
    type: "multi-select",
    required: true,
    options: [
      { value: "toilet", label: "馬桶旁" },
      { value: "shower", label: "淋浴區" },
      { value: "sink", label: "洗手台旁" },
    ],
  },
  {
    label: "牆面材質",
    key: "bath_wall_material",
    type: "select",
    required: true,
    options: [
      { value: "tile", label: "磁磚" },
      { value: "rc", label: "RC" },
      { value: "lightwall", label: "輕隔間" },
      { value: "other", label: "其他/不確定" },
    ],
  },
  {
    label: "需求項",
    key: "bath_needs",
    type: "multi-select",
    required: true,
    options: [
      { value: "handrail", label: "扶手" },
      { value: "shower_chair", label: "浴椅" },
      { value: "anti_slip", label: "止滑" },
      { value: "threshold", label: "門檻處理" },
    ],
  },
  {
    label: "馬桶區全景",
    key: "bath_toilet_photo",
    type: "photo",
    required: true,
    minCount: 1,
  },
  {
    label: "淋浴區全景",
    key: "bath_shower_photo",
    type: "photo",
    required: true,
    minCount: 1,
  },
  {
    label: "牆面近照",
    key: "bath_wall_closeup_photo",
    type: "photo",
    required: true,
    minCount: 1,
  },
];

/** 類別 E：門檻/出入口改善（門檻斜坡/門寬調整/把手） */
export const categoryEFields: FieldSpec[] = [
  {
    label: "門檻高度 H(cm)",
    key: "threshold_height_cm",
    type: "number",
    required: true,
  },
  {
    label: "門寬 W(cm)",
    key: "door_width_cm",
    type: "number",
    required: true,
  },
  {
    label: "門型",
    key: "door_type",
    type: "select",
    required: true,
    options: [
      { value: "inward", label: "內開" },
      { value: "outward", label: "外開" },
      { value: "sliding", label: "拉門" },
    ],
  },
  {
    label: "輪椅是否需通行",
    key: "wheelchair_required",
    type: "boolean",
    required: true,
  },
  {
    label: "門檻側面高度照",
    key: "threshold_side_photo",
    type: "photo",
    required: true,
    minCount: 1,
  },
  {
    label: "門口全景",
    key: "door_overview_photo",
    type: "photo",
    required: true,
    minCount: 1,
  },
];

export const serviceCategoryConfig: Record<CategoryKey, { label: string; fields: FieldSpec[] }> = {
  A_HANDRAIL: {
    label: "扶手（走道/浴廁/樓梯旁）",
    fields: [...commonRequiredFields, ...categoryAFields],
  },
  B_RAMP: {
    label: "坡道（門檻/玄關/室內外落差）",
    fields: [...commonRequiredFields, ...categoryBFields],
  },
  C_STAIRS: {
    label: "樓梯改善（止滑/踏面/扶手增設/坡化）",
    fields: [...commonRequiredFields, ...categoryCFields],
  },
  D_BATH: {
    label: "浴廁無障礙（扶手/浴椅/防滑/門檻處理）",
    fields: [...commonRequiredFields, ...categoryDFields],
  },
  E_THRESHOLD: {
    label: "門檻/出入口改善（門檻斜坡/門寬調整/把手）",
    fields: [...commonRequiredFields, ...categoryEFields],
  },
};

