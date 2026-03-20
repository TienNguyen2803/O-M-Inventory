import type {
  Material,
  TechnicalSpec,
  WarehouseLocation,
  MaterialRequest,
  PurchaseRequest,
  BiddingPackage,
  OutboundVoucher,
  InboundReceipt,
  InboundReceiptItem,
  InboundReceiptDocument,
  StockTake,
  StockTakeResult,
  User,
  Role,
  ActivityLog,
  GoodsHistoryEvent,
  Supplier,
  RepairItem,
  PurchaseRequestItem,
  BiddingItem,
  OutboundVoucherItem,
  FunctionalLocation,
} from "./types";

export const warehouseLocations: WarehouseLocation[] = [
  { id: 'wh-1', warehouse: 'Kho Nhà máy Phú Mỹ 1', area: 'A', aisle: '01', rack: '01', level: '01', code: 'PM1-A-01-01-01', name: 'Khu A, Dãy 01, Kệ 01, Tầng 01', type: 'Kệ Pallet', status: 'Active', items: [] },
  { id: 'wh-2', warehouse: 'Kho Nhà máy Phú Mỹ 1', area: 'A', aisle: '01', rack: '01', level: '02', code: 'PM1-A-01-01-02', name: 'Khu A, Dãy 01, Kệ 01, Tầng 02', type: 'Kệ Pallet', status: 'Active', items: [] },
  { id: 'wh-3', warehouse: 'Kho Nhà máy Phú Mỹ 1', area: 'A', aisle: '01', rack: '02', level: '01', code: 'PM1-A-01-02-01', name: 'Khu A, Dãy 01, Kệ 02, Tầng 01', type: 'Kệ Pallet', status: 'Active', items: [] },
  { id: 'wh-4', warehouse: 'Kho Nhà máy Phú Mỹ 1', area: 'A', aisle: '01', rack: '02', level: '02', code: 'PM1-A-01-02-02', name: 'Khu A, Dãy 01, Kệ 02, Tầng 02', type: 'Kệ Pallet', status: 'Active', items: [] },
  { id: 'wh-5', warehouse: 'Kho Nhà máy Phú Mỹ 1', area: 'A', aisle: '02', rack: '01', level: '01', code: 'PM1-A-02-01-01', name: 'Khu A, Dãy 02, Kệ 01, Tầng 01', type: 'Kệ Pallet', status: 'Active', items: [] },
  { id: 'wh-6', warehouse: 'Kho Nhà máy Phú Mỹ 1', area: 'A', aisle: '02', rack: '01', level: '02', code: 'PM1-A-02-01-02', name: 'Khu A, Dãy 02, Kệ 01, Tầng 02', type: 'Kệ Pallet', status: 'Active', items: [] },
  { id: 'wh-7', warehouse: 'Kho Nhà máy Phú Mỹ 1', area: 'B', aisle: '01', rack: '01', level: '01', code: 'PM1-B-01-01-01', name: 'Khu B, Dãy 01, Kệ 01, Tầng 01', type: 'Kệ Trung Tải', status: 'Active', items: [] },
  { id: 'wh-8', warehouse: 'Kho Nhà máy Phú Mỹ 1', area: 'B', aisle: '01', rack: '01', level: '02', code: 'PM1-B-01-01-02', name: 'Khu B, Dãy 01, Kệ 01, Tầng 02', type: 'Kệ Trung Tải', status: 'Active', items: [] },
  { id: 'wh-9', warehouse: 'Kho Nhà máy Phú Mỹ 1', area: 'B', aisle: '01', rack: '01', level: '03', code: 'PM1-B-01-01-03', name: 'Khu B, Dãy 01, Kệ 01, Tầng 03', type: 'Kệ Trung Tải', status: 'Active', items: [] },
  { id: 'wh-10', warehouse: 'Kho Nhà máy Phú Mỹ 1', area: 'B', aisle: '02', rack: '01', level: '01', code: 'PM1-B-02-01-01', name: 'Khu B, Dãy 02, Kệ 01, Tầng 01', type: 'Kệ Trung Tải', status: 'Active', items: [] },
  { id: 'wh-11', warehouse: 'Kho Nhà máy Phú Mỹ 1', area: 'B', aisle: '02', rack: '01', level: '02', code: 'PM1-B-02-01-02', name: 'Khu B, Dãy 02, Kệ 01, Tầng 02', type: 'Kệ Trung Tải', status: 'Active', items: [] },
  { id: 'wh-12', warehouse: 'Kho Nhà máy Phú Mỹ 1', area: 'B', aisle: '02', rack: '01', level: '03', code: 'PM1-B-02-01-03', name: 'Khu B, Dãy 02, Kệ 01, Tầng 03', type: 'Kệ Trung Tải', status: 'Active', items: [] },
  { id: 'wh-13', warehouse: 'Kho Nhà máy Phú Mỹ 1', area: 'C-CHEM', aisle: '01', rack: '01', level: '01', code: 'PM1-C-CHEM-01-01-01', name: 'Khu Hóa chất, Dãy 01, Kệ 01, Tầng 01', type: 'Kệ Pallet', status: 'Active', items: [] },
  { id: 'wh-14', warehouse: 'Kho Nhà máy Phú Mỹ 1', area: 'C-CHEM', aisle: '01', rack: '01', level: '02', code: 'PM1-C-CHEM-01-01-02', name: 'Khu Hóa chất, Dãy 01, Kệ 01, Tầng 02', type: 'Kệ Pallet', status: 'Active', items: [] },
  { id: 'wh-15', warehouse: 'Kho Nhà máy Phú Mỹ 1', area: 'C-CHEM', aisle: '02', rack: '01', level: '01', code: 'PM1-C-CHEM-02-01-01', name: 'Khu Hóa chất, Dãy 02, Kệ 01, Tầng 01', type: 'Kệ Pallet', status: 'Active', items: [] },
  { id: 'wh-16', warehouse: 'Kho Nhà máy Phú Mỹ 1', area: 'C-CHEM', aisle: '02', rack: '01', level: '02', code: 'PM1-C-CHEM-02-01-02', name: 'Khu Hóa chất, Dãy 02, Kệ 01, Tầng 02', type: 'Kệ Pallet', status: 'Active', items: [] },
  { id: 'wh-17', warehouse: 'Kho Nhà máy Phú Mỹ 1', area: 'D-OIL', aisle: '01', rack: '01', level: '01', code: 'PM1-D-OIL-01-01-01', name: 'Khu Dầu/Cháy nổ, Dãy 01, Kệ 01, Tầng 01', type: 'Sàn', status: 'Active', items: [] },
  { id: 'wh-18', warehouse: 'Kho Nhà máy Phú Mỹ 1', area: 'D-OIL', aisle: '01', rack: '02', level: '01', code: 'PM1-D-OIL-01-02-01', name: 'Khu Dầu/Cháy nổ, Dãy 01, Kệ 02, Tầng 01', type: 'Sàn', status: 'Active', items: [] },
  { id: 'wh-19', warehouse: 'Kho Nhà máy Phú Mỹ 1', area: 'D-OIL', aisle: '02', rack: '01', level: '01', code: 'PM1-D-OIL-02-01-01', name: 'Khu Dầu/Cháy nổ, Dãy 02, Kệ 01, Tầng 01', type: 'Sàn', status: 'Active', items: [] },
  { id: 'wh-20', warehouse: 'Kho Nhà máy Phú Mỹ 1', area: 'D-OIL', aisle: '02', rack: '02', level: '01', code: 'PM1-D-OIL-02-02-01', name: 'Khu Dầu/Cháy nổ, Dãy 02, Kệ 02, Tầng 01', type: 'Sàn', status: 'Active', items: [] },
  { id: 'wh-21', warehouse: 'Kho Nhà máy Phú Mỹ 1', area: 'E-COLD', aisle: '01', rack: '01', level: '01', code: 'PM1-E-COLD-01-01-01', name: 'Kho lạnh, Dãy 01, Kệ 01, Tầng 01', type: 'Kệ Pallet', status: 'Active', items: [] },
  { id: 'wh-22', warehouse: 'Kho Nhà máy Phú Mỹ 1', area: 'E-COLD', aisle: '01', rack: '01', level: '02', code: 'PM1-E-COLD-01-01-02', name: 'Kho lạnh, Dãy 01, Kệ 01, Tầng 02', type: 'Kệ Pallet', status: 'Active', items: [] },
  { id: 'wh-23', warehouse: 'Kho Nhà máy Phú Mỹ 1', area: 'E-COLD', aisle: '01', rack: '02', level: '01', code: 'PM1-E-COLD-01-02-01', name: 'Kho lạnh, Dãy 01, Kệ 02, Tầng 01', type: 'Kệ Pallet', status: 'Active', items: [] },
  { id: 'wh-24', warehouse: 'Kho Nhà máy Phú Mỹ 1', area: 'E-COLD', aisle: '01', rack: '02', level: '02', code: 'PM1-E-COLD-01-02-02', name: 'Kho lạnh, Dãy 01, Kệ 02, Tầng 02', type: 'Kệ Pallet', status: 'Active', items: [] },
  { id: 'wh-25', warehouse: 'Kho Nhà máy Vĩnh Tân 2', area: 'VT-A', aisle: '01', rack: '01', level: '01', code: 'VT2-A-01-01-01', name: 'VT2 Khu A, Dãy 01, Kệ 01, Tầng 01', type: 'Kệ Pallet', status: 'Active', items: [] },
  { id: 'wh-26', warehouse: 'Kho Nhà máy Vĩnh Tân 2', area: 'VT-A', aisle: '01', rack: '01', level: '02', code: 'VT2-A-01-01-02', name: 'VT2 Khu A, Dãy 01, Kệ 01, Tầng 02', type: 'Kệ Pallet', status: 'Active', items: [] },
  { id: 'wh-27', warehouse: 'Kho Nhà máy Vĩnh Tân 2', area: 'VT-B', aisle: '01', rack: '01', level: '01', code: 'VT2-B-01-01-01', name: 'VT2 Khu B, Dãy 01, Kệ 01, Tầng 01', type: 'Kệ Trung Tải', status: 'Active', items: [] },
  { id: 'wh-28', warehouse: 'Kho Nhà máy Vĩnh Tân 2', area: 'VT-B', aisle: '01', rack: '01', level: '02', code: 'VT2-B-01-01-02', name: 'VT2 Khu B, Dãy 01, Kệ 01, Tầng 02', type: 'Kệ Trung Tải', status: 'Active', items: [] },
];

