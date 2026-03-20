export interface TechnicalSpec {
  property: string;
  value: string;
}

export interface Material {
  id: string;
  name: string; // Tên Vật tư (Tiếng Việt)
  nameEn?: string; // Tên Vật tư (Tiếng Anh)
  code: string; // Mã nội bộ (PhuMyTPC)
  originalMaterialCode?: string; // The user-proposed code, if this is a placeholder
  evnCode?: string; // Mã Vật tư (EVN eCat)
  partNo: string; // Part Number / Mã hàng (PN)
  serialNumber?: string; // Số serial (SN)
  managementType: "Batch" | "Serial"; // Quản lý theo Serial/IMEI (Checkbox)
  category: string;
  unit: string; // Đơn vị tính
  status: "Mới" | "Cũ nhưng dùng được" | "Hư hỏng" | "Hư hỏng không thể sửa chữa" | "Thanh lý" | "Chờ định danh";
  description?: string; // Ghi chú
  stock: number;
  manufacturer?: string; // Nhà sản xuất / Hãng
  origin?: string; // Xuất xứ thực tế
  minStock?: number; // Tồn kho Tối thiểu
  maxStock?: number; // Tồn kho Tối đa
  technicalSpecs?: TechnicalSpec[];
  
  // for goods history & lifecycle
  location?: string;
  stockAge?: string; // Tuổi tồn
  supplierWarranty?: string; // Bảo hành của NCC
  serviceWarranty?: string; // Bảo hành dịch vụ của NCC
  chassisPn?: string;
  chassisSn?: string;
  originAsPerCustomer?: string;
  originOnDocs?: string;
  warrantyCount?: number; // Số lần bảo hành/sửa chữa
  lifespan?: string; // Tuổi thọ tài sản
}

export interface GoodsHistorySubEvent {
  step: number;
  title: string;
  actor: string;
  timestamp: string;
  refId?: string;
}

export interface GoodsHistoryEvent {
  id: string;
  type: 'inbound-po' | 'outbound-customer' | 'inbound-rma' | 'outbound-rma' | 'outbound-warranty-return';
  title: string;
  timestamp: string;
  subEvents: GoodsHistorySubEvent[];
}

export interface InventoryLog {
  id: string;
  materialId: string;
  materialName: string;
  quantity: number;
  type: "inbound" | "outbound";
  date: string; // ISO 8601 string format
  actor: string; // Could be supplier or department
}

export interface WarehouseItem {
  materialId: string;
  materialCode: string;
  materialName: string;
  quantity: number;
  unit: string;
  batchSerial: string;
}

export interface WarehouseLocation {
  id: string;
  warehouse: string; // Tên kho (e.g., Kho chính Phú Mỹ, Kho Vĩnh Tân)
  area: string; // Khu vực/Block (e.g., A, B, C)
  aisle?: string; // Dãy (e.g., 01, 02)
  rack?: string; // Kệ
  level?: string; // Tầng
  code: string; // Mã vị trí (auto-generated: PM1-A-01-R01-L01)
  name: string; // Tên/Mô tả vị trí
  type: string; // Loại lưu trữ (Kệ, Sàn)
  status: "Active" | "Full" | "Maintenance" | "Inactive";
  barcode?: string;
  maxWeight?: number;
  dimensions?: string;
  items?: WarehouseItem[];
}

export interface ContactPerson {
  id: string;
  name: string;
  position: string;
  email: string;
  phone: string;
}

export interface Supplier {
  id: string;
  code: string;
  taxCode: string;
  name: string;
  address: string;
  country: string;
  type: string;
  paymentTerm: string;
  currency: string;
  status: "Active" | "Inactive" | "Chờ định danh";
  contacts: ContactPerson[];
}

export interface MaterialRequestItem {
  id: string;
  materialId?: string;
  materialCode: string;
  materialName: string;
  partNumber: string;
  unit: string;
  requestedQuantity: number;
  stock: number;
  notes?: string;
}

