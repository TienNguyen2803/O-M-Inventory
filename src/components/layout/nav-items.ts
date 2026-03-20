import {
  LayoutDashboard,
  Package,
  ArrowDownToLine,
  ArrowUpFromLine,
  Warehouse,
  Users,
  ClipboardCheck,
  ShoppingBasket,
  Award,
  ClipboardList,
  History,
  UserCog,
  KeyRound,
  ScrollText,
  Hourglass,
  GaugeCircle,
  Archive,
  ScanLine,
  PackageSearch,
  Truck,
  QrCode,
  ShieldCheck,
  ThumbsUp,
  Database,
  MapPin,
} from "lucide-react";

export const navItems = [
  {
    group: "BÁO CÁO & PHÂN TÍCH",
    items: [
      { href: "/", label: "Tổng quan", icon: LayoutDashboard },
      {
        href: "/reports/inventory",
        label: "Báo cáo nhập, xuất, tồn",
        icon: ClipboardList,
      },
      {
        href: "/reports/slow-moving",
        label: "Vật tư chậm luân chuyển",
        icon: Hourglass,
      },
      {
        href: "/reports/safety-stock",
        label: "Định mức tồn kho an toàn",
        icon: GaugeCircle,
      },
    ],
  },
  {
    group: "KẾ HOẠCH & MUA SẮM",
    items: [
      {
        href: "/material-requests",
        label: "Yêu cầu Vật tư/Hàng hóa",
        icon: ClipboardCheck,
      },
      {
        href: "/material-requests/approvals",
        label: "Yêu cầu vật tư chờ duyệt",
        icon: ThumbsUp,
      },
      {
        href: "/purchase-requests",
        label: "Yêu cầu Mua sắm",
        icon: ShoppingBasket,
      },
      {
        href: "/purchase-requests/approvals",
        label: "Yêu cầu Mua sắm chờ duyệt",
        icon: ThumbsUp,
      },
      { href: "/biddings", label: "Quản lý Đấu thầu", icon: Award },
    ],
  },
  {
    group: "VẬN HÀNH KHO",
    items: [
      { href: "/inbound", label: "Nhập kho (Inbound)", icon: ArrowDownToLine },
      { href: "/kcs", label: "Kiểm tra Chất lượng (KCS)", icon: ShieldCheck },
      { href: "/put-away", label: "Xếp hàng vào kho", icon: Archive },
      { href: "/quick-store", label: "Cất hàng nhanh", icon: ScanLine },
      { href: "/outbound", label: "Xuất kho (Outbound)", icon: ArrowUpFromLine },
      { href: "/picking", label: "Lấy hàng (Picking)", icon: PackageSearch },
      { href: "/quick-issue", label: "Xuất khẩn cấp", icon: Truck },
      {
        href: "/stock-take",
        label: "Kiểm kê (Stock Take)",
        icon: ClipboardList,
      },
      { href: "/stock-take-scan", label: "Kiểm kê (Scan)", icon: QrCode },
      { href: "/lifecycle", label: "Truy vết Vòng đời", icon: History },
    ],
  },
  {
    group: "DỮ LIỆU DANH MỤC",
    items: [
      { href: "/materials", label: "Danh mục Vật tư/Hàng hóa", icon: Package },
      { href: "/warehouses", label: "Danh mục Kho", icon: Warehouse },
      { href: "/functional-locations", label: "Vị trí Lắp đặt", icon: MapPin },
      { href: "/suppliers", label: "Nhà cung cấp", icon: Users },
      { href: "/other-categories", label: "Các danh mục khác", icon: Archive },
      { href: "/sample-data", label: "Dữ liệu Mẫu", icon: Database },
    ],
  },
  {
    group: "HỆ THỐNG & BẢO MẬT",
    items: [
      { href: "/users", label: "Quản lý Người dùng", icon: UserCog },
      { href: "/roles", label: "Phân quyền Vai trò", icon: KeyRound },
      { href: "/activity-log", label: "Nhật ký Hoạt động", icon: ScrollText },
    ],
  },
];

    