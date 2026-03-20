"use client";

import { useState, useMemo, useEffect } from "react";
import type { InboundReceipt } from "@/lib/types";
import { PageHeader } from "@/components/page-header";
import { Button } from "@/components/ui/button";
import { Eye, ChevronLeft, ChevronRight, ShieldCheck } from "lucide-react";
import { Card, CardContent, CardFooter, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";
import { format } from "date-fns";
import { KcsForm, type KcsFormValues } from "./kcs-form";
import { useCollection } from "@/firebase/firestore/use-collection";
import { collection, doc, updateDoc } from "firebase/firestore";
import { useFirestore, useMemoFirebase } from "@/firebase";
import { Badge } from "@/components/ui/badge";

const Breadcrumbs = () => (
  <div className="text-sm text-muted-foreground mb-1">
    <span className="cursor-pointer hover:text-primary">Vận hành Kho</span>
    <span className="mx-2">/</span>
    <span className="font-medium text-foreground">Kiểm tra Chất lượng (KCS)</span>
  </div>
);

export function KcsClient() {
  const firestore = useFirestore();
  const receiptsCollection = useMemoFirebase(() => (firestore ? collection(firestore, "inbound_receipts") : null), [firestore]);
  const { data: receipts, loading } = useCollection<InboundReceipt>(receiptsCollection);
  const { toast } = useToast();

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [selectedReceipt, setSelectedReceipt] = useState<InboundReceipt | null>(null);

  const kcsPendingReceipts = useMemo(() => {
    if (!receipts) return [];
    return receipts.filter(
      (receipt) =>
        receipt.status === "Đã duyệt" || receipt.status === "KCS & Hồ sơ"
    );
  }, [receipts]);

  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;
  const totalPages = Math.ceil(kcsPendingReceipts.length / itemsPerPage);
  const paginatedReceipts = kcsPendingReceipts.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );
  const startItem = (currentPage - 1) * itemsPerPage + 1;
  const endItem = Math.min(currentPage * itemsPerPage, kcsPendingReceipts.length);

  const handleInspect = (receipt: InboundReceipt) => {
    setSelectedReceipt(receipt);
    setIsFormOpen(true);
  };
  
  const handleFormSubmit = (values: KcsFormValues) => {
    if (!selectedReceipt || !firestore) return;

    const allItemsPassed = values.items.every(item => (item.kcsFailedQty ?? 0) === 0);
    const allDocsPassed = values.documents.every(doc => doc.kcsResult === 'passed');

    const updatedItems = selectedReceipt.items?.map(originalItem => {
      const formItem = values.items.find(i => i.id === originalItem.id);
      if (formItem) {
        const failedQty = formItem.kcsFailedQty ?? 0;
        const passedQty = originalItem.receivingQuantity - failedQty;

        // Destructure to remove legacy fields that are no longer used in the form.
        // This prevents sending `undefined` for them to Firestore.
        const { kcsResult, kcsNotes, ...restOfOriginalItem } = originalItem;
        
        return { 
          ...restOfOriginalItem,
          kcsPassedQty: passedQty, 
          kcsFailedQty: failedQty, 
          kcsFailedNotes: formItem.kcsFailedNotes || '', // Ensure it's a string
        };
      }
      return originalItem;
    });
    
    const updatedDocs = selectedReceipt.documents?.map(doc => {
      const formDoc = values.documents.find(d => d.id === doc.id);
      return formDoc ? { ...doc, kcsResult: formDoc.kcsResult, kcsNotes: formDoc.kcsNotes } : doc;
    });
    
    const updatedReceipt: InboundReceipt = {
      ...selectedReceipt,
      items: updatedItems,
      documents: updatedDocs,
      status: allItemsPassed && allDocsPassed ? "Chờ xếp hàng" : "KCS & Hồ sơ",
      step: allItemsPassed && allDocsPassed ? 5 : 4,
    };
    
    const docRef = doc(firestore, "inbound_receipts", updatedReceipt.id);
    updateDoc(docRef, updatedReceipt as any);

    setIsFormOpen(false);
    toast({
      title: "Hoàn tất KCS",
      description: allItemsPassed && allDocsPassed
        ? `Phiếu nhập "${updatedReceipt.id}" đã được chuyển sang trạng thái "Chờ xếp hàng".`
        : `Đã lưu kết quả KCS cho phiếu nhập "${updatedReceipt.id}". Hàng không đạt cần được xử lý.`,
    });
  };

  const getStatusBadgeClass = (status: InboundReceipt["status"]) => {
    switch (status) {
      case "Mới":
        return "bg-gray-200 text-gray-800";
      case "Chờ duyệt":
        return "bg-yellow-100 text-yellow-800";
      case "Đã duyệt":
        return "bg-blue-100 text-blue-800";
      case "KCS & Hồ sơ":
        return "bg-cyan-100 text-cyan-800";
      case "Chờ xếp hàng":
        return "bg-orange-100 text-orange-800";
      case "Hoàn thành":
        return "bg-green-100 text-green-800";
      case "Đã hủy":
        return "bg-red-100 text-red-800";
      case "Từ chối":
          return "bg-orange-100 text-orange-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  return (
    <div className="w-full space-y-4">
      <PageHeader
        title="Kiểm tra Chất lượng (KCS)"
        breadcrumbs={<Breadcrumbs />}
        description="Xác nhận chất lượng và hồ sơ cho các lô hàng mới nhập."
      />

      <Card>
        <CardHeader>
            <CardTitle>Phiếu nhập chờ kiểm tra</CardTitle>
            <CardDescription>
                Có {kcsPendingReceipts.length} phiếu nhập đang chờ kiểm tra chất lượng và hồ sơ.
            </CardDescription>
        </CardHeader>
        <CardContent className="pt-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>SỐ PHIẾU</TableHead>
                <TableHead>NGÀY NHẬP</TableHead>
                <TableHead>ĐỐI TÁC (NCC)</TableHead>
                <TableHead>TRẠNG THÁI</TableHead>
                <TableHead className="text-center">SỐ LƯỢNG MỤC</TableHead>
                <TableHead className="w-[150px]">THAO TÁC</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                <TableRow><TableCell colSpan={6} className="h-24 text-center">Đang tải...</TableCell></TableRow>
              ) : paginatedReceipts.length > 0 ? (
                paginatedReceipts.map((receipt) => (
                  <TableRow key={receipt.id}>
                    <TableCell className="font-medium text-primary">{receipt.id}</TableCell>
                    <TableCell>{format(new Date(receipt.inboundDate), "dd/MM/yyyy")}</TableCell>
                    <TableCell>{receipt.partner}</TableCell>
                     <TableCell>
                      <Badge variant="outline" className={cn("font-semibold", getStatusBadgeClass(receipt.status))}>
                        {receipt.status}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-center">{receipt.items?.length || 0}</TableCell>
                    <TableCell>
                      <Button onClick={() => handleInspect(receipt)}>
                        <ShieldCheck className="mr-2 h-4 w-4" />
                        Kiểm tra
                      </Button>
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={6} className="h-24 text-center text-muted-foreground">
                    Không có phiếu nhập nào cần kiểm tra.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
        <CardFooter className="flex items-center justify-between pt-4">
          <div className="text-sm text-muted-foreground">
            Hiển thị {kcsPendingReceipts.length > 0 ? startItem : 0}-{endItem} trên {kcsPendingReceipts.length} bản ghi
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
            {Array.from({ length: totalPages }, (_, i) => i + 1).map(page => (
              <Button
                key={page}
                variant={currentPage === page ? "default" : "outline"}
                size="icon"
                className="h-8 w-8"
                onClick={() => setCurrentPage(page)}
              >
                {page}
              </Button>
            ))}
            <Button
              variant="outline"
              size="icon"
              className="h-8 w-8"
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              disabled={currentPage === totalPages}
            >
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </CardFooter>
      </Card>

      <Dialog open={isFormOpen} onOpenChange={setIsFormOpen}>
        <DialogContent className="max-w-6xl">
          <DialogHeader>
            <DialogTitle>Kiểm tra chất lượng & Hồ sơ: {selectedReceipt?.id}</DialogTitle>
          </DialogHeader>
          <KcsForm
            receipt={selectedReceipt}
            onSubmit={handleFormSubmit}
            onCancel={() => setIsFormOpen(false)}
          />
        </DialogContent>
      </Dialog>
    </div>
  );
}