export const sampleFunctionalLocations: FunctionalLocation[] = [
  { id: 'fl-1', code: 'PM1-GT11', name: 'Tổ máy Tuabin khí 11', system: 'Turbine Khí', description: 'Toàn bộ tổ máy GT11' },
  { id: 'fl-2', code: 'PM1-GT11-GEN', name: 'Máy phát GT11', system: 'Máy phát', description: 'Máy phát điện của tổ máy GT11' },
  { id: 'fl-3', code: 'PM1-GT11-COMB', name: 'Buồng đốt GT11', system: 'Turbine Khí', subsystem: 'Buồng đốt', description: 'Hệ thống buồng đốt của GT11' },
  { id: 'fl-4', code: 'PM1-ST12', name: 'Tổ máy Tuabin hơi 12', system: 'Turbine Hơi', description: 'Toàn bộ tổ máy ST12' },
  { id: 'fl-5', code: 'PM1-HRSG11', name: 'Lò thu hồi nhiệt 11', system: 'Lò thu hồi nhiệt', description: 'Lò thu hồi nhiệt đi kèm GT11' },
  { id: 'fl-6', code: 'PM1-BOP-COOL', name: 'Hệ thống nước làm mát tuần hoàn', system: 'Hệ thống phụ', subsystem: 'Hệ thống làm mát', description: 'Hệ thống nước làm mát chung' },
];

