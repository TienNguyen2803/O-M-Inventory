

'use client';

import { useState } from "react";
import {
  ArrowUp,
  CircleDollarSign,
  FileText,
  FlaskConical,
  Package,
  ShieldCheck,
  Snowflake,
  AlertTriangle as Warning,
  Wrench,
} from "lucide-react";
import {
  collection,
  limit,
  query,
  where,
} from "firebase/firestore";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Progress } from "@/components/ui/progress";
import { PageHeader } from "@/components/page-header";
import { DashboardCharts } from "./_components/dashboard-charts";
import { DashboardHeaderActions } from "./_components/dashboard-header-actions";
import { useFirestore, useMemoFirebase } from "@/firebase";
import { useCollection } from "@/firebase/firestore/use-collection";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";


export default function DashboardPage() {
  const firestore = useFirestore();
  
  const lowStockQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    return query(collection(firestore, "materials"), where("stock", "<", 100), limit(5));
  }, [firestore]);

  const { data: lowStockMaterials, loading } = useCollection<any>(lowStockQuery);
  
  const warehouseStatus = [
    {
      name: "Khu A (Vật tư)",
      usage: 65,
      icon: Package,
      color: "text-green-500",
    },
    { name: "Khu B (Dụng cụ)", usage: 85, icon: Wrench, color: "text-yellow-500" },
    {
      name: "Kho Lạnh",
      usage: 40,
      icon: Snowflake,
      color: "text-blue-500",
    },
    {
      name: "Kho Hóa chất",
      usage: 20,
      icon: FlaskConical,
      color: "text-purple-500",
    },
  ];
  


  return (
    <div className="space-y-2">
      <PageHeader
        title="Dashboard Quản lý Kho"
        description="Tổng hợp tình hình hoạt động kho Phú Mỹ"
      >
        <div className="flex items-center gap-2">
            <DashboardHeaderActions />
        </div>
      </PageHeader>
      <div className="grid gap-2 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium uppercase">
              Tổng giá trị tồn kho
            </CardTitle>
            <CircleDollarSign className="h-5 w-5 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">145.2 Tỷ VNĐ</div>
            <p className="flex items-center gap-1 text-xs text-green-600">
              <ArrowUp className="h-3 w-3" />
              5.2% so với tháng trước
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium uppercase">
              Cảnh báo tồn kho thấp
            </CardTitle>
            <Warning className="h-5 w-5 text-destructive" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">12 Mã</div>
            <p className="text-xs text-muted-foreground">Cần đặt hàng gấp</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium uppercase">
              Yêu cầu chờ duyệt
            </CardTitle>
            <FileText className="h-5 w-5 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">08 Phiếu</div>
            <p className="text-xs text-muted-foreground">
              Trong đó 3 Khẩn cấp
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium uppercase">
              Độ chính xác tồn kho
            </CardTitle>
            <ShieldCheck className="h-5 w-5 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">98.5%</div>
            <p className="text-xs text-muted-foreground">
              Đạt mục tiêu (&gt;98%)
            </p>
          </CardContent>
        </Card>
      </div>

      <DashboardCharts />

      <div className="grid grid-cols-1 gap-2 lg:grid-cols-2">
        <Card className="lg:col-span-1">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-base font-bold">
              Vật tư/Hàng hóa chiến lược (Thấp)
            </CardTitle>
            <Button variant="link" size="sm" className="p-0 h-auto">
              Xem tất cả
            </Button>
          </CardHeader>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Mã VT</TableHead>
                  <TableHead>Tên VT/Hàng hóa</TableHead>
                  <TableHead className="text-right">Tồn</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading ? (
                  <TableRow>
                    <TableCell colSpan={3} className="h-24 text-center">
                      Đang tải...
                    </TableCell>
                  </TableRow>
                ) : lowStockMaterials && lowStockMaterials.length > 0 ? (
                  lowStockMaterials?.map((item: any) => (
                    <TableRow key={item.id}>
                      <TableCell className="text-xs">{item.code}</TableCell>
                      <TableCell className="font-medium">{item.name}</TableCell>
                      <TableCell className="text-right">
                        <span className="font-semibold text-red-600">{item.stock.toLocaleString()}</span>
                      </TableCell>
                    </TableRow>
                  ))
                ) : (
                    <TableRow>
                        <TableCell colSpan={3} className="h-24 text-center text-muted-foreground">
                            Không có dữ liệu tồn kho thấp.
                        </TableCell>
                    </TableRow>
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        <div className="grid grid-cols-1 gap-2">
          <Card>
            <CardHeader>
              <CardTitle className="text-base font-bold">
                Trạng thái sức chứa kho
              </CardTitle>
            </CardHeader>
            <CardContent className="grid grid-cols-2 gap-2">
              {warehouseStatus.map((item) => (
                <div key={item.name} className="rounded-lg border p-3">
                  <div className="flex items-center justify-between">
                    <p className="text-sm font-medium">{item.name}</p>
                    <item.icon className={`h-5 w-5 ${item.color}`} />
                  </div>
                  <div className="mt-2">
                    <p className="text-lg font-bold">{item.usage}%</p>
                    <Progress value={item.usage} className="h-2 mt-1" />
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
