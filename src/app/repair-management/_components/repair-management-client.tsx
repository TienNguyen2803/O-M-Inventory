
"use client";

import { useState, useMemo } from "react";
import { PageHeader } from "@/components/page-header";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Plus } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { format } from "date-fns";
import { useCollection } from "@/firebase/firestore/use-collection";
import { collection } from "firebase/firestore";
import { useFirestore, useMemoFirebase } from "@/firebase";
import type { RepairItem } from "@/lib/types";

const Breadcrumbs = () => (
  <div className="text-sm text-muted-foreground mb-1">
    <span className="cursor-pointer hover:text-primary">Vận hành Kho</span>
    <span className="mx-2">/</span>
    <span className="font-medium text-foreground">Quản lý Sửa chữa</span>
  </div>
);

export function RepairManagementClient() {
  const firestore = useFirestore();
  const repairItemsCollection = useMemoFirebase(() => (firestore ? collection(firestore, "repair_items") : null), [firestore]);
  const { data: repairItems, loading } = useCollection<RepairItem>(repairItemsCollection);

  const getStatusBadgeClass = (status: RepairItem["status"]) => {
    switch (status) {
      case "Chờ gửi đi":
        return "bg-gray-200 text-gray-800";
      case "Đang sửa chữa":
        return "bg-yellow-100 text-yellow-800";
      case "Đã sửa xong":
        return "bg-blue-100 text-blue-800";
      case "Đã trả về":
        return "bg-green-100 text-green-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  return (
    <div className="space-y-4">
      <PageHeader
        title="Quản lý Sửa chữa & Luân chuyển"
        description="Theo dõi vật tư/hàng hóa, thiết bị được gửi đi sửa chữa, bảo hành hoặc hiệu chuẩn."
        breadcrumbs={<Breadcrumbs />}
      >
        <Button>
          <Plus className="mr-2 h-4 w-4" /> Tạo Yêu cầu Sửa chữa
        </Button>
      </PageHeader>

      <Card>
        <CardHeader>
          <CardTitle>Danh sách Vật tư/Hàng hóa đang Sửa chữa</CardTitle>
          <CardDescription>
            Tổng cộng có {repairItems?.length || 0} mục đang được theo dõi.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Mã VT/HH</TableHead>
                <TableHead>Tên VT/Hàng hóa / Serial</TableHead>
                <TableHead>NCC Sửa chữa</TableHead>
                <TableHead>Ngày gửi</TableHead>
                <TableHead>Ngày hẹn trả</TableHead>
                <TableHead>Tình trạng</TableHead>
                <TableHead>Thao tác</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell colSpan={7} className="h-24 text-center">Đang tải...</TableCell>
                </TableRow>
              ) : repairItems && repairItems.length > 0 ? (
                repairItems.map((item) => (
                  <TableRow key={item.id}>
                    <TableCell className="text-muted-foreground">{item.materialCode}</TableCell>
                    <TableCell>
                      <div className="font-medium">{item.materialName}</div>
                      <div className="text-xs text-muted-foreground">{item.serialNumber}</div>
                    </TableCell>
                    <TableCell>{item.supplier}</TableCell>
                    <TableCell>{format(new Date(item.sentDate), "dd/MM/yyyy")}</TableCell>
                    <TableCell className="font-medium">{format(new Date(item.expectedReturnDate), "dd/MM/yyyy")}</TableCell>
                    <TableCell>
                      <Badge variant="outline" className={cn("font-semibold", getStatusBadgeClass(item.status))}>
                        {item.status}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <Button variant="ghost" size="sm">
                         Chi tiết
                      </Button>
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={7} className="h-24 text-center">Không có dữ liệu.</TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