export const sampleSuppliers: Supplier[] = [
  // International Suppliers
  {
    id: "sup-001",
    code: "SIE-GLO",
    taxCode: "N/A",
    name: "Siemens Energy Global GmbH & Co. KG",
    address: "Otto-Hahn-Ring 6, 81739 Munich, Germany",
    country: "Germany",
    type: "OEM",
    paymentTerm: "Net 60",
    currency: "EUR",
    status: "Active",
    contacts: [
      { id: "c1-1", name: "Hans Mueller", position: "Sales Manager APAC", email: "hans.mueller@siemens-energy.com", phone: "+49 89 636-00" }
    ]
  },
  {
    id: "sup-002",
    code: "GE-POW",
    taxCode: "N/A",
    name: "General Electric (GE Power)",
    address: "1 River Road, Schenectady, NY 12345, USA",
    country: "USA",
    type: "OEM",
    paymentTerm: "Net 60",
    currency: "USD",
    status: "Active",
    contacts: [
      { id: "c2-1", name: "John Smith", position: "Key Account Manager", email: "john.smith@ge.com", phone: "+1 518 385 2211" }
    ]
  },
  {
    id: "sup-003",
    code: "MHI-POW",
    taxCode: "N/A",
    name: "Mitsubishi Power, Ltd.",
    address: "3-1, Minatomirai 3-chome, Nishi-ku, Yokohama 220-8401, Japan",
    country: "Japan",
    type: "OEM",
    paymentTerm: "Net 45",
    currency: "JPY",
    status: "Active",
    contacts: [
      { id: "c3-1", name: "Ken Tanaka", position: "Regional Director", email: "ken.tanaka@mhps.com", phone: "+81 45 200 6600" }
    ]
  },
  {
    id: "sup-004",
    code: "ABB-LTD",
    taxCode: "N/A",
    name: "ABB Ltd",
    address: "Affolternstrasse 44, 8050 Zürich, Switzerland",
    country: "Switzerland",
    type: "OEM",
    paymentTerm: "Net 45",
    currency: "CHF",
    status: "Active",
    contacts: [
      { id: "c4-1", name: "Sophie Dubois", position: "Sales Engineer", email: "sophie.dubois@abb.com", phone: "+41 43 317 7111" }
    ]
  },
  {
    id: "sup-005",
    code: "EMR-AUTO",
    taxCode: "N/A",
    name: "Emerson Automation Solutions",
    address: "8000 West Florissant Avenue, St. Louis, MO 63136, USA",
    country: "USA",
    type: "OEM",
    paymentTerm: "Net 30",
    currency: "USD",
    status: "Active",
    contacts: [
      { id: "c5-1", name: "David Chen", position: "Product Manager", email: "david.chen@emerson.com", phone: "+1 314 553 2000" }
    ]
  },
  {
    id: "sup-006",
    code: "YOK-ELEC",
    taxCode: "N/A",
    name: "Yokogawa Electric Corporation",
    address: "2-9-32 Nakacho, Musashino-shi, Tokyo 180-8750, Japan",
    country: "Japan",
    type: "OEM",
    paymentTerm: "Net 30",
    currency: "JPY",
    status: "Active",
    contacts: [
      { id: "c6-1", name: "Yuki Sato", position: "Technical Support", email: "yuki.sato@yokogawa.com", phone: "+81 422 52 5555" }
    ]
  },
  {
    id: "sup-007",
    code: "SCH-ELEC",
    taxCode: "N/A",
    name: "Schneider Electric",
    address: "35 Rue Joseph Monier, 92500 Rueil-Malmaison, France",
    country: "France",
    type: "OEM",
    paymentTerm: "Net 45",
    currency: "EUR",
    status: "Active",
    contacts: [
      { id: "c7-1", name: "Pierre Martin", position: "Channel Manager", email: "pierre.martin@se.com", phone: "+33 1 41 29 70 00" }
    ]
  },
  {
    id: "sup-008",
    code: "KSB-PUMP",
    taxCode: "N/A",
    name: "KSB SE & Co. KGaA",
    address: "Johann-Klein-Straße 9, 67227 Frankenthal, Germany",
    country: "Germany",
    type: "OEM",
    paymentTerm: "Net 30",
    currency: "EUR",
    status: "Active",
    contacts: [
      { id: "c8-1", name: "Klaus Richter", position: "Service Manager", email: "klaus.richter@ksb.com", phone: "+49 6233 86-0" }
    ]
  },
  {
    id: "sup-009",
    code: "FLOW-CORP",
    taxCode: "N/A",
    name: "Flowserve Corporation",
    address: "5215 N. O'Connor Blvd., Suite 2300, Irving, Texas 75039, USA",
    country: "USA",
    type: "OEM",
    paymentTerm: "Net 60",
    currency: "USD",
    status: "Active",
    contacts: [
       { id: "c9-1", name: "Maria Garcia", position: "Sales Director", email: "mgarcia@flowserve.com", phone: "+1 972-443-6500" }
    ]
  },
  {
    id: "sup-010",
    code: "SKF-GROUP",
    taxCode: "N/A",
    name: "SKF Group",
    address: "Hornsgatan 1, 415 50 Gothenburg, Sweden",
    country: "Sweden",
    type: "OEM",
    paymentTerm: "Net 30",
    currency: "EUR",
    status: "Active",
    contacts: [
      { id: "c10-1", name: "Lars Svensson", position: "Application Engineer", email: "lars.svensson@skf.com", phone: "+46 31 337 10 00" }
    ]
  },
  // Vietnamese Suppliers
  {
    id: "sup-011",
    code: "LILAMA-CORP",
    taxCode: "0100108636",
    name: "Tổng công ty Lắp máy Việt Nam - CTCP (LILAMA)",
    address: "124 Minh Khai, Hai Bà Trưng, Hà Nội, Việt Nam",
    country: "Việt Nam",
    type: "Agent",
    paymentTerm: "Net 30",
    currency: "VND",
    status: "Active",
    contacts: [
      { id: "c11-1", name: "Trần Văn Hùng", position: "Trưởng phòng Kinh doanh", email: "hung.tv@lilama.com.vn", phone: "0901234567" }
    ]
  },
  {
    id: "sup-012",
    code: "DOOSAN-VINA",
    taxCode: "4100570123",
    name: "Công ty TNHH Công nghiệp nặng Doosan Việt Nam",
    address: "KKT Dung Quất, xã Bình Thuận, huyện Bình Sơn, Quảng Ngãi, Việt Nam",
    country: "Việt Nam",
    type: "Manufacturer",
    paymentTerm: "Net 45",
    currency: "VND",
    status: "Active",
    contacts: [
      { id: "c12-1", name: "Nguyễn Thị Mai", position: "Chuyên viên Mua hàng", email: "mai.nt@doosan.com", phone: "0912345678" }
    ]
  },
  {
    id: "sup-013",
    code: "EVN-PSC",
    taxCode: "0104840864",
    name: "Công ty Dịch vụ sửa chữa các nhà máy điện EVNPSC",
    address: "Tầng 10, 11, tòa nhà Hateco Laroma, 4A Huỳnh Thúc Kháng, Đống Đa, Hà Nội",
    country: "Việt Nam",
    type: "Agent",
    paymentTerm: "Net 30",
    currency: "VND",
    status: "Active",
    contacts: [
      { id: "c13-1", name: "Lê Minh Tuấn", position: "Phó phòng Kỹ thuật", email: "tuan.lm@evnpsc.com.vn", phone: "0987654321" }
    ]
  },
  {
    id: "sup-014",
    code: "VATEA-TECH",
    taxCode: "0305886733",
    name: "Công ty TNHH Kỹ thuật Tự động V.A.T",
    address: "22-24, Đường 5, Phường An Phú, TP. Thủ Đức, TP. HCM",
    country: "Việt Nam",
    type: "Distributor",
    paymentTerm: "Net 30",
    currency: "VND",
    status: "Active",
    contacts: [
      { id: "c14-1", name: "Phạm Anh Khoa", position: "Kỹ sư bán hàng", email: "khoa.pa@vatea.com", phone: "0938123456" }
    ]
  },
  {
    id: "sup-015",
    code: "PTSC-M&C",
    taxCode: "3500100433-010",
    name: "Công ty Cổ phần Dịch vụ Cơ khí Hàng hải PTSC",
    address: "31-33, Đường 30/4, Phường 9, TP. Vũng Tàu, Bà Rịa - Vũng Tàu",
    country: "Việt Nam",
    type: "Agent",
    paymentTerm: "Net 60",
    currency: "VND",
    status: "Active",
    contacts: [
      { id: "c15-1", name: "Võ Thị Sáu", position: "Chuyên viên kinh doanh dự án", email: "sau.vt@ptsc.com.vn", phone: "0945678901" }
    ]
  },
  {
    id: "sup-016",
    code: "SIKA-VN",
    taxCode: "3700349886",
    name: "Công ty TNHH Sika Việt Nam",
    address: "Khu công nghiệp Nhơn Trạch 1, Đồng Nai, Việt Nam",
    country: "Việt Nam",
    type: "Manufacturer",
    paymentTerm: "Net 30",
    currency: "VND",
    status: "Active",
    contacts: [
      { id: "c16-1", name: "Hoàng Minh", position: "Đại diện bán hàng", email: "minh.hoang@sika.com", phone: "0918765432" }
    ]
  },
   {
    id: "sup-017",
    code: "METSO-VN",
    taxCode: "0101412089",
    name: "Công ty TNHH Metso Việt Nam",
    address: "Tầng 12, Tòa nhà Centre Point, 106 Nguyễn Văn Trỗi, Phú Nhuận, TP.HCM",
    country: "Việt Nam",
    type: "Distributor",
    paymentTerm: "Net 45",
    currency: "VND",
    status: "Active",
    contacts: [
      { id: "c17-1", name: "Đặng Thu Thảo", position: "Sales Engineer, Valves", email: "thao.dang@metso.com", phone: "0909112233" }
    ]
  },
  {
    id: "sup-018",
    code: "SHELL-VN",
    taxCode: "0300742194",
    name: "Công ty TNHH Shell Việt Nam",
    address: "Tầng 7, Tòa nhà President Place, 93 Nguyễn Du, Quận 1, TP.HCM",
    country: "Việt Nam",
    type: "Distributor",
    paymentTerm: "Net 30",
    currency: "VND",
    status: "Active",
    contacts: [
      { id: "c18-1", name: "Lý Thị Ngọc", position: "Key Account Industrial", email: "ngoc.ly@shell.com", phone: "0908888999" }
    ]
  },
  {
    id: "sup-019",
    code: "MARTECH-BOILER",
    taxCode: "0302231228",
    name: "Công ty Cổ phần Lò hơi và Thiết bị nhiệt (Martech)",
    address: "61-63, Đường số 2, KDC Cityland, P.10, Q.Gò Vấp, TP.HCM",
    country: "Việt Nam",
    type: "Manufacturer",
    paymentTerm: "Net 45",
    currency: "VND",
    status: "Active",
    contacts: [
      { id: "c19-1", name: "Bùi Văn Nam", position: "Kỹ sư dự án", email: "nam.bv@martech.com.vn", phone: "0977123789" }
    ]
  },
  {
    id: "sup-020",
    code: "ALPHA-ECC",
    taxCode: "0302485501",
    name: "Công ty Cổ phần Dịch vụ Kỹ thuật ALPHA (ALPHA ECC)",
    address: "Lô C2-4, Đường N8, KCN Tân Phú Trung, Củ Chi, TP. HCM",
    country: "Việt Nam",
    type: "Agent",
    paymentTerm: "Net 30",
    currency: "VND",
    status: "Active",
    contacts: [
      { id: "c20-1", name: "Đinh Tiến Dũng", position: "Trưởng nhóm Cơ khí", email: "dung.dt@alpha-ecc.com", phone: "0913987654" }
    ]
  },
];