export interface MaterialRequest {
  id: string; // Mã Phiếu
  requesterName: string;
  requesterDept: string; // Đơn vị sử dụng
  reason: string; // Lý do / Mục đích
  requestDate: string; // Ngày yêu cầu (ISO 8601 string)
  workOrder?: string; // Mã WO/Công trình
  priority: "Khẩn cấp" | "Bình thường";
  status: "Mới" | "Chờ duyệt" | "Đã duyệt" | "Từ chối" | "Hoàn thành" | "Đã hủy" | "Đang mua sắm";
  approver?: string; // Người duyệt kỹ thuật
  items: MaterialRequestItem[];
  step: number;
  rejectionReason?: string;
}

export interface PurchaseRequestItem {
  id: string;
  materialId?: string;
  materialRequestId?: string;
  materialRequestItemId?: string;
  materialCode: string;
  originalMaterialCode?: string;
  name: string;
  partNumber: string;
  unit: string;
  quantity: number;
  estimatedPrice: number;
  suggestedSupplier: string;
}

export interface PurchaseRequest {
  id: string; // MÃ PR
  requestDate: string;
  requesterName: string; 
  requesterDept: string; 
  description: string; // NỘI DUNG / Diễn giải mua sắm
  source: 'Trong nước' | 'Nhập khẩu'; // NGUỒN GỐC
  fundingSource: string; // Nguồn vốn
  totalAmount: number; // TỔNG TIỀN
  status: 'Mới' | 'Chờ duyệt' | 'Đã duyệt' | 'Từ chối' | 'Hoàn thành' | 'Đã hủy'; // TRẠNG THÁI
  items: PurchaseRequestItem[];
  step: number;
  rejectionReason?: string;
}

export interface BiddingItem {
  id: string;
  name: string;
  unit: string;
  quantity: number;
  amount: number;
}

export interface BiddingResult {
  winner: string;
  winningPrice: number;
  technicalScore: string;
  negotiationStatus: string;
}

export interface BiddingPackage {
  id: string; // Mã gói
  name: string; // Tên gói thầu
  purchaseRequestId: string; // Căn cứ PR
  estimatedPrice: number; // Giá dự toán
  method: 'Đấu thầu rộng rãi' | 'Chỉ định thầu' | 'Chào hàng cạnh tranh'; // Hình thức
  status: 'Đang mời thầu' | 'Đã mở thầu' | 'Đang chấm thầu' | 'Hoàn thành' | 'Đã hủy'; // Trạng thái
  step: number;
  openingDate?: string; // Ngày mở thầu
  closingDate?: string; // Ngày đóng thầu
  items?: BiddingItem[]; // Phạm vi cung cấp
  result?: BiddingResult; // Kết quả lựa chọn
}
export interface OutboundVoucherPick {
  location: string;
  quantity: number;
  serial: string;
}
export interface OutboundVoucherItem {
  id: string;
  materialId?: string;
  materialCode: string;
  materialName: string;
  unit: string;
  managementType: "Batch" | "Serial";
  requestedQuantity: number;
  issuedQuantity: number;
  pickLocationSuggestion: string;
  actualSerial: string;
  pickLocations?: OutboundVoucherPick[];
}

export interface OutboundVoucher {
  id: string;
  purpose: 'Cấp O&M' | 'Khẩn cấp' | 'Cho mượn' | 'Đi Sửa chữa';
  materialRequestId: string;
  department: string;
  receiverName: string;
  reason: string;
  status: 'Đã xuất' | 'Chờ xuất' | 'Đã hủy' | 'Đang soạn hàng';
  step: number;
  issueDate: string;
  items?: OutboundVoucherItem[];
}


export interface InboundReceiptItem {
  id: string;
  materialCode: string;
  materialName: string;
  unit: string;
  managementType: "Batch" | "Serial";
  orderedQuantity: number;
  receivedQuantity: number;
  receivingQuantity: number;
  serialBatch: string;
  location?: string;
  putAwayLocations?: { location: string; quantity: number }[];
  kcs: boolean;
  kcsResult?: "passed" | "failed"; // Legacy, to be deprecated
  kcsNotes?: string; // Legacy, to be deprecated
  kcsPassedQty?: number;
  kcsFailedQty?: number;
  kcsFailedNotes?: string;
}

