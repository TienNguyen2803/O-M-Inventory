
"use client";

import React, { useState, useMemo, useEffect } from "react";
import type { PurchaseRequest } from "@/lib/types";
import { PageHeader } from "@/components/page-header";
import { Button } from "@/components/ui/button";
import {
  ChevronLeft,
  ChevronRight,
  ThumbsUp,
  ThumbsDown,
  Eye,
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
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogDescription,
} from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { format } from "date-fns";
import { ApprovalDetails } from "./approval-details";
import { useCollection } from "@/firebase/firestore/use-collection";
import { collection, doc, updateDoc } from "firebase/firestore";
import { useFirestore, useMemoFirebase } from "@/firebase";

const Breadcrumbs = () => (
  <div className="text-sm text-muted-foreground mb-1">
    <span className="cursor-pointer hover:text-primary">Kế hoạch & Mua sắm</span>
    <span className="mx-2">/</span>
    <span className="font-medium text-foreground">Phê duyệt Yêu cầu Mua sắm</span>
  </div>
);

export function ApprovalsClient() {
  const firestore = useFirestore();
  const purchaseRequestsCollection = useMemoFirebase(
    () => (firestore ? collection(firestore, "purchase-requests") : null),
    [firestore]
  );
  const { data: requests, loading } = useCollection<PurchaseRequest>(
    purchaseRequestsCollection
  );
  const { toast } = useToast();

  const [isDetailOpen, setIsDetailOpen] = useState(false);
  const [isRejectDialogOpen, setIsRejectDialogOpen] = useState(false);
  const [selectedRequest, setSelectedRequest] =
    useState<PurchaseRequest | null>(null);
  const [rejectionReason, setRejectionReason] = useState("");

  const [searchQuery, setSearchQuery] = useState("");

  const pendingRequests = useMemo(() => {
    if (!requests) return [];
    return requests.filter((request) => {
        const searchLower = searchQuery.toLowerCase();
        const matchesSearch =
            !searchQuery ||
            request.id.toLowerCase().includes(searchLower) ||
            request.requesterName.toLowerCase().includes(searchLower) ||
            request.description.toLowerCase().includes(searchLower);

        return request.status === "Chờ duyệt" && matchesSearch;
    });
  }, [requests, searchQuery]);

  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery]);

  const totalPages = Math.ceil(pendingRequests.length / itemsPerPage);
  const paginatedRequests = pendingRequests.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );
  const startItem = (currentPage - 1) * itemsPerPage + 1;
  const endItem = Math.min(
    currentPage * itemsPerPage,
    pendingRequests.length
  );
  
  const handleOpenDetails = (request: PurchaseRequest) => {
    setSelectedRequest(request);
    setIsDetailOpen(true);
  };

  const handleApprove = async () => {
    if (!selectedRequest || !firestore) return;
    
    const requestDocRef = doc(firestore, "purchase-requests", selectedRequest.id);
    await updateDoc(requestDocRef, { status: "Đã duyệt", step: 3 });

    setIsDetailOpen(false);
    toast({
      title: "Đã phê duyệt",
      description: `Yêu cầu mua sắm ${selectedRequest.id} đã được phê duyệt.`,
    });
  };

  const handleOpenRejectDialog = () => {
    if (!selectedRequest) return;
    setIsDetailOpen(false);
    setIsRejectDialogOpen(true);
  };

  const handleConfirmReject = async () => {
    if (!selectedRequest || !rejectionReason.trim() || !firestore) {
        toast({
            variant: "destructive",
            title: "Lỗi",
            description: "Vui lòng nhập lý do từ chối."
        });
        return;
    };

    const requestDocRef = doc(firestore, "purchase-requests", selectedRequest.id);
    await updateDoc(requestDocRef, { status: "Từ chối", step: 1, rejectionReason: rejectionReason });
    
    setIsRejectDialogOpen(false);
    setRejectionReason("");
    toast({
      title: "Đã từ chối",
      description: `Yêu cầu mua sắm ${selectedRequest.id} đã bị từ chối.`,
      variant: "destructive",
    });
  };

  return (
    <div className="w-full space-y-2">
      <PageHeader 
        title="Phê duyệt Yêu cầu Mua sắm" 
        breadcrumbs={<Breadcrumbs />} 
        description={`Có ${pendingRequests.length} yêu cầu đang chờ bạn phê duyệt.`}
      />

       <Card>
        <CardContent className="pt-6">
          <div className="w-full max-w-sm">
            <Input
              placeholder="Tìm mã PR, người YC, nội dung..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="pt-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Mã PR</TableHead>
                <TableHead>Người YC</TableHead>
                <TableHead>Diễn giải</TableHead>
                <TableHead>Ngày tạo</TableHead>
                <TableHead className="text-right">Tổng tiền</TableHead>
                <TableHead className="w-[120px]">Thao tác</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell colSpan={6} className="h-24 text-center">Đang tải...</TableCell>
                </TableRow>
              ) : paginatedRequests.length > 0 ? (
                paginatedRequests.map((request) => (
                  <TableRow key={request.id}>
                    <TableCell
                      className="font-medium text-primary hover:underline cursor-pointer"
                      onClick={() => handleOpenDetails(request)}
                    >
                      {request.id}
                    </TableCell>
                    <TableCell>
                      <div>{request.requesterName}</div>
                      <div className="text-xs text-muted-foreground">
                        {request.requesterDept}
                      </div>
                    </TableCell>
                    <TableCell className="text-muted-foreground">
                      {request.description}
                    </TableCell>
                    <TableCell>
                      {format(new Date(request.requestDate), "dd/MM/yyyy")}
                    </TableCell>
                    <TableCell className="text-right font-medium">
                      {request.totalAmount.toLocaleString("vi-VN", { style: 'currency', currency: 'VND' })}
                    </TableCell>
                    <TableCell>
                      <Button onClick={() => handleOpenDetails(request)}>
                        <Eye className="mr-2 h-4 w-4" />
                        Xem & Duyệt
                      </Button>
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell
                    colSpan={6}
                    className="h-24 text-center text-muted-foreground"
                  >
                    Không có yêu cầu nào chờ phê duyệt.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
        <CardFooter className="flex items-center justify-between pt-4">
          <div className="text-sm text-muted-foreground">
            Hiển thị {pendingRequests.length > 0 ? startItem : 0}-{endItem} trên {pendingRequests.length} bản ghi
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
      
      {/* Detail & Action Dialog */}
      <Dialog open={isDetailOpen} onOpenChange={setIsDetailOpen}>
        <DialogContent className="max-w-7xl">
          <DialogHeader>
              <DialogTitle>
                Chi tiết Yêu cầu Mua sắm: {selectedRequest?.id}
              </DialogTitle>
          </DialogHeader>
          <ApprovalDetails request={selectedRequest} />
           <DialogFooter className="border-t pt-4">
            <Button variant="outline" onClick={() => setIsDetailOpen(false)}>
              Đóng
            </Button>
            <Button variant="destructive" onClick={handleOpenRejectDialog}>
              <ThumbsDown className="mr-2 h-4 w-4" />
              Từ chối
            </Button>
            <Button onClick={handleApprove}>
              <ThumbsUp className="mr-2 h-4 w-4" />
              Phê duyệt
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Rejection Reason Dialog */}
      <Dialog open={isRejectDialogOpen} onOpenChange={setIsRejectDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Lý do từ chối yêu cầu</DialogTitle>
            <DialogDescription>
              Vui lòng cung cấp lý do từ chối yêu cầu mua sắm "{selectedRequest?.id}".
            </DialogDescription>
          </DialogHeader>
          <div className="py-4">
            <Textarea 
                placeholder="Vật tư không cần thiết, sai thông số, v.v..."
                value={rejectionReason}
                onChange={(e) => setRejectionReason(e.target.value)}
                rows={4}
            />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsRejectDialogOpen(false)}>Hủy</Button>
            <Button variant="destructive" onClick={handleConfirmReject}>Xác nhận Từ chối</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

    