export const sampleUsers: User[] = [
    { id: "user-1", employeeCode: "NV001", name: "Nguyễn Văn A", email: "a.nguyen@powertrack.com", department: "PX Vận hành 1", role: "Operator", status: "Active" },
    { id: "user-2", employeeCode: "NV002", name: "Trần Thị B", email: "b.tran@powertrack.com", department: "Phòng Kế hoạch", role: "Planner", status: "Active" },
    { id: "user-3", employeeCode: "NV003", name: "Lê Văn C", email: "c.le@powertrack.com", department: "Ban Giám đốc", role: "Manager", status: "Active" },
    { id: "user-4", employeeCode: "NV004", name: "Phạm Thị D", email: "d.pham@powertrack.com", department: "Kho Vật tư", role: "Warehouse Manager", status: "Active" },
    { id: "user-5", employeeCode: "NV005", name: "Hoàng Văn E", email: "e.hoang@powertrack.com", department: "Hệ thống", role: "Administrator", status: "Inactive" },
];

export const sampleRoles: Role[] = [
  {
    id: 'role-1',
    name: 'Administrator',
    description: 'Quản trị viên cấp cao nhất, có toàn quyền truy cập.',
    userCount: 1,
    permissions: {
      'BÁO CÁO & PHÂN TÍCH': [
        { feature: 'Tổng quan', view: true, create: true, edit: true, delete: true, approve: true },
        { feature: 'Báo cáo nhập, xuất, tồn', view: true, create: true, edit: true, delete: true, approve: true },
        { feature: 'Vật tư chậm luân chuyển', view: true, create: true, edit: true, delete: true, approve: true },
        { feature: 'Định mức tồn kho an toàn', view: true, create: true, edit: true, delete: true, approve: true }
      ],
      'KẾ HOẠCH & MUA SẮM': [
        { feature: 'Yêu cầu Vật tư/Hàng hóa', view: true, create: true, edit: true, delete: true, approve: true },
        { feature: 'Yêu cầu vật tư chờ duyệt', view: true, create: true, edit: true, delete: true, approve: true },
        { feature: 'Yêu cầu Mua sắm', view: true, create: true, edit: true, delete: true, approve: true },
        { feature: 'Yêu cầu Mua sắm chờ duyệt', view: true, create: true, edit: true, delete: true, approve: true },
        { feature: 'Quản lý Đấu thầu', view: true, create: true, edit: true, delete: true, approve: true }
      ],
      'DỮ LIỆU DANH MỤC': [
        { feature: 'Danh mục Vật tư/Hàng hóa', view: true, create: true, edit: true, delete: true, approve: true },
        { feature: 'Danh mục Kho', view: true, create: true, edit: true, delete: true, approve: true },
        { feature: 'Nhà cung cấp', view: true, create: true, edit: true, delete: true, approve: true },
        { feature: 'Các danh mục khác', view: true, create: true, edit: true, delete: true, approve: true }
      ],
      'VẬN HÀNH KHO': [
        { feature: 'Nhập kho (Inbound)', view: true, create: true, edit: true, delete: true, approve: true },
        { feature: 'Kiểm tra Chất lượng (KCS)', view: true, create: true, edit: true, delete: true, approve: true },
        { feature: 'Xếp hàng vào kho', view: true, create: true, edit: true, delete: true, approve: true },
        { feature: 'Cất hàng nhanh', view: true, create: true, edit: true, delete: true, approve: true },
        { feature: 'Xuất kho (Outbound)', view: true, create: true, edit: true, delete: true, approve: true },
        { feature: 'Lấy hàng (Picking)', view: true, create: true, edit: true, delete: true, approve: true },
        { feature: 'Xuất khẩn cấp', view: true, create: true, edit: true, delete: true, approve: true },
        { feature: 'Kiểm kê (Stock Take)', view: true, create: true, edit: true, delete: true, approve: true },
        { feature: 'Kiểm kê (Scan)', view: true, create: true, edit: true, delete: true, approve: true },
        { feature: 'Quản lý Sửa chữa', view: true, create: true, edit: true, delete: true, approve: true },
        { feature: 'Truy vết Vòng đời', view: true, create: true, edit: true, delete: true, approve: true },
        { feature: 'Lịch sử hàng hóa', view: true, create: true, edit: true, delete: true, approve: true }
      ],
      'HỆ THỐNG & BẢO MẬT': [
        { feature: 'Quản lý Người dùng', view: true, create: true, edit: true, delete: true, approve: true },
        { feature: 'Phân quyền Vai trò', view: true, create: true, edit: true, delete: true, approve: true },
        { feature: 'Nhật ký Hoạt động', view: true, create: true, edit: true, delete: true, approve: true }
      ]
    }
  },
  {
    id: 'role-2',
    name: 'Warehouse Manager',
    description: 'Trưởng kho, quản lý hoạt động kho',
    userCount: 2,
    permissions: {
        'BÁO CÁO & PHÂN TÍCH': [
            { feature: 'Tổng quan', view: true, create: false, edit: false, delete: false, approve: false },
            { feature: 'Báo cáo nhập, xuất, tồn', view: true, create: false, edit: false, delete: false, approve: false },
            { feature: 'Vật tư chậm luân chuyển', view: true, create: false, edit: false, delete: false, approve: false },
            { feature: 'Định mức tồn kho an toàn', view: true, create: false, edit: false, delete: false, approve: false }
        ],
        'KẾ HOẠCH & MUA SẮM': [
            { feature: 'Yêu cầu Vật tư/Hàng hóa', view: true, create: false, edit: false, delete: false, approve: false },
            { feature: 'Yêu cầu vật tư chờ duyệt', view: false, create: false, edit: false, delete: false, approve: false },
            { feature: 'Yêu cầu Mua sắm', view: true, create: false, edit: false, delete: false, approve: false },
            { feature: 'Yêu cầu Mua sắm chờ duyệt', view: false, create: false, edit: false, delete: false, approve: false },
            { feature: 'Quản lý Đấu thầu', view: true, create: false, edit: false, delete: false, approve: false }
        ],
        'DỮ LIỆU DANH MỤC': [
            { feature: 'Danh mục Vật tư/Hàng hóa', view: true, create: true, edit: true, delete: false, approve: false },
            { feature: 'Danh mục Kho', view: true, create: true, edit: true, delete: true, approve: false },
            { feature: 'Nhà cung cấp', view: true, create: true, edit: true, delete: false, approve: false },
            { feature: 'Các danh mục khác', view: true, create: false, edit: true, delete: false, approve: false }
        ],
        'VẬN HÀNH KHO': [
            { feature: 'Nhập kho (Inbound)', view: true, create: true, edit: true, delete: true, approve: true },
            { feature: 'Kiểm tra Chất lượng (KCS)', view: true, create: true, edit: true, delete: false, approve: true },
            { feature: 'Xếp hàng vào kho', view: true, create: true, edit: true, delete: false, approve: false },
            { feature: 'Cất hàng nhanh', view: true, create: true, edit: false, delete: false, approve: false },
            { feature: 'Xuất kho (Outbound)', view: true, create: true, edit: true, delete: true, approve: false },
            { feature: 'Lấy hàng (Picking)', view: true, create: true, edit: true, delete: false, approve: false },
            { feature: 'Xuất khẩn cấp', view: true, create: true, edit: false, delete: false, approve: false },
            { feature: 'Kiểm kê (Stock Take)', view: true, create: true, edit: true, delete: true, approve: true },
            { feature: 'Kiểm kê (Scan)', view: true, create: true, edit: false, delete: false, approve: false },
            { feature: 'Quản lý Sửa chữa', view: true, create: true, edit: true, delete: false, approve: false },
            { feature: 'Truy vết Vòng đời', view: true, create: false, edit: false, delete: false, approve: false },
            { feature: 'Lịch sử hàng hóa', view: true, create: false, edit: false, delete: false, approve: false }
        ],
        'HỆ THỐNG & BẢO MẬT': [
            { feature: 'Quản lý Người dùng', view: true, create: false, edit: false, delete: false, approve: false },
            { feature: 'Phân quyền Vai trò', view: false, create: false, edit: false, delete: false, approve: false },
            { feature: 'Nhật ký Hoạt động', view: true, create: false, edit: false, delete: false, approve: false }
        ]
    }
  },
  {
    id: 'role-3',
    name: 'Operator',
    description: 'Nhân viên vận hành, sử dụng vật tư',
    userCount: 10,
    permissions: {
        'BÁO CÁO & PHÂN TÍCH': [
            { feature: 'Tổng quan', view: false, create: false, edit: false, delete: false, approve: false },
            { feature: 'Báo cáo nhập, xuất, tồn', view: false, create: false, edit: false, delete: false, approve: false },
            { feature: 'Vật tư chậm luân chuyển', view: false, create: false, edit: false, delete: false, approve: false },
            { feature: 'Định mức tồn kho an toàn', view: false, create: false, edit: false, delete: false, approve: false }
        ],
        'KẾ HOẠCH & MUA SẮM': [
            { feature: 'Yêu cầu Vật tư/Hàng hóa', view: true, create: true, edit: true, delete: false, approve: false },
            { feature: 'Yêu cầu vật tư chờ duyệt', view: false, create: false, edit: false, delete: false, approve: false },
            { feature: 'Yêu cầu Mua sắm', view: false, create: false, edit: false, delete: false, approve: false },
            { feature: 'Yêu cầu Mua sắm chờ duyệt', view: false, create: false, edit: false, delete: false, approve: false },
            { feature: 'Quản lý Đấu thầu', view: false, create: false, edit: false, delete: false, approve: false }
        ],
        'DỮ LIỆU DANH MỤC': [
            { feature: 'Danh mục Vật tư/Hàng hóa', view: true, create: false, edit: false, delete: false, approve: false },
            { feature: 'Danh mục Kho', view: false, create: false, edit: false, delete: false, approve: false },
            { feature: 'Nhà cung cấp', view: false, create: false, edit: false, delete: false, approve: false },
            { feature: 'Các danh mục khác', view: false, create: false, edit: false, delete: false, approve: false }
        ],
        'VẬN HÀNH KHO': [
            { feature: 'Nhập kho (Inbound)', view: false, create: false, edit: false, delete: false, approve: false },
            { feature: 'Kiểm tra Chất lượng (KCS)', view: false, create: false, edit: false, delete: false, approve: false },
            { feature: 'Xếp hàng vào kho', view: false, create: false, edit: false, delete: false, approve: false },
            { feature: 'Cất hàng nhanh', view: true, create: true, edit: false, delete: false, approve: false },
            { feature: 'Xuất kho (Outbound)', view: false, create: false, edit: false, delete: false, approve: false },
            { feature: 'Lấy hàng (Picking)', view: true, create: true, edit: false, delete: false, approve: false },
            { feature: 'Xuất khẩn cấp', view: true, create: true, edit: false, delete: false, approve: false },
            { feature: 'Kiểm kê (Stock Take)', view: true, create: false, edit: false, delete: false, approve: false },
            { feature: 'Kiểm kê (Scan)', view: true, create: true, edit: false, delete: false, approve: false },
            { feature: 'Quản lý Sửa chữa', view: true, create: false, edit: false, delete: false, approve: false },
            { feature: 'Truy vết Vòng đời', view: true, create: false, edit: false, delete: false, approve: false },
            { feature: 'Lịch sử hàng hóa', view: true, create: false, edit: false, delete: false, approve: false }
        ],
        'HỆ THỐNG & BẢO MẬT': [
            { feature: 'Quản lý Người dùng', view: false, create: false, edit: false, delete: false, approve: false },
            { feature: 'Phân quyền Vai trò', view: false, create: false, edit: false, delete: false, approve: false },
            { feature: 'Nhật ký Hoạt động', view: false, create: false, edit: false, delete: false, approve: false }
        ]
    }
  },
  {
    id: 'role-4',
    name: 'Planner',
    description: 'Nhân viên kế hoạch vật tư, mua sắm',
    userCount: 3,
    permissions: {
        'BÁO CÁO & PHÂN TÍCH': [
            { feature: 'Tổng quan', view: true, create: false, edit: false, delete: false, approve: false },
            { feature: 'Báo cáo nhập, xuất, tồn', view: true, create: false, edit: false, delete: false, approve: false },
            { feature: 'Vật tư chậm luân chuyển', view: true, create: false, edit: false, delete: false, approve: false },
            { feature: 'Định mức tồn kho an toàn', view: true, create: true, edit: true, delete: false, approve: false }
        ],
        'KẾ HOẠCH & MUA SẮM': [
            { feature: 'Yêu cầu Vật tư/Hàng hóa', view: true, create: false, edit: false, delete: false, approve: false },
            { feature: 'Yêu cầu vật tư chờ duyệt', view: true, create: false, edit: false, delete: false, approve: false },
            { feature: 'Yêu cầu Mua sắm', view: true, create: true, edit: true, delete: false, approve: false },
            { feature: 'Yêu cầu Mua sắm chờ duyệt', view: false, create: false, edit: false, delete: false, approve: false },
            { feature: 'Quản lý Đấu thầu', view: true, create: true, edit: true, delete: false, approve: false }
        ],
        'DỮ LIỆU DANH MỤC': [
            { feature: 'Danh mục Vật tư/Hàng hóa', view: true, create: true, edit: true, delete: false, approve: false },
            { feature: 'Danh mục Kho', view: true, create: false, edit: false, delete: false, approve: false },
            { feature: 'Nhà cung cấp', view: true, create: true, edit: true, delete: true, approve: false },
            { feature: 'Các danh mục khác', view: true, create: false, edit: false, delete: false, approve: false }
        ],
        'VẬN HÀNH KHO': [
            { feature: 'Nhập kho (Inbound)', view: true, create: false, edit: false, delete: false, approve: false },
            { feature: 'Kiểm tra Chất lượng (KCS)', view: true, create: false, edit: false, delete: false, approve: false },
            { feature: 'Xếp hàng vào kho', view: false, create: false, edit: false, delete: false, approve: false },
            { feature: 'Cất hàng nhanh', view: false, create: false, edit: false, delete: false, approve: false },
            { feature: 'Xuất kho (Outbound)', view: true, create: false, edit: false, delete: false, approve: false },
            { feature: 'Lấy hàng (Picking)', view: false, create: false, edit: false, delete: false, approve: false },
            { feature: 'Xuất khẩn cấp', view: false, create: false, edit: false, delete: false, approve: false },
            { feature: 'Kiểm kê (Stock Take)', view: true, create: false, edit: false, delete: false, approve: false },
            { feature: 'Kiểm kê (Scan)', view: false, create: false, edit: false, delete: false, approve: false },
            { feature: 'Quản lý Sửa chữa', view: true, create: false, edit: false, delete: false, approve: false },
            { feature: 'Truy vết Vòng đời', view: true, create: false, edit: false, delete: false, approve: false },
            { feature: 'Lịch sử hàng hóa', view: true, create: false, edit: false, delete: false, approve: false }
        ],
        'HỆ THỐNG & BẢO MẬT': [
            { feature: 'Quản lý Người dùng', view: false, create: false, edit: false, delete: false, approve: false },
            { feature: 'Phân quyền Vai trò', view: false, create: false, edit: false, delete: false, approve: false },
            { feature: 'Nhật ký Hoạt động', view: true, create: false, edit: false, delete: false, approve: false }
        ]
    }
  },
  {
    id: 'role-5',
    name: 'Manager',
    description: 'Cấp quản lý, trưởng phòng ban, có quyền xem báo cáo và phê duyệt.',
    userCount: 5,
    permissions: {
        'BÁO CÁO & PHÂN TÍCH': [
            { feature: 'Tổng quan', view: true, create: false, edit: false, delete: false, approve: false },
            { feature: 'Báo cáo nhập, xuất, tồn', view: true, create: false, edit: false, delete: false, approve: false },
            { feature: 'Vật tư chậm luân chuyển', view: true, create: false, edit: false, delete: false, approve: false },
            { feature: 'Định mức tồn kho an toàn', view: true, create: false, edit: false, delete: false, approve: false }
        ],
        'KẾ HOẠCH & MUA SẮM': [
            { feature: 'Yêu cầu Vật tư/Hàng hóa', view: true, create: false, edit: false, delete: false, approve: false },
            { feature: 'Yêu cầu vật tư chờ duyệt', view: true, create: false, edit: false, delete: false, approve: true },
            { feature: 'Yêu cầu Mua sắm', view: true, create: false, edit: false, delete: false, approve: false },
            { feature: 'Yêu cầu Mua sắm chờ duyệt', view: true, create: false, edit: false, delete: false, approve: true },
            { feature: 'Quản lý Đấu thầu', view: true, create: false, edit: false, delete: false, approve: false }
        ],
        'DỮ LIỆU DANH MỤC': [
            { feature: 'Danh mục Vật tư/Hàng hóa', view: true, create: false, edit: false, delete: false, approve: false },
            { feature: 'Danh mục Kho', view: true, create: false, edit: false, delete: false, approve: false },
            { feature: 'Nhà cung cấp', view: true, create: false, edit: false, delete: false, approve: false },
            { feature: 'Các danh mục khác', view: true, create: false, edit: false, delete: false, approve: false }
        ],
        'VẬN HÀNH KHO': [
            { feature: 'Nhập kho (Inbound)', view: true, create: false, edit: false, delete: false, approve: false },
            { feature: 'Kiểm tra Chất lượng (KCS)', view: true, create: false, edit: false, delete: false, approve: false },
            { feature: 'Xếp hàng vào kho', view: true, create: false, edit: false, delete: false, approve: false },
            { feature: 'Cất hàng nhanh', view: true, create: false, edit: false, delete: false, approve: false },
            { feature: 'Xuất kho (Outbound)', view: true, create: false, edit: false, delete: false, approve: false },
            { feature: 'Lấy hàng (Picking)', view: true, create: false, edit: false, delete: false, approve: false },
            { feature: 'Xuất khẩn cấp', view: true, create: false, edit: false, delete: false, approve: false },
            { feature: 'Kiểm kê (Stock Take)', view: true, create: false, edit: false, delete: false, approve: false },
            { feature: 'Kiểm kê (Scan)', view: true, create: false, edit: false, delete: false, approve: false },
            { feature: 'Quản lý Sửa chữa', view: true, create: false, edit: false, delete: false, approve: false },
            { feature: 'Truy vết Vòng đời', view: true, create: false, edit: false, delete: false, approve: false },
            { feature: 'Lịch sử hàng hóa', view: true, create: false, edit: false, delete: false, approve: false }
        ],
        'HỆ THỐNG & BẢO MẬT': [
            { feature: 'Quản lý Người dùng', view: false, create: false, edit: false, delete: false, approve: false },
            { feature: 'Phân quyền Vai trò', view: false, create: false, edit: false, delete: false, approve: false },
            { feature: 'Nhật ký Hoạt động', view: true, create: false, edit: false, delete: false, approve: false }
        ]
    }
  }
];