export interface InboundReceiptDocument {
  id: string;
  type: string;
  fileName: string;
  dataUrl?: string;
  kcsResult?: "passed" | "failed";
  kcsNotes?: string;
}

export interface InboundReceipt {
  id: string; // SỐ PHIẾU
  inboundType: 'Theo PO' | 'Sau Sửa chữa' | 'Hàng Mượn' | 'Hoàn trả'; // LOẠI NHẬP
  reference: string; // THAM CHIẾU
  inboundDate: string; // NGÀY NHẬP
  partner: string; // ĐỐI TÁC
  status: 'Mới' | 'Chờ duyệt' | 'Đã duyệt' | 'Từ chối' | 'KCS & Hồ sơ' | 'Chờ xếp hàng' | 'Hoàn thành' | 'Đã hủy'; // TRẠNG THÁI
  step: number;
  items?: InboundReceiptItem[];
  documents?: InboundReceiptDocument[];
  rejectionReason?: string;
}


export interface StockTakeResult {
    id: string;
    materialId: string;
    materialCode: string;
    materialName: string;
    location: string;
    bookQuantity: number;
    actualQuantity: number;
    notes?: string;
}

export interface StockTake {
  id: string; // MÃ SỐ
  name: string; // TÊN/THAM CHIẾU
  date: string; // THÔNG TIN (Date)
  status: 'Đã hoàn thành' | 'Đang tiến hành' | 'Đã hủy'; // TRẠNG THÁI
  area: 'Toàn bộ' | 'Khu A' | 'Khu B' | 'Kho Lạnh';
  leader: string;
  results?: StockTakeResult[];
}

export interface User {
  id: string;
  employeeCode: string; // MÃ NV
  name: string; // HỌ TÊN
  email: string;
  phone?: string;
  department: string; // PHÒNG BAN
  role: string; // VAI TRÒ
  status: 'Active' | 'Inactive'; // TRẠNG THÁI
}

export interface RolePermission {
  feature: string;
  view: boolean;
  create: boolean;
  edit: boolean;
  delete: boolean;
  approve: boolean;
}

export interface Role {
  id: string;
  name: string;
  description: string;
  userCount: number;
  permissions: {
    [group: string]: RolePermission[];
  };
}

export interface ActivityLog {
  id: string;
  timestamp: string; // ISO 8601
  user: {
    name: string;
    avatarUrl?: string;
  };
  action: 'Tạo' | 'Cập nhật' | 'Xóa' | 'Đăng nhập' | 'Duyệt' | 'Xuất file';
  target: {
    type: string; // e.g., "Yêu cầu Vật tư", "Phiếu nhập kho"
    id: string; // e.g., "YCVT-2025-001", "PNK-2025-003"
  };
  details: string;
}

export interface MasterDataItem {
  id: string;
  code: string;
  name: string;
}

export interface MasterDataCategory {
  id: string;
  name: string;
  description: string;
  items: MasterDataItem[];
}

export interface InboundEntry {
  id: string;
  materialId: string;
  supplierId: string;
  quantity: number;
  receiptDate: string; // ISO date string
  batchNumber?: string;
  expirationDate?: string;
  notes?: string;
  receivedByUserId: string;
}

export interface OutboundEntry {
  id: string;
  materialId: string;
  departmentId: string;
  quantity: number;
  issueDate: string; // ISO date string
  purpose: string;
  notes?: string;
  issuedByUserId: string;
}

export interface RepairItem {
  id: string;
  materialCode: string;
  materialName: string;
  serialNumber: string;
  supplier: string;
  sentDate: string;
  expectedReturnDate: string;
  status: "Chờ gửi đi" | "Đang sửa chữa" | "Đã sửa xong" | "Đã trả về";
};

export interface FunctionalLocation {
  id: string;
  code: string;
  name: string;
  system: string;
  subsystem?: string;
  description?: string;
}
