// Mock Data for the entire application
// These will be replaced with actual API calls

export interface Customer {
  id: string;
  name: string;
  phone: string;
  email: string;
  address: string;
  tags: string[];
  notes: string;
  createdAt: string;
}

export interface QuoteItem {
  id: string;
  name: string;
  unit: string;
  quantity: number;
  unitPrice: number;
  total: number;
}

export interface Quote {
  id: string;
  customerId: string;
  customerName: string;
  items: QuoteItem[];
  subtotal: number;
  discount: number;
  total: number;
  status: 'draft' | 'pending' | 'approved' | 'rejected';
  createdAt: string;
  validUntil: string;
}

export interface Order {
  id: string;
  quoteId: string;
  customerId: string;
  customerName: string;
  address: string;
  total: number;
  paidAmount: number;
  status: 'new' | 'confirmed' | 'inProgress' | 'completed' | 'cancelled';
  paymentStatus: 'unpaid' | 'partial' | 'paid';
  stages: OrderStage[];
  createdAt: string;
}

export interface OrderStage {
  id: string;
  name: string;
  status: 'pending' | 'inProgress' | 'completed';
  startDate?: string;
  endDate?: string;
}

export interface WorkOrder {
  id: string;
  orderId: string;
  customerName: string;
  address: string;
  description: string;
  assignee: string;
  status: 'scheduled' | 'dispatched' | 'onSite' | 'done';
  scheduledDate: string;
  scheduledTime: string;
}

export interface InventoryItem {
  id: string;
  name: string;
  sku: string;
  category: string;
  quantity: number;
  minStock: number;
  unit: string;
  unitCost: number;
  status: 'inStock' | 'lowStock' | 'outOfStock';
}

export interface Payment {
  id: string;
  orderId: string;
  customerName: string;
  amount: number;
  method: string;
  status: 'pending' | 'received' | 'confirmed';
  dueDate: string;
  paidDate?: string;
}

export interface Booking {
  id: string;
  customerName: string;
  phone: string;
  address: string;
  date: string;
  timeSlot: string;
  description: string;
  status: 'pending' | 'confirmed' | 'completed' | 'cancelled';
}

// Mock Customers
export const mockCustomers: Customer[] = [
  {
    id: 'C001',
    name: '王小明',
    phone: '0912-345-678',
    email: 'wang@email.com',
    address: '台北市大安區忠孝東路四段100號',
    tags: ['VIP', '老客戶'],
    notes: '偏好現代風格',
    createdAt: '2024-01-15',
  },
  {
    id: 'C002',
    name: '李美玲',
    phone: '0923-456-789',
    email: 'lee@email.com',
    address: '新北市板橋區文化路一段50號',
    tags: ['新客戶'],
    notes: '需要無障礙改裝',
    createdAt: '2024-03-20',
  },
  {
    id: 'C003',
    name: '張大偉',
    phone: '0934-567-890',
    email: 'chang@email.com',
    address: '台北市信義區松仁路32號',
    tags: ['企業客戶'],
    notes: '連鎖安養中心',
    createdAt: '2024-02-10',
  },
];

// Mock Quotes
export const mockQuotes: Quote[] = [
  {
    id: 'Q001',
    customerId: 'C001',
    customerName: '王小明',
    items: [
      { id: 'I1', name: '浴室扶手安裝', unit: '支', quantity: 4, unitPrice: 2500, total: 10000 },
      { id: 'I2', name: '防滑地磚更換', unit: '坪', quantity: 3, unitPrice: 8000, total: 24000 },
    ],
    subtotal: 34000,
    discount: 2000,
    total: 32000,
    status: 'approved',
    createdAt: '2024-06-01',
    validUntil: '2024-07-01',
  },
  {
    id: 'Q002',
    customerId: 'C002',
    customerName: '李美玲',
    items: [
      { id: 'I1', name: '斜坡道施作', unit: '座', quantity: 1, unitPrice: 45000, total: 45000 },
      { id: 'I2', name: '門加寬工程', unit: '扇', quantity: 3, unitPrice: 12000, total: 36000 },
    ],
    subtotal: 81000,
    discount: 5000,
    total: 76000,
    status: 'pending',
    createdAt: '2024-06-10',
    validUntil: '2024-07-10',
  },
];

// Mock Orders
export const mockOrders: Order[] = [
  {
    id: 'O001',
    quoteId: 'Q001',
    customerId: 'C001',
    customerName: '王小明',
    address: '台北市大安區忠孝東路四段100號',
    total: 32000,
    paidAmount: 16000,
    status: 'inProgress',
    paymentStatus: 'partial',
    stages: [
      { id: 'S1', name: '材料採購', status: 'completed' },
      { id: 'S2', name: '現場施工', status: 'inProgress' },
      { id: 'S3', name: '清潔驗收', status: 'pending' },
    ],
    createdAt: '2024-06-05',
  },
];

// Mock Work Orders
export const mockWorkOrders: WorkOrder[] = [
  {
    id: 'W001',
    orderId: 'O001',
    customerName: '王小明',
    address: '台北市大安區忠孝東路四段100號',
    description: '浴室扶手安裝 + 防滑地磚',
    assignee: '陳師傅',
    status: 'onSite',
    scheduledDate: '2024-06-20',
    scheduledTime: '09:00',
  },
  {
    id: 'W002',
    orderId: 'O001',
    customerName: '王小明',
    address: '台北市大安區忠孝東路四段100號',
    description: '最終驗收與清潔',
    assignee: '林師傅',
    status: 'scheduled',
    scheduledDate: '2024-06-25',
    scheduledTime: '14:00',
  },
];