export const sampleMaterialRequests: MaterialRequest[] = Array.from({ length: 25 }, (_, i) => {
    const statuses: MaterialRequest['status'][] = ["Mới", "Chờ duyệt", "Đã duyệt", "Hoàn thành", "Từ chối", "Đã hủy"];
    const priorities: MaterialRequest['priority'][] = ["Bình thường", "Khẩn cấp"];
    const departments = ["PX Vận hành 1", "PX Vận hành 2", "PX Sửa chữa Cơ", "PX Sửa chữa Điện", "PX TĐH-ĐK"];
    const requesters = ["Nguyễn Văn An", "Trần Thị Bình", "Lê Văn Cường", "Phạm Thị Dung", "Hoàng Văn Em"];

    const status = statuses[i % statuses.length];
    let step = 1;
    if (status === 'Chờ duyệt') step = 2;
    else if (status === 'Đã duyệt') step = 3;
    else if (status === 'Hoàn thành' || status === 'Đã hủy') step = 4;

    const request: Partial<MaterialRequest> = {
        id: `YCVT-2024-${String(i + 1).padStart(3, '0')}`,
        requesterName: requesters[i % requesters.length],
        requesterDept: departments[i % departments.length],
        reason: `Bảo dưỡng định kỳ tổ máy GT1${i % 2 + 1}`,
        requestDate: new Date(Date.now() - (i * 24 * 3600 * 1000)).toISOString(),
        priority: priorities[i % priorities.length],
        status: status,
        items: [
            { id: `item-${i}-1`, materialId: `mat-${i % 10 + 1}`, materialCode: `PM-MECH-PUMP-00${i % 5 + 1}`, materialName: `Bạc đạn ${6200 + i}`, partNumber: `${6200 + i}-2RS`, unit: "Cái", requestedQuantity: (i % 5 + 1) * 2, stock: 20 + i, notes: "" },
            { id: `item-${i}-2`, materialId: `mat-${i % 10 + 11}`, materialCode: `PM-ELEC-SEN-0${i % 3 + 1}`, materialName: `Cảm biến áp suất ${i + 1} bar`, partNumber: `PTX-50${i}`, unit: "Cái", requestedQuantity: i % 3 + 1, stock: 10, notes: "Kiểm tra dải đo" }
        ],
        step: step,
    };
    
    if (status === 'Từ chối') {
        request.rejectionReason = 'Không có trong kế hoạch';
    }
    
    return JSON.parse(JSON.stringify(request));
});

