
"use client";

import React, { useState, useMemo, useEffect } from "react";
import type { StockTake, MasterDataCategory } from "@/lib/types";
import { PageHeader } from "@/components/page-header";
import { Button } from "@/components/ui/button";
import {
  Plus,
  Pencil,
  Trash2,
  Eye,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { format } from "date-fns";
import { Badge } from "@/components/ui/badge";
import { StockTakeForm, type StockTakeFormValues } from "./stock-take-form";
import { useCollection } from "@/firebase/firestore/use-collection";
import { collection, doc, setDoc, deleteDoc } from "firebase/firestore";
import { useFirestore, useMemoFirebase } from "@/firebase";

type StockTakesClientProps = {
  masterData: MasterDataCategory[];
};

const Breadcrumbs = () => (
  <div className="text-sm text-muted-foreground mb-1">
    <span className="cursor-pointer hover:text-primary">Trang chủ</span>
    <span className="mx-2">/</span>
    <span className="font-medium text-foreground">Kiểm kê kho</span>
  </div>
);

export function StockTakeClient({
  masterData,
}: StockTakesClientProps) {
  const firestore = useFirestore();
  const stockTakesCollection = useMemoFirebase(() => (firestore ? collection(firestore, "stock_takes") : null), [firestore]);
  const { data: stockTakes, loading } = useCollection<StockTake>(stockTakesCollection);
  const { toast } = useToast();

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [selectedStockTake, setSelectedStockTake] =
    useState<StockTake | null>(null);
  const [viewMode, setViewMode] = useState(false);

  const [searchQuery, setSearchQuery] = useState("");

  const stockTakeAreas = useMemo(() => masterData.find(cat => cat.id === 'stock-take-areas')?.items || [], [masterData]);

  const filteredStockTakes = useMemo(() => {
    if (!stockTakes) return [];
    return stockTakes.filter((st) => {
      const searchLower = searchQuery.toLowerCase();
      return (
        !searchQuery ||
        st.id.toLowerCase().includes(searchLower) ||
        st.name.toLowerCase().includes(searchLower)
      );
    });
  }, [stockTakes, searchQuery]);
  
  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery]);

  const totalPages = Math.ceil(filteredStockTakes.length / itemsPerPage);
  const paginatedStockTakes = filteredStockTakes.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );
  const startItem = (currentPage - 1) * itemsPerPage + 1;
  const endItem = Math.min(
    currentPage * itemsPerPage,
    filteredStockTakes.length
  );
  
  const handleAdd = () => {
    setSelectedStockTake({
      id: `KK-2025-Q4-${String((stockTakes?.length || 0) + 1).padStart(2, '0')}`,
      name: `Đợt kiểm kê cuối năm`,
      date: new Date().toISOString(),
      status: 'Đang tiến hành',
      area: 'Toàn bộ',
      leader: 'Trần Văn Kho',
      results: [],
    });
    setViewMode(false);
    setIsFormOpen(true);
  };
  
  const handleEdit = (st: StockTake) => {
    setSelectedStockTake(st);
    setViewMode(false);
    setIsFormOpen(true);
  };

  const handleView = (st: StockTake) => {
    setSelectedStockTake(st);
    setViewMode(true);
    setIsFormOpen(true);
  };

  const handleDelete = (id: string) => {
    if (!firestore) return;
    const docRef = doc(firestore, "stock_takes", id);
    deleteDoc(docRef);
    toast({
      title: "Thành công",
      description: `Đã xóa phiên kiểm kê ${id}.`,
      variant: "destructive",
    });
  };

  const handleFormSubmit = (values: StockTakeFormValues) => {
    if (viewMode || !firestore) {
      setIsFormOpen(false);
      return;
    }
    const isEditing = stockTakes?.some(st => st.id === values.id);

    const submittedData: StockTake = {
      ...selectedStockTake!,
      ...values,
      date: values.date.toISOString(),
      status: selectedStockTake?.status || 'Đang tiến hành',
      results: values.results || [],
    };
    
    const docRef = doc(firestore, "stock_takes", submittedData.id);
    setDoc(docRef, submittedData, { merge: true });
    
    setIsFormOpen(false);
    toast({
      title: "Thành công",
      description: isEditing ? "Đã cập nhật phiên kiểm kê." : "Đã tạo phiên kiểm kê mới.",
    });
  };


  const getStatusBadgeClass = (status: StockTake["status"]) => {
    switch (status) {
      case "Đã hoàn thành":
        return "bg-green-100 text-green-800";
      case "Đang tiến hành":
        return "bg-yellow-100 text-yellow-800";
      case "Đã hủy":
        return "bg-red-100 text-red-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };


  return (
    <div className="w-full space-y-4">
      <PageHeader title="Kiểm kê kho" breadcrumbs={<Breadcrumbs />}>
        <Button onClick={handleAdd}>
          <Plus className="mr-2 h-4 w-4" />
          Thêm mới
        </Button>
      </PageHeader>

      <Card>
        <CardContent className="pt-6">
          <div className="w-full max-w-sm">
            <label htmlFor="search" className="text-sm font-medium">Tìm kiếm</label>
            <Input
              id="search"
              placeholder="Tìm kiếm theo mã số, tên..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="mt-1"
            />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="pt-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>MÃ SỐ</TableHead>
                <TableHead>TÊN/THAM CHIẾU</TableHead>
                <TableHead>THÔNG TIN</TableHead>
                <TableHead>TRẠNG THÁI</TableHead>
                <TableHead className="w-[120px]">THAO TÁC</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                <TableRow><TableCell colSpan={5} className="h-24 text-center">Đang tải...</TableCell></TableRow>
              ) : paginatedStockTakes.length > 0 ? (
                paginatedStockTakes.map((st) => (
                  <TableRow key={st.id}>
                    <TableCell
                      className="font-medium text-primary hover:underline cursor-pointer"
                       onClick={() => handleView(st)}
                    >
                      {st.id}
                    </TableCell>
                    <TableCell>
                      {st.name}
                    </TableCell>
                    <TableCell className="text-muted-foreground">
                      {format(new Date(st.date), "dd/MM/yyyy")}
                    </TableCell>
                    <TableCell>
                      <Badge
                        className={cn(
                          "font-semibold",
                          getStatusBadgeClass(st.status)
                        )}
                        variant="outline"
                      >
                        {st.status}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center space-x-1">
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 text-muted-foreground"
                          onClick={() => handleView(st)}
                        >
                          <Eye className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 text-muted-foreground"
                          onClick={() => handleEdit(st)}
                        >
                          <Pencil className="h-4 w-4" />
                        </Button>
                        <AlertDialog>
                          <AlertDialogTrigger asChild>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-8 w-8 text-destructive/80 hover:text-destructive"
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </AlertDialogTrigger>
                          <AlertDialogContent>
                            <AlertDialogHeader>
                              <AlertDialogTitle>
                                Bạn có chắc chắn muốn xóa?
                              </AlertDialogTitle>
                              <AlertDialogDescription>
                                Hành động này không thể được hoàn tác. Phiên kiểm kê "
                                {st.id}" sẽ bị xóa vĩnh viễn.
                              </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                              <AlertDialogCancel>Hủy</AlertDialogCancel>
                              <AlertDialogAction
                                onClick={() => handleDelete(st.id)}
                                className="bg-destructive hover:bg-destructive/90"
                              >
                                Xóa
                              </AlertDialogAction>
                            </AlertDialogFooter>
                          </AlertDialogContent>
                        </AlertDialog>
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell
                    colSpan={5}
                    className="h-24 text-center text-muted-foreground"
                  >
                    Không tìm thấy phiên kiểm kê nào.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
        <CardFooter className="flex items-center justify-between pt-4">
          <div className="text-sm text-muted-foreground">
            Hiển thị {filteredStockTakes.length > 0 ? startItem : 0}-{endItem} trên {filteredStockTakes.length} bản ghi
          </div>
          <div className="flex items-center space-x-1">
            <Button
              variant="outline"
              size="icon"
              className="h-8 w-8"
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              disabled={currentPage === 1}
            >
              <ChevronLeft className="h-4 w-4" />
            </Button>
            {Array.from({ length: totalPages }, (_, i) => i + 1).map(
              (page) => (
                <Button
                  key={page}
                  variant={currentPage === page ? "default" : "outline"}
                  size="icon"
                  className="h-8 w-8"
                  onClick={() => setCurrentPage(page)}
                >
                  {page}
                </Button>
              )
            )}
            <Button
              variant="outline"
              size="icon"
              className="h-8 w-8"
              onClick={() =>
                setCurrentPage((p) => Math.min(totalPages, p + 1))
              }
              disabled={currentPage === totalPages}
            >
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </CardFooter>
      </Card>

      <Dialog open={isFormOpen} onOpenChange={setIsFormOpen}>
        <DialogContent className="max-w-4xl">
          <DialogHeader>
            <DialogTitle>
              {viewMode
                ? `Chi tiết Đợt kiểm kê: ${selectedStockTake?.id}`
                : stockTakes?.some(st => st.id === selectedStockTake?.id)
                ? `Cập nhật Đợt kiểm: ${selectedStockTake?.id}`
                : "Tạo Đợt kiểm kê mới"}
            </DialogTitle>
          </DialogHeader>
          <StockTakeForm
            stockTake={selectedStockTake}
            onSubmit={handleFormSubmit}
            onCancel={() => setIsFormOpen(false)}
            viewMode={viewMode}
            stockTakeAreas={stockTakeAreas}
          />
        </DialogContent>
      </Dialog>
    </div>
  );
}
