
"use client";

import { useState } from "react";
import {
  writeBatch,
  doc,
} from "firebase/firestore";
import {
  Loader2,
  Database,
  Users,
  Award,
  Truck,
  ClipboardList,
  ClipboardCheck,
  ShoppingBasket,
  Wrench,
  Warehouse,
  MapPin,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { PageHeader } from "@/components/page-header";
import { useFirestore } from "@/firebase";
import { useToast } from "@/hooks/use-toast";
import { warehouseLocations, sampleSuppliers, sampleUsers, sampleRoles, sampleActivityLogs, sampleRepairItems, sampleBiddings, sampleStockTakes, sampleOutboundVouchers, sampleInboundReceipts, sampleMaterialRequests, samplePurchaseRequests, sampleFunctionalLocations } from "@/lib/data";
import { masterDataCategories } from "@/lib/data-master";

const Breadcrumbs = () => (
  <div className="text-sm text-muted-foreground mb-1">
    <span className="cursor-pointer hover:text-primary">Dữ liệu & Danh mục</span>
    <span className="mx-2">/</span>
    <span className="font-medium text-foreground">Dữ liệu Mẫu</span>
  </div>
);

export function SampleDataClient() {
  const firestore = useFirestore();
  const { toast } = useToast();
  const [isSeeding, setIsSeeding] = useState<string | null>(null);
  
  const handleSeedData = async (type: string, data: any[], collectionName: string, idField: string = 'id') => {
    if (!firestore) {
      toast({
        variant: "destructive",
        title: "Lỗi",
        description: "Không thể kết nối tới cơ sở dữ liệu.",
      });
      return;
    }
    setIsSeeding(type);
    try {
      const batch = writeBatch(firestore);
      data.forEach((item) => {
        const docRef = doc(firestore, collectionName, item[idField]);
        batch.set(docRef, item);
      });
      await batch.commit();
      toast({
        title: "Thành công!",
        description: `Đã đưa ${data.length} mục mẫu vào collection "${collectionName}".`,
      });
    } catch (error) {
      console.error(`Error seeding ${collectionName}:`, error);
      toast({
        variant: "destructive",
        title: "Đã có lỗi xảy ra",
        description: `Không thể đưa dữ liệu ${collectionName} vào DB. Vui lòng thử lại.`,
      });
    } finally {
      setIsSeeding(null);
    }
  };

  return (
    <div className="space-y-4">
       <PageHeader
        title="Quản lý Dữ liệu Mẫu"
        breadcrumbs={<Breadcrumbs />}
        description="Sử dụng các tác vụ bên dưới để đưa dữ liệu mẫu vào cơ sở dữ liệu Firestore của bạn."
      />
      <Card>
        <CardHeader>
            <CardTitle className="text-base font-bold">Tác vụ Dữ liệu Mẫu</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
            <p className="text-sm text-muted-foreground">
                Nhấn nút bên dưới để đưa dữ liệu mẫu vào cơ sở dữ liệu.
            </p>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                <Button onClick={() => handleSeedData('warehouses', warehouseLocations, 'warehouses')} disabled={!!isSeeding}>
                    {isSeeding === 'warehouses' ? <Loader2 className="mr-2 h-4 w-4 animate-spin"/> : <Warehouse className="mr-2 h-4 w-4"/>}
                    {isSeeding === 'warehouses' ? 'Đang xử lý...' : 'Dữ liệu Kho'}
                </Button>
                <Button onClick={() => handleSeedData('functionalLocations', sampleFunctionalLocations, 'functional_locations')} disabled={!!isSeeding}>
                    {isSeeding === 'functionalLocations' ? <Loader2 className="mr-2 h-4 w-4 animate-spin"/> : <MapPin className="mr-2 h-4 w-4"/>}
                    {isSeeding === 'functionalLocations' ? 'Đang xử lý...' : 'Dữ liệu Vị trí Lắp đặt'}
                </Button>
                <Button onClick={() => handleSeedData('suppliers', sampleSuppliers, 'suppliers')} disabled={!!isSeeding}>
                    {isSeeding === 'suppliers' ? <Loader2 className="mr-2 h-4 w-4 animate-spin"/> : <Users className="mr-2 h-4 w-4"/>}
                    {isSeeding === 'suppliers' ? 'Đang xử lý...' : 'Dữ liệu NCC'}
                </Button>
                <Button onClick={() => handleSeedData('users', sampleUsers, 'users')} disabled={!!isSeeding}>
                    {isSeeding === 'users' ? <Loader2 className="mr-2 h-4 w-4 animate-spin"/> : <Users className="mr-2 h-4 w-4"/>}
                    {isSeeding === 'users' ? 'Đang xử lý...' : 'Dữ liệu Người dùng'}
                </Button>
                <Button onClick={() => handleSeedData('roles', sampleRoles, 'roles')} disabled={!!isSeeding}>
                    {isSeeding === 'roles' ? <Loader2 className="mr-2 h-4 w-4 animate-spin"/> : <Users className="mr-2 h-4 w-4"/>}
                    {isSeeding === 'roles' ? 'Đang xử lý...' : 'Dữ liệu Vai trò'}
                </Button>
                <Button onClick={() => handleSeedData('mr', sampleMaterialRequests, 'material-requests')} disabled={!!isSeeding}>
                    {isSeeding === 'mr' ? <Loader2 className="mr-2 h-4 w-4 animate-spin"/> : <ClipboardCheck className="mr-2 h-4 w-4"/>}
                    {isSeeding === 'mr' ? 'Đang xử lý...' : 'Dữ liệu Yêu cầu VT'}
                </Button>
                <Button onClick={() => handleSeedData('pr', samplePurchaseRequests, 'purchase-requests')} disabled={!!isSeeding}>
                    {isSeeding === 'pr' ? <Loader2 className="mr-2 h-4 w-4 animate-spin"/> : <ShoppingBasket className="mr-2 h-4 w-4"/>}
                    {isSeeding === 'pr' ? 'Đang xử lý...' : 'Dữ liệu Yêu cầu MS'}
                </Button>
                <Button onClick={() => handleSeedData('biddings', sampleBiddings, 'biddings')} disabled={!!isSeeding}>
                    {isSeeding === 'biddings' ? <Loader2 className="mr-2 h-4 w-4 animate-spin"/> : <Award className="mr-2 h-4 w-4"/>}
                    {isSeeding === 'biddings' ? 'Đang xử lý...' : 'Dữ liệu Đấu thầu'}
                </Button>
                <Button onClick={() => handleSeedData('inbound', sampleInboundReceipts, 'inbound_receipts')} disabled={!!isSeeding}>
                    {isSeeding === 'inbound' ? <Loader2 className="mr-2 h-4 w-4 animate-spin"/> : <Truck className="mr-2 h-4 w-4"/>}
                    {isSeeding === 'inbound' ? 'Đang xử lý...' : 'Dữ liệu Nhập kho'}
                </Button>
                <Button onClick={() => handleSeedData('outbound', sampleOutboundVouchers, 'outbound_vouchers')} disabled={!!isSeeding}>
                    {isSeeding === 'outbound' ? <Loader2 className="mr-2 h-4 w-4 animate-spin"/> : <Truck className="mr-2 h-4 w-4"/>}
                    {isSeeding === 'outbound' ? 'Đang xử lý...' : 'Dữ liệu Xuất kho'}
                </Button>
                <Button onClick={() => handleSeedData('stocktakes', sampleStockTakes, 'stock_takes')} disabled={!!isSeeding}>
                    {isSeeding === 'stocktakes' ? <Loader2 className="mr-2 h-4 w-4 animate-spin"/> : <ClipboardList className="mr-2 h-4 w-4"/>}
                    {isSeeding === 'stocktakes' ? 'Đang xử lý...' : 'Dữ liệu Kiểm kê'}
                </Button>
                <Button onClick={() => handleSeedData('repairs', sampleRepairItems, 'repair_items')} disabled={!!isSeeding}>
                    {isSeeding === 'repairs' ? <Loader2 className="mr-2 h-4 w-4 animate-spin"/> : <Wrench className="mr-2 h-4 w-4"/>}
                    {isSeeding === 'repairs' ? 'Đang xử lý...' : 'Dữ liệu Sửa chữa'}
                </Button>
                <Button onClick={() => handleSeedData('activity', sampleActivityLogs, 'activity_logs')} disabled={!!isSeeding}>
                    {isSeeding === 'activity' ? <Loader2 className="mr-2 h-4 w-4 animate-spin"/> : <ClipboardList className="mr-2 h-4 w-4"/>}
                    {isSeeding === 'activity' ? 'Đang xử lý...' : 'Dữ liệu Hoạt động'}
                </Button>
                <Button onClick={() => handleSeedData('masterData', masterDataCategories, 'master_data_categories')} disabled={!!isSeeding}>
                    {isSeeding === 'masterData' ? <Loader2 className="mr-2 h-4 w-4 animate-spin"/> : <Database className="mr-2 h-4 w-4"/>}
                    {isSeeding === 'masterData' ? 'Đang xử lý...' : 'Dữ liệu Danh mục chung'}
                </Button>
            </div>
        </CardContent>
      </Card>
    </div>
  );
}

    