export const samplePurchaseRequests: PurchaseRequest[] = Array.from({ length: 25 }, (_, i) => {
    const statuses: PurchaseRequest['status'][] = ["Mới", "Chờ duyệt", "Đã duyệt", "Hoàn thành", "Từ chối", "Đã hủy"];
    const sources: PurchaseRequest['source'][] = ["Trong nước", "Nhập khẩu"];
    const fundingSources = ["SCL", "DTXD", "Khác"];
    const requesters = ["Phạm Thị Dung", "Lê Văn Cường", "Trần Thị Bình"];
    const departments = ["Phòng Kế hoạch", "Ban Giám đốc", "Kho Vật tư"];

    const status = statuses[i % statuses.length];
    let step = 1;
    if (status === 'Chờ duyệt') step = 2;
    else if (status === 'Đã duyệt') step = 3;
    else if (status === 'Hoàn thành' || status === 'Đã hủy') step = 4;

    const items: PurchaseRequestItem[] = Array.from({ length: (i % 3) + 1 }, (__, j) => {
        const quantity = (i + j + 1) * 2;
        const price = (i + 1) * 100000 + (j + 1) * 5000;
        return {
            id: `pr-item-${i}-${j}`,
            materialId: `mat-${i + j}`,
            materialRequestId: `YCVT-2024-${String(i + 1).padStart(3, '0')}`,
            materialRequestItemId: `item-${i}-1`,
            materialCode: `PM-MECH-VALVE-00${j + 1}`,
            name: `Van cầu DN${50 + j * 10}`,
            partNumber: `VLV-DN${50 + j * 10}`,
            unit: 'Cái',
            quantity: quantity,
            estimatedPrice: price,
            suggestedSupplier: 'Siemens Energy Global GmbH & Co. KG',
        };
    });
    
    const totalAmount = items.reduce((sum, item) => sum + item.quantity * item.estimatedPrice, 0);

    const request: Partial<PurchaseRequest> = {
        id: `PR-2024-${String(i + 1).padStart(3, '0')}`,
        requestDate: new Date(Date.now() - (i * 2 * 24 * 3600 * 1000)).toISOString(),
        requesterName: requesters[i % requesters.length],
        requesterDept: departments[i % departments.length],
        description: `Mua sắm cho công tác sửa chữa định kỳ ${fundingSources[i % fundingSources.length]}`,
        source: sources[i % sources.length],
        fundingSource: fundingSources[i % fundingSources.length],
        totalAmount: totalAmount,
        status: status,
        items: items,
        step: step,
    };
    
    if (status === 'Từ chối') {
        request.rejectionReason = 'Vượt ngân sách kế hoạch';
    }

    // Clean undefined fields
    return JSON.parse(JSON.stringify(request));
});

