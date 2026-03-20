import type { MasterDataCategory } from "./types";

export const masterDataCategories: MasterDataCategory[] = [
    {
        id: 'units',
        name: 'Đơn vị tính',
        description: 'Đơn vị tính cho vật tư, hàng hóa.',
        items: [
            { id: 'unit-1', code: 'PCS', name: 'Cái' },
            { id: 'unit-2', code: 'BOX', name: 'Hộp' },
            { id: 'unit-3', code: 'KG', name: 'Kg' },
            { id: 'unit-4', code: 'L', name: 'Lít' },
            { id: 'unit-5', code: 'M', name: 'Mét' },
            { id: 'unit-6', code: 'PAIR', name: 'Đôi' },
            { id: 'unit-7', code: 'EA', name: 'Viên' },
            { id: 'unit-8', code: 'BAG', name: 'Bịch' },
            { id: 'unit-9', code: 'SET', name: 'Bộ' },
            { id: 'unit-10', code: 'STR', name: 'Sợi' },
        ]
    },
    {
        id: 'material-status',
        name: 'Trạng thái vật tư',
        description: 'Trạng thái chất lượng và sử dụng của vật tư.',
        items: [
            { id: 'mat-status-1', code: 'NEW', name: 'Mới' },
            { id: 'mat-status-2', code: 'USED', name: 'Cũ nhưng dùng được' },
            { id: 'mat-status-3', code: 'DAMAGED', name: 'Hư hỏng' },
            { id: 'mat-status-4', code: 'UNREPAIRABLE', name: 'Hư hỏng không thể sửa chữa' },
            { id: 'mat-status-5', code: 'DISPOSED', name: 'Thanh lý' },
            { id: 'mat-status-6', code: 'PENDING_ID', name: 'Chờ định danh' },
        ]
    },
    {
        id: 'countries',
        name: 'Quốc gia',
        description: 'Danh sách các quốc gia xuất xứ hoặc của nhà cung cấp.',
        items: [
            { id: 'country-1', code: 'VN', name: 'Việt Nam' },
            { id: 'country-2', code: 'US', name: 'USA' },
            { id: 'country-3', code: 'DE', name: 'Germany' },
            { id: 'country-4', code: 'JP', name: 'Japan' },
            { id: 'country-5', code: 'CH', name: 'Switzerland' },
            { id: 'country-6', code: 'FR', name: 'France' },
            { id: 'country-7', code: 'DK', name: 'Denmark' },
            { id: 'country-8', code: 'CN', name: 'Trung Quốc' },
            { id: 'country-9', code: 'KR', name: 'Hàn Quốc' },
        ]
    },
    {
        id: 'supplier-types',
        name: 'Loại hình NCC',
        description: 'Phân loại nhà cung cấp (OEM, nhà phân phối, v.v.).',
        items: [
            { id: 'sup-type-1', code: 'OEM', name: 'OEM' },
            { id: 'sup-type-2', code: 'DIST', name: 'Distributor' },
            { id: 'sup-type-3', code: 'MANU', name: 'Manufacturer' },
            { id: 'sup-type-4', code: 'AGENT', name: 'Agent' },
        ]
    },
    {
        id: 'supplier-statuses',
        name: 'Trạng thái NCC',
        description: 'Trạng thái của nhà cung cấp.',
        items: [
            { id: 'sup-stat-1', code: 'Active', name: 'Hoạt động' },
            { id: 'sup-stat-2', code: 'Inactive', name: 'Không hoạt động' },
            { id: 'sup-stat-3', code: 'PENDING', name: 'Chờ định danh' },
        ]
    },
    {
        id: 'payment-terms',
        name: 'Điều khoản thanh toán',
        description: 'Các điều khoản thanh toán áp dụng với NCC.',
        items: [
            { id: 'pay-term-1', code: 'NET30', name: 'Net 30' },
            { id: 'pay-term-2', code: 'NET45', name: 'Net 45' },
            { id: 'pay-term-3', code: 'NET60', name: 'Net 60' },
            { id: 'pay-term-4', code: 'COD', name: 'COD' },
        ]
    },
    {
        id: 'currencies',
        name: 'Tiền tệ',
        description: 'Các loại tiền tệ được sử dụng trong giao dịch.',
        items: [
            { id: 'curr-1', code: 'VND', name: 'VND' },
            { id: 'curr-2', code: 'USD', name: 'USD' },
            { id: 'curr-3', code: 'EUR', name: 'EUR' },
            { id: 'curr-4', code: 'JPY', name: 'JPY' },
            { id: 'curr-5', code: 'CHF', name: 'CHF' },
        ]
    },
     {
        id: 'funding-sources',
        name: 'Nguồn vốn',
        description: 'Nguồn vốn cho các yêu cầu mua sắm.',
        items: [
            { id: 'fund-1', code: 'SCL', name: 'SCL' },
            { id: 'fund-2', code: 'DTXD', name: 'ĐTXD' },
            { id: 'fund-3', code: 'OTHER', name: 'Khác' },
        ]
    },
     {
        id: 'departments',
        name: 'Phòng ban',
        description: 'Danh sách các phòng ban trong công ty.',
        items: [
            { id: 'dept-1', code: 'TECH', name: 'Phòng Kỹ thuật' },
            { id: 'dept-2', code: 'OPER-1', name: 'PX Vận hành 1' },
            { id: 'dept-3', code: 'OPER-2', name: 'PX Vận hành 2' },
            { id: 'dept-4', code: 'PLAN', name: 'Phòng Kế hoạch' },
            { id: 'dept-5', code: 'BOD', name: 'Ban Giám đốc' },
            { id: 'dept-6', code: 'FIN', name: 'Phòng Tài chính' },
            { id: 'dept-7', code: 'MECH', name: 'PX Sửa chữa Cơ' },
            { id: 'dept-8', code: 'ELEC', name: 'PX Sửa chữa Điện' },
            { id: 'dept-9', code: 'C&I', name: 'PX TĐH-ĐK' },
        ]
    },
    {
        id: 'warehouse-location-types',
        name: 'Loại lưu trữ kho',
        description: 'Các loại hình lưu trữ trong kho.',
        items: [
            { id: 'loc-type-1', code: 'PALLET', name: 'Kệ Pallet' },
            { id: 'loc-type-2', code: 'SHELF', name: 'Kệ Trung Tải' },
            { id: 'loc-type-3', code: 'FLOOR', name: 'Sàn' },
        ]
    },
    {
        id: 'warehouse-location-status',
        name: 'Trạng thái vị trí kho',
        description: 'Trạng thái sử dụng của một vị trí trong kho.',
        items: [
            { id: 'wh-status-1', code: 'Active', name: 'Hoạt động' },
            { id: 'wh-status-2', code: 'Full', name: 'Đã đầy' },
            { id: 'wh-status-3', code: 'Maintenance', name: 'Bảo trì' },
            { id: 'wh-status-4', code: 'Inactive', name: 'Ngừng hoạt động' },
        ]
    },
    {
        id: 'warehouses',
        name: 'Danh sách kho',
        description: 'Danh sách các kho thuộc các nhà máy.',
        items: [
            { id: 'wh-list-1', code: 'PM1', name: 'Kho Nhà máy Phú Mỹ 1' },
            { id: 'wh-list-2', code: 'VT2', name: 'Kho Nhà máy Vĩnh Tân 2' },
            { id: 'wh-list-3', code: 'GENCO3', name: 'Kho Tổng công ty (GENCO3)' },
        ]
    },
    {
        id: 'material-categories',
        name: 'Nhóm vật tư',
        description: 'Phân loại các nhóm vật tư theo chức năng hoặc loại hình.',
        items: [
            { id: 'mat-cat-1', code: 'C&I', name: 'Phụ tùng TĐH' },
            { id: 'mat-cat-2', code: 'INSTRU', name: 'Thiết bị đo lường' },
            { id: 'mat-cat-3', code: 'TURBINE', name: 'Phụ tùng tuabin' },
            { id: 'mat-cat-4', code: 'VALVE', name: 'Phụ tùng van' },
            { id: 'mat-cat-5', code: 'CONSUM', name: 'Vật tư tiêu hao' },
            { id: 'mat-cat-6', code: 'CHEM', name: 'Hóa chất/Dầu mỡ' },
            { id: 'mat-cat-7', code: 'MECH', name: 'Phụ tùng cơ khí' },
            { id: 'mat-cat-8', code: 'PPE', name: 'BHLĐ' },
            { id: 'mat-cat-9', code: 'SERVER', name: 'Phụ tùng máy chủ' },
            { id: 'mat-cat-10', code: 'UNCLASSIFIED', name: 'Chưa phân loại' },
        ]
    },
    {
        id: 'material-management-types',
        name: 'Loại quản lý vật tư',
        description: 'Phương thức quản lý vật tư (theo lô hoặc theo số serial).',
        items: [
            { id: 'mat-mgt-1', code: 'BATCH', name: 'Batch' },
            { id: 'mat-mgt-2', code: 'SERIAL', name: 'Serial' },
        ]
    },
    {
        id: 'request-priorities',
        name: 'Độ ưu tiên yêu cầu',
        description: 'Mức độ khẩn cấp của các yêu cầu.',
        items: [
            { id: 'req-prio-1', code: 'NORMAL', name: 'Bình thường' },
            { id: 'req-prio-2', code: 'URGENT', name: 'Khẩn cấp' },
        ]
    },
    {
        id: 'material-request-statuses',
        name: 'Trạng thái YCVT',
        description: 'Các trạng thái của một yêu cầu vật tư.',
        items: [
            { id: 'mat-req-stat-1', code: 'NEW', name: 'Mới'},
            { id: 'mat-req-stat-2', code: 'PENDING', name: 'Chờ duyệt' },
            { id: 'mat-req-stat-3', code: 'APPROVED', name: 'Đã duyệt' },
            { id: 'mat-req-stat-4', code: 'REJECTED', name: 'Từ chối' },
            { id: 'mat-req-stat-5', code: 'COMPLETED', name: 'Hoàn thành' },
            { id: 'mat-req-stat-6', code: 'CANCELLED', name: 'Đã hủy' },
            { id: 'mat-req-stat-7', code: 'PURCHASING', name: 'Đang mua sắm' },
        ]
    },
    {
        id: 'purchase-sources',
        name: 'Nguồn gốc mua sắm',
        description: 'Nguồn gốc của hàng hóa được mua sắm.',
        items: [
            { id: 'pur-src-1', code: 'LOCAL', name: 'Trong nước' },
            { id: 'pur-src-2', code: 'IMPORT', name: 'Nhập khẩu' },
        ]
    },
    {
        id: 'purchase-request-statuses',
        name: 'Trạng thái YCMS',
        description: 'Các trạng thái của một yêu cầu mua sắm.',
        items: [
            { id: 'pr-stat-1', code: 'NEW', name: 'Mới' },
            { id: 'pr-stat-2', code: 'PENDING', name: 'Chờ duyệt' },
            { id: 'pr-stat-3', code: 'APPROVED', name: 'Đã duyệt' },
            { id: 'pr-stat-4', code: 'REJECTED', name: 'Từ chối' },
            { id: 'pr-stat-5', code: 'COMPLETED', name: 'Hoàn thành' },
            { id: 'pr-stat-6', code: 'CANCELLED', name: 'Đã hủy' },
        ]
    },
    {
        id: 'bidding-methods',
        name: 'Hình thức đấu thầu',
        description: 'Các phương thức lựa chọn nhà thầu.',
        items: [
            { id: 'bid-meth-1', code: 'OPEN', name: 'Đấu thầu rộng rãi' },
            { id: 'bid-meth-2', code: 'LIMITED', name: 'Chỉ định thầu' },
            { id: 'bid-meth-3', code: 'SHOPPING', name: 'Chào hàng cạnh tranh' },
        ]
    },
    {
        id: 'bidding-statuses',
        name: 'Trạng thái gói thầu',
        description: 'Các trạng thái của một gói thầu.',
        items: [
            { id: 'bid-stat-1', code: 'INVITING', name: 'Đang mời thầu' },
            { id: 'bid-stat-2', code: 'OPENED', name: 'Đã mở thầu' },
            { id: 'bid-stat-3', code: 'EVALUATING', name: 'Đang chấm thầu' },
            { id: 'bid-stat-4', code: 'COMPLETED', name: 'Hoàn thành' },
            { id: 'bid-stat-5', code: 'CANCELLED', name: 'Đã hủy' },
        ]
    },
    {
        id: 'inbound-types',
        name: 'Loại nhập kho',
        description: 'Các loại hình nhập kho.',
        items: [
            { id: 'in-type-1', code: 'PO', name: 'Theo PO' },
            { id: 'in-type-2', code: 'REPAIR', name: 'Sau Sửa chữa' },
            { id: 'in-type-3', code: 'LOAN', name: 'Hàng Mượn' },
            { id: 'in-type-4', code: 'RETURN', name: 'Hoàn trả' },
        ]
    },
    {
        id: 'inbound-statuses',
        name: 'Trạng thái phiếu nhập',
        description: 'Các trạng thái của một phiếu nhập kho.',
        items: [
            { id: 'in-stat-1', code: 'NEW', name: 'Mới' },
            { id: 'in-stat-2', code: 'PENDING', name: 'Chờ duyệt' },
            { id: 'in-stat-3', code: 'APPROVED', name: 'Đã duyệt' },
            { id: 'in-stat-8', code: 'REJECTED', name: 'Từ chối' },
            { id: 'in-stat-4', code: 'KCS', name: 'KCS & Hồ sơ' },
            { id: 'in-stat-5', code: 'PUT_AWAY', name: 'Chờ xếp hàng' },
            { id: 'in-stat-6', code: 'COMPLETED', name: 'Hoàn thành' },
            { id: 'in-stat-7', code: 'CANCELLED', name: 'Đã hủy' },
        ]
    },
    {
        id: 'outbound-purposes',
        name: 'Mục đích xuất kho',
        description: 'Các lý do/mục đích khi xuất kho.',
        items: [
            { id: 'out-pur-1', code: 'O&M', name: 'Cấp O&M' },
            { id: 'out-pur-2', code: 'URGENT', name: 'Khẩn cấp' },
            { id: 'out-pur-3', code: 'LOAN', name: 'Cho mượn' },
            { id: 'out-pur-4', code: 'REPAIR', name: 'Đi Sửa chữa' },
        ]
    },
    {
        id: 'outbound-statuses',
        name: 'Trạng thái phiếu xuất',
        description: 'Các trạng thái của một phiếu xuất kho.',
        items: [
            { id: 'out-stat-1', code: 'ISSUED', name: 'Đã xuất' },
            { id: 'out-stat-2', code: 'PENDING', name: 'Chờ xuất' },
            { id: 'out-stat-3', code: 'CANCELLED', name: 'Đã hủy' },
            { id: 'out-stat-4', code: 'PICKING', name: 'Đang soạn hàng' },
        ]
    },
    {
        id: 'stock-take-areas',
        name: 'Khu vực kiểm kê',
        description: 'Phạm vi của một đợt kiểm kê.',
        items: [
            { id: 'st-area-1', code: 'ALL', name: 'Toàn bộ' },
            { id: 'st-area-2', code: 'A', name: 'Khu A' },
            { id: 'st-area-3', code: 'B', name: 'Khu B' },
            { id: 'st-area-4', code: 'COLD', name: 'Kho Lạnh' },
        ]
    },
    {
        id: 'stock-take-statuses',
        name: 'Trạng thái kiểm kê',
        description: 'Các trạng thái của một đợt kiểm kê.',
        items: [
            { id: 'st-stat-1', code: 'COMPLETED', name: 'Đã hoàn thành' },
            { id: 'st-stat-2', code: 'IN_PROGRESS', name: 'Đang tiến hành' },
            { id: 'st-stat-3', code: 'CANCELLED', name: 'Đã hủy' },
        ]
    },
    {
        id: 'user-statuses',
        name: 'Trạng thái người dùng',
        description: 'Trạng thái tài khoản của người dùng.',
        items: [
            { id: 'user-stat-1', code: 'Active', name: 'Hoạt động' },
            { id: 'user-stat-2', code: 'Inactive', name: 'Vô hiệu' },
        ]
    },
    {
        id: 'activity-log-actions',
        name: 'Loại hành động',
        description: 'Các loại hành động được ghi lại trong nhật ký hệ thống.',
        items: [
            { id: 'act-log-1', code: 'CREATE', name: 'Tạo' },
            { id: 'act-log-2', code: 'UPDATE', name: 'Cập nhật' },
            { id: 'act-log-3', code: 'DELETE', name: 'Xóa' },
            { id: 'act-log-4', code: 'LOGIN', name: 'Đăng nhập' },
            { id: 'act-log-5', code: 'APPROVE', name: 'Duyệt' },
            { id: 'act-log-6', code: 'EXPORT', name: 'Xuất file' },
        ]
    },
    {
        id: 'plant-systems',
        name: 'Hệ thống nhà máy',
        description: 'Các hệ thống chính trong nhà máy điện.',
        items: [
            { id: 'sys-1', code: 'GT', name: 'Turbine Khí' },
            { id: 'sys-2', code: 'ST', name: 'Turbine Hơi' },
            { id: 'sys-3', code: 'HRSG', name: 'Lò thu hồi nhiệt' },
            { id: 'sys-4', code: 'GEN', name: 'Máy phát' },
            { id: 'sys-5', code: 'BOP', name: 'Hệ thống phụ' },
            { id: 'sys-6', code: 'COOL', name: 'Hệ thống làm mát' },
        ]
    },
];

export const getMasterDataCategories = async (): Promise<MasterDataCategory[]> => {
    await new Promise(resolve => setTimeout(resolve, 100));
    return masterDataCategories;
};