// Mock Inventory
export const mockInventory: InventoryItem[] = [
  {
    id: 'INV001',
    name: '不鏽鋼扶手 60cm',
    sku: 'HB-SS-60',
    category: '扶手',
    quantity: 25,
    minStock: 10,
    unit: '支',
    unitCost: 800,
    status: 'inStock',
  },
  {
    id: 'INV002',
    name: '防滑地磚 30x30',
    sku: 'FT-NS-30',
    category: '地磚',
    quantity: 8,
    minStock: 20,
    unit: '片',
    unitCost: 150,
    status: 'lowStock',
  },
  {
    id: 'INV003',
    name: '感應夜燈',
    sku: 'LT-SN-01',
    category: '照明',
    quantity: 0,
    minStock: 5,
    unit: '個',
    unitCost: 450,
    status: 'outOfStock',
  },
];

// Mock Payments
export const mockPayments: Payment[] = [
  {
    id: 'P001',
    orderId: 'O001',
    customerName: '王小明',
    amount: 16000,
    method: '銀行轉帳',
    status: 'confirmed',
    dueDate: '2024-06-05',
    paidDate: '2024-06-04',
  },
  {
    id: 'P002',
    orderId: 'O001',
    customerName: '王小明',
    amount: 16000,
    method: '待收款',
    status: 'pending',
    dueDate: '2024-06-30',
  },
];

// Mock Bookings
export const mockBookings: Booking[] = [
  {
    id: 'B001',
    customerName: '陳先生',
    phone: '0945-678-901',
    address: '台北市中山區南京東路二段88號',
    date: '2024-06-22',
    timeSlot: '10:00-12:00',
    description: '浴室無障礙改裝諮詢',
    status: 'confirmed',
  },
  {
    id: 'B002',
    customerName: '林小姐',
    phone: '0956-789-012',
    address: '新北市新店區中正路200號',
    date: '2024-06-23',
    timeSlot: '14:00-16:00',
    description: '全屋適老化評估',
    status: 'pending',
  },
];

// Service Types for Quote Calculator
export const serviceTypes = [
  { id: 'handrail', name: '扶手安裝', unit: '支', basePrice: 2500 },
  { id: 'ramp', name: '斜坡道', unit: '座', basePrice: 45000 },
  { id: 'doorWiden', name: '門加寬', unit: '扇', basePrice: 12000 },
  { id: 'antiSlipFloor', name: '防滑地磚', unit: '坪', basePrice: 8000 },
  { id: 'walkInTub', name: '步入式浴缸', unit: '座', basePrice: 85000 },
  { id: 'showerSeat', name: '淋浴座椅', unit: '座', basePrice: 6000 },
  { id: 'nightLight', name: '感應夜燈', unit: '組', basePrice: 1500 },
  { id: 'toilet', name: '馬桶加高', unit: '座', basePrice: 15000 },
];

// Time slots for booking
export const timeSlots = [
  '09:00-11:00',
  '10:00-12:00',
  '14:00-16:00',
  '15:00-17:00',
];

// FAQ Data
export const faqData = [
  {
    question: '服務範圍涵蓋哪些地區？',
    answer: '我們目前服務範圍涵蓋大台北地區（台北市、新北市）。其他地區請來電洽詢。',
  },
  {
    question: '評估丈量是否收費？',
    answer: '首次到府評估完全免費，我們的專業顧問會詳細了解您的需求並提供建議方案。',
  },
  {
    question: '施工期間需要搬離嗎？',
    answer: '大部分工程不需要搬離，我們會分區施工並做好防護措施，盡量減少對日常生活的影響。',
  },
  {
    question: '有提供保固嗎？',
    answer: '所有工程均提供一年免費保固，部分設備（如電動設施）則依原廠保固為準。',
  },
  {
    question: '可以申請政府補助嗎？',
    answer: '符合資格者可申請長照2.0居家無障礙環境改善補助，我們可協助您準備相關文件。',
  },
];

// Case Studies
export const caseStudies = [
  {
    id: 1,
    title: '大安區王宅 - 全屋適老化改造',
    description: '為行動不便的長輩打造安全舒適的居家環境，包含浴室改裝、動線優化等。',
    image: 'https://images.unsplash.com/photo-1600566753086-00f18fb6b3ea?w=400',
    tags: ['浴室改裝', '扶手安裝', '防滑地磚'],
  },
  {
    id: 2,
    title: '板橋區李宅 - 無障礙浴室',
    description: '將傳統浴缸改為無障礙淋浴間，加裝安全扶手與防滑設施。',
    image: 'https://images.unsplash.com/photo-1552321554-5fefe8c9ef14?w=400',
    tags: ['步入式淋浴', '安全扶手'],
  },
  {
    id: 3,
    title: '信義區張宅 - 輪椅友善改造',
    description: '門框加寬、斜坡道施作，讓輪椅使用者能自在進出每個房間。',
    image: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=400',
    tags: ['門加寬', '斜坡道', '無障礙'],
  },
];

// Process Steps
export const processSteps = [
  {
    step: 1,
    title: '免費諮詢',
    description: '線上預約或來電，專人了解您的需求',
    icon: 'MessageCircle',
  },
  {
    step: 2,
    title: '到府評估',
    description: '專業團隊實地勘查，提供最佳方案',
    icon: 'Home',
  },
  {
    step: 3,
    title: '報價確認',
    description: '透明報價，確認後簽約排程',
    icon: 'FileText',
  },
  {
    step: 4,
    title: '專業施工',
    description: '經驗豐富的師傅進場施作',
    icon: 'Wrench',
  },
  {
    step: 5,
    title: '驗收交付',
    description: '完工驗收，提供保固服務',
    icon: 'CheckCircle',
  },
];