export const sampleBiddings: BiddingPackage[] = Array.from({ length: 25 }, (_, i) => {
    const statuses: BiddingPackage['status'][] = ["Đang mời thầu", "Đã mở thầu", "Đang chấm thầu", "Hoàn thành", "Đã hủy"];
    const methods: BiddingPackage['method'][] = ["Đấu thầu rộng rãi", "Chỉ định thầu", "Chào hàng cạnh tranh"];
    const suppliers = ["Siemens Energy Global GmbH & Co. KG", "General Electric (GE Power)", "Công ty TNHH Kỹ thuật Tự động V.A.T", "LILAMA", "PTSC M&C"];
    
    const status = statuses[i % statuses.length];
    let step = 1;
    switch (status) {
        case "Đang mời thầu": step = 1; break;
        case "Đã mở thầu": step = 2; break;
        case "Đang chấm thầu": step = 3; break;
        case "Hoàn thành": step = 4; break;
        case "Đã hủy": step = 4; break;
    }

    const items: BiddingItem[] = Array.from({ length: (i % 4) + 2 }, (__, j) => ({
        id: `bidding-item-${i}-${j}`,
        name: `Hạng mục ${j + 1}: Cung cấp ${['van', 'bơm', 'cảm biến', 'bạc đạn'][j % 4]}`,
        unit: 'Bộ',
        quantity: (j + 1) * 5,
        amount: ((j + 1) * 5) * ((i + 1) * 150000),
    }));

    const totalAmount = items.reduce((sum, item) => sum + item.amount, 0);

    const pkg: BiddingPackage = {
        id: `TB-2024-${String(i + 1).padStart(3, '0')}`,
        name: `Gói thầu ${i + 1}: ${['Cung cấp vật tư điện', 'Cung cấp vật tư cơ khí', 'Dịch vụ sửa chữa'][i % 3]}`,
        purchaseRequestId: `PR-2024-${String(i + 1).padStart(3, '0')}`,
        estimatedPrice: totalAmount,
        method: methods[i % methods.length],
        status: status,
        step: step,
        openingDate: new Date(Date.now() - ((30 - i) * 24 * 3600 * 1000)).toISOString(),
        closingDate: new Date(Date.now() - ((20 - i) * 24 * 3600 * 1000)).toISOString(),
        items: items,
    };

    if (status === 'Hoàn thành') {
        pkg.result = {
            winner: suppliers[i % suppliers.length],
            winningPrice: totalAmount * (0.9 - (i % 10) * 0.01),
            technicalScore: `${85 + (i % 10)}/100`,
            negotiationStatus: 'Hoàn tất',
        };
    }

    return pkg;
});

export const sampleInboundReceipts: InboundReceipt[] = Array.from({ length: 25 }, (_, i) => {
    const statuses: InboundReceipt['status'][] = ["Mới", "Chờ duyệt", "Đã duyệt", "KCS & Hồ sơ", "Chờ xếp hàng", "Hoàn thành", "Đã hủy"];
    const types: InboundReceipt['inboundType'][] = ['Theo PO', 'Sau Sửa chữa', 'Hàng Mượn', 'Hoàn trả'];
    const partners = ["Siemens Energy Global GmbH & Co. KG", "General Electric (GE Power)", "Công ty TNHH Kỹ thuật Tự động V.A.T", "LILAMA", "PTSC M&C"];
    
    const status = statuses[i % statuses.length];
    let step = 1;
    switch (status) {
        case "Mới": step = 1; break;
        case "Chờ duyệt": step = 2; break;
        case "Đã duyệt": step = 3; break;
        case "KCS & Hồ sơ": step = 4; break;
        case "Chờ xếp hàng": step = 5; break;
        case "Hoàn thành": case "Đã hủy": step = 6; break;
    }

    const items: InboundReceiptItem[] = Array.from({ length: (i % 3) + 2 }, (__, j) => {
        const isSerial = j % 2 === 0;
        
        const orderedQuantity = Math.floor(20 + (i * 1.5) + (j * 5));
        const receivedQuantity = i > 5 ? Math.floor(orderedQuantity * (i % 4) / 4.5) : 0;
        const remainingToReceive = orderedQuantity - receivedQuantity;
        let receivingQuantity = remainingToReceive > 0 ? Math.max(1, Math.floor(remainingToReceive / ((j % 2) + 1))) : 0;

        if (receivingQuantity > 0 && isSerial) {
            receivingQuantity = 1;
        }

        if (i % 11 == 0 && j == 0) {
            // special case: over-delivery
            receivingQuantity = receivingQuantity + 1;
        }

        return {
            id: `inbound-item-${i}-${j}`,
            materialCode: `PM-ELEC-SEN-00${j + 1}`,
            materialName: `Cảm biến loại ${j + 1}`,
            unit: 'Cái',
            managementType: isSerial ? 'Serial' : 'Batch',
            orderedQuantity: orderedQuantity,
            receivedQuantity: receivedQuantity,
            receivingQuantity: receivingQuantity,
            serialBatch: isSerial ? `SN-ABC-${i}${j}` : `BATCH-${i}${j}`,
            location: `PM1-A-01-01-0${j + 1}`,
            kcs: true,
            kcsResult: (i % 4 !== 0) ? 'passed' : undefined,
        };
    });

    const documents: InboundReceiptDocument[] = [
        { id: `doc-${i}-1`, type: 'Invoice', fileName: `INV-2024-${i + 1}.pdf` },
        { id: `doc-${i}-2`, type: 'Packing List', fileName: `PKL-2024-${i + 1}.pdf` },
        { id: `doc-${i}-3`, type: 'Certificate of Origin', fileName: `CO-2024-${i + 1}.pdf` },
    ];

    const receipt: Partial<InboundReceipt> = {
        id: `PNK-2024-${String(i + 1).padStart(3, '0')}`,
        inboundType: types[i % types.length],
        reference: `PO-2024-${String(i + 1).padStart(3, '0')}`,
        inboundDate: new Date(Date.now() - (i * 1.5 * 24 * 3600 * 1000)).toISOString(),
        partner: partners[i % partners.length],
        status: status,
        step: step,
        items: items,
        documents: documents,
    };
    
    return JSON.parse(JSON.stringify(receipt));
});


export const sampleActivityLogs: ActivityLog[] = [
    { id: 'log-1', timestamp: new Date().toISOString(), user: { name: 'Nguyễn Văn A', avatarUrl: 'https://i.pravatar.cc/150?u=a' }, action: 'Tạo', target: { type: 'Yêu cầu Vật tư', id: 'YCVT-2025-001' }, details: 'Tạo yêu cầu mới cho PX Vận hành 1' },
    { id: 'log-2', timestamp: new Date(Date.now() - 3600000).toISOString(), user: { name: 'Trần Thị B', avatarUrl: 'https://i.pravatar.cc/150?u=b' }, action: 'Duyệt', target: { type: 'Yêu cầu Vật tư', id: 'YCVT-2025-001' }, details: 'Phê duyệt yêu cầu YCVT-2025-001' },
    { id: 'log-3', timestamp: new Date(Date.now() - 7200000).toISOString(), user: { name: 'Phạm Thị D', avatarUrl: 'https://i.pravatar.cc/150?u=d' }, action: 'Cập nhật', target: { type: 'Vật tư', id: 'PM-ELEC-GT-001' }, details: 'Cập nhật tồn kho tối thiểu từ 2 lên 5' },
    { id: 'log-4', timestamp: new Date(Date.now() - 86400000).toISOString(), user: { name: 'Hoàng Văn E', avatarUrl: 'https://i.pravatar.cc/150?u=e' }, action: 'Đăng nhập', target: { type: 'Hệ thống', id: 'Authentication' }, details: 'Đăng nhập thành công từ IP 192.168.1.100' },
];

export const sampleOutboundVouchers: OutboundVoucher[] = Array.from({ length: 25 }, (_, i) => {
    const statuses: OutboundVoucher['status'][] = ["Đã xuất", "Chờ xuất", "Đang soạn hàng", "Đã hủy"];
    const purposes: OutboundVoucher['purpose'][] = ['Cấp O&M', 'Khẩn cấp', 'Cho mượn', 'Đi Sửa chữa'];
    const departments = ["PX Vận hành 1", "PX Vận hành 2", "PX Sửa chữa Cơ", "PX Sửa chữa Điện", "PX TĐH-ĐK"];
    const receivers = ["Nguyễn Văn An", "Trần Thị Bình", "Lê Văn Cường", "Phạm Thị Dung", "Hoàng Văn Em"];

    const status = statuses[i % statuses.length];
    let step = 2; // Default for 'Chờ xuất'
    if (status === 'Đang soạn hàng') step = 3;
    else if (status === 'Đã xuất') step = 4;
    
    const items: OutboundVoucherItem[] = Array.from({ length: (i % 3) + 1 }, (__, j) => {
        const isSerial = j % 2 === 0;
        return {
            id: `outbound-item-${i}-${j}`,
            materialId: `mat-pump-${j + 1}`,
            materialCode: `PM-MECH-PUMP-00${j + 1}`,
            materialName: `Bơm ly tâm loại ${j + 1}`,
            unit: 'Bộ',
            managementType: isSerial ? 'Serial' : 'Batch',
            requestedQuantity: (j + 1) * 2,
            issuedQuantity: (j + 1) * 2,
            pickLocationSuggestion: `PM1-A-01-01-0${j + 1}`,
            actualSerial: isSerial ? `SN-XYZ-${i}${j}` : ``,
        };
    });

    const voucher: OutboundVoucher = {
        id: `PXK-2024-${String(i + 1).padStart(3, '0')}`,
        purpose: purposes[i % purposes.length],
        materialRequestId: `YCVT-2024-${String(i + 1).padStart(3, '0')}`,
        department: departments[i % departments.length],
        receiverName: receivers[i % receivers.length],
        reason: `Sửa chữa định kỳ tổ máy GT1${i % 2 + 1}`,
        status: status,
        step: step,
        issueDate: new Date(Date.now() - (i * 1.2 * 24 * 3600 * 1000)).toISOString(),
        items: items,
    };
    
    return JSON.parse(JSON.stringify(voucher));
});

export const sampleStockTakes: StockTake[] = Array.from({ length: 25 }, (_, i) => {
    const statuses: StockTake['status'][] = ["Đã hoàn thành", "Đang tiến hành", "Đã hủy"];
    const areas: StockTake['area'][] = ["Toàn bộ", "Khu A", "Khu B", "Kho Lạnh"];
    const leaders = ["Trần Văn Kho", "Nguyễn Thị An", "Lê Văn Bình"];

    const status = statuses[i % statuses.length];
    
    const results: StockTakeResult[] = Array.from({ length: (i % 5) + 5 }, (__, j) => {
        const bookQty = Math.floor(Math.random() * 50) + 10;
        let actualQty = bookQty;
        if (i % 3 !== 0) { // 2/3 of the time, quantities match
             // no change
        } else { // 1/3 of the time, create a discrepancy
            actualQty = bookQty + Math.floor(Math.random() * 5) - 2;
            if (actualQty < 0) actualQty = 0;
        }

        return {
            id: `st-res-${i}-${j}`,
            materialId: `mat-pump-${j + 1}`,
            materialCode: `PM-MECH-PUMP-00${j + 1}`,
            materialName: `Bơm ly tâm loại ${j+1}`,
            location: `PM1-A-01-0${j % 2 + 1}-0${j % 2 + 1}`,
            bookQuantity: bookQty,
            actualQuantity: actualQty,
            notes: bookQty !== actualQty ? 'Lệch số lượng' : 'Khớp',
        };
    });

    const stockTake: StockTake = {
        id: `KK-2024-${String(i + 1).padStart(3, '0')}`,
        name: `Đợt kiểm kê Quý ${(i % 4) + 1}/2024 - ${areas[i % areas.length]}`,
        date: new Date(Date.now() - (i * 15 * 24 * 3600 * 1000)).toISOString(),
        status: status,
        area: areas[i % areas.length],
        leader: leaders[i % leaders.length],
        results: results
    };
    
    return JSON.parse(JSON.stringify(stockTake));
});

export const sampleRepairItems: RepairItem[] = [];

// This function is only for demonstration purposes.
// In a real application, you would fetch this from a database.
export async function getGoodsHistory(serialNumber: string): Promise<{ material?: Material; history?: GoodsHistoryEvent[] }> {
    // Simulate network delay
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    if (serialNumber !== '39X00139M41734000013') {
        return { material: undefined, history: undefined };
    }

    const material: Material = {
        id: "mat-1",
        name: "Dell Edge Gateway 5000",
        nameEn: "Dell Edge Gateway 5000",
        code: "PM-SVR-GW-001",
        partNo: "Dell-5000",
        managementType: "Serial",
        category: "Phụ tùng máy chủ",
        unit: "Cái",
        status: "Cũ nhưng dùng được",
        stock: 1,
        manufacturer: "Dell EMC",
        origin: "USA",
        serialNumber: "39X00139M41734000013",
        chassisPn: 'A00',
        chassisSn: '39X00139M4173400000C',
        stockAge: "6 tháng",
        supplierWarranty: "14/08/2026",
        serviceWarranty: "14/08/2026",
        originAsPerCustomer: "USA",
        originOnDocs: "USA",
        warrantyCount: 2,
        lifespan: '2 năm',
    };
    
    const history: GoodsHistoryEvent[] = [
        {
            id: 'ev-1',
            type: 'outbound-customer',
            title: 'Xuất kho cho Khách hàng',
            timestamp: '2025-08-14T10:30:00Z',
            subEvents: [
                { step: 1, title: 'Tạo Yêu cầu Xuất', actor: 'Nguyễn Văn A', timestamp: '2025-08-14T08:00:00Z', refId: 'DNX-2025-021' },
                { step: 2, title: 'Lấy hàng khỏi kho', actor: 'Trần Văn Kho', timestamp: '2025-08-14T09:15:00Z', refId: 'PICK-2025-033'},
                { step: 3, title: 'Đóng gói & Chuẩn bị', actor: 'Lê Thị C', timestamp: '2025-08-14T09:45:00Z'},
                { step: 4, title: 'Hoàn tất Giao hàng', actor: 'Nguyễn Văn A', timestamp: '2025-08-14T10:30:00Z', refId: 'DO-2025-028' },
            ]
        },
        {
            id: 'ev-2',
            type: 'inbound-po',
            title: 'Nhập kho từ Nhà cung cấp',
            timestamp: '2025-02-10T14:00:00Z',
            subEvents: [
                { step: 1, title: 'Tạo Đơn hàng Mua sắm (PO)', actor: 'Phòng Mua sắm', timestamp: '2025-01-15T11:00:00Z', refId: 'PO-2025-005' },
                { step: 2, title: 'Nhận hàng từ NCC', actor: 'Tổ nhận hàng', timestamp: '2025-02-10T09:00:00Z' },
                { step: 3, title: 'Kiểm tra Chất lượng (KCS)', actor: 'Ban nghiệm thu', timestamp: '2025-02-10T11:30:00Z' },
                { step: 4, title: 'Hoàn tất Nhập kho (GRN)', actor: 'Trần Văn Kho', timestamp: '2025-02-10T14:00:00Z', refId: 'PNK-2025-008' },
            ]
        }
    ];

    return { material, history };
}

    