
"use client";

import React, { useState, useMemo, useEffect } from "react";
import type { InboundReceipt, MasterDataCategory } from "@/lib/types";
import { PageHeader } from "@/components/page-header";
import { Button } from "@/components/ui/button";
import {
  Plus,
  Pencil,
  Trash2,
  Eye,
  ChevronLeft,
  ChevronRight,
  Filter,
  Archive,
  Check,
  MoreHorizontal,
  ThumbsUp,
  ThumbsDown,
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
  DialogFooter,
  DialogDescription,
} from "@/components/ui/dialog";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { useToast } from "@/hooks/use-toast";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";
import { format } from "date-fns";
import { InboundForm, type InboundFormValues } from "./inbound-form";
import { InboundApprovalDetails } from "./inbound-approval-details";
import Link from "next/link";
import { useCollection } from "@/firebase/firestore/use-collection";
import {
  collection,
  doc,
  deleteDoc,
  setDoc,
  updateDoc,
} from "firebase/firestore";
import { useFirestore, useMemoFirebase } from "@/firebase";

type InboundClientProps = {
  masterData: MasterDataCategory[];
};

const Breadcrumbs = () => (
  <div className="text-sm text-muted-foreground mb-1">
    <span className="cursor-pointer hover:text-primary">Trang chủ</span>
    <span className="mx-2">/</span>
    <span className="font-medium text-foreground">Nhập kho</span>
  </div>
);

const Stepper = ({ currentStep }: { currentStep: number }) => {
  const steps = [
    { id: 1, name: "Mới" },
    { id: 2, name: "Chờ duyệt" },
    { id: 3, name: "Đã duyệt" },
    { id: 4, name: "KCS & Hồ sơ" },
    { id: 5, name: "Xếp hàng" },
    { id: 6, name: "Hoàn thành" },
  ];

  return (
    <div className="flex items-start justify-center">
      {steps.map((step, index) => {
        let iconBgClass = "bg-muted text-muted-foreground";
        let textColor = "text-muted-foreground";
        const icon = (() => {
            if (step.id < currentStep) {
              return <Check className="w-4 h-4" />;
            }
            if (step.id === currentStep) {
              if (step.name === 'Chờ duyệt') {
                return <MoreHorizontal className="w-4 h-4" />;
              }
              if (step.name === 'Đã duyệt') {
                return <Check className="w-4 h-4" />;
              }
            }
            return step.id;
        })();

        if (step.id < currentStep) {
          iconBgClass = "bg-green-500 text-white";
          textColor = "font-semibold text-green-600";
        } else if (step.id === currentStep) {
          iconBgClass = "bg-primary text-primary-foreground";
          textColor = "font-semibold text-primary";
        }
        
        return (
          <React.Fragment key={step.id}>
            <div className="flex flex-col items-center w-20 text-center">
              <div
                className={cn(
                  "w-7 h-7 rounded-full flex items-center justify-center font-bold text-base",
                  iconBgClass
                )}
              >
                {icon}
              </div>
              <p className={cn("text-xs mt-1", textColor)}>{step.name}</p>
            </div>
            {index < steps.length - 1 && (
              <div
                className={cn(
                  "h-0.5 mt-3.5 w-4",
                  step.id < currentStep ? "bg-green-500" : "bg-border"
                )}
              />
            )}
          </React.Fragment>
        );
      })}
    </div>
  );
};

export function InboundClient({ masterData }: InboundClientProps) {
  const firestore = useFirestore();
  const receiptsCollection = useMemoFirebase(
    () => (firestore ? collection(firestore, "inbound_receipts") : null),
    [firestore]
  );
  const { data: receipts, loading } =
    useCollection<InboundReceipt>(receiptsCollection);
  const { toast } = useToast();

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [selectedReceipt, setSelectedReceipt] =
    useState<InboundReceipt | null>(null);
  const [viewMode, setViewMode] = useState(false);
  const [isApprovalDialogOpen, setIsApprovalDialogOpen] = useState(false);
  const [isRejectDialogOpen, setIsRejectDialogOpen] = useState(false);
  const [rejectionReason, setRejectionReason] = useState("");

  // Filters
  const [searchQuery, setSearchQuery] = useState("");
  const [typeFilter, setTypeFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");

  const [isClient, setIsClient] = useState(false);

  const inboundTypes = useMemo(() => masterData.find(cat => cat.id === 'inbound-types')?.items || [], [masterData]);
  const inboundStatuses = useMemo(() => masterData.find(cat => cat.id === 'inbound-statuses')?.items || [], [masterData]);

  useEffect(() => {
    setIsClient(true);
  }, []);

  const filteredReceipts = useMemo(() => {
    if (!receipts) return [];
    return receipts.filter((receipt) => {
      const searchLower = searchQuery.toLowerCase();
      const matchesSearch =
        !searchQuery ||
        receipt.id.toLowerCase().includes(searchLower) ||
        receipt.reference.toLowerCase().includes(searchLower) ||
        receipt.partner.toLowerCase().includes(searchLower);

      const matchesType =
        typeFilter === "all" || receipt.inboundType === typeFilter;
      const matchesStatus =
        statusFilter === "all" || receipt.status === statusFilter;

      return matchesSearch && matchesType && matchesStatus;
    });
  }, [receipts, searchQuery, typeFilter, statusFilter]);

  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 6;

  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, typeFilter, statusFilter]);

  const totalPages = Math.ceil(filteredReceipts.length / itemsPerPage);
  const paginatedReceipts = filteredReceipts.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );
  const startItem = (currentPage - 1) * itemsPerPage + 1;
  const endItem = Math.min(
    currentPage * itemsPerPage,
    filteredReceipts.length
  );

  // Handlers
  const handleAdd = () => {
    const newReceiptTemplate: InboundReceipt = {
      id: `PNK-2025-${String((receipts?.length || 0) + 1).padStart(3, "0")}`,
      inboundType: "Theo PO",
      reference: "",
      inboundDate: new Date().toISOString(),
      partner: "",
      status: "Mới",
      step: 1,
      items: [],
      documents: [],
    };
    setSelectedReceipt(newReceiptTemplate);
    setViewMode(false);
    setIsFormOpen(true);
  };

  const handleEdit = (receipt: InboundReceipt) => {
    setSelectedReceipt(receipt);
    setViewMode(false);
    setIsFormOpen(true);
  };

  const handleView = (receipt: InboundReceipt) => {
    setSelectedReceipt(receipt);
    setViewMode(true);
    setIsFormOpen(true);
  };
  
  const handleOpenApprovalDialog = (receipt: InboundReceipt) => {
    setSelectedReceipt(receipt);
    setIsApprovalDialogOpen(true);
  };

  const handleDelete = async (id: string) => {
    if (!firestore) return;
    const docRef = doc(firestore, "inbound_receipts", id);
    await deleteDoc(docRef);
    toast({
      title: "Thành công",
      description: `Đã xóa phiếu nhập ${id}.`,
      variant: "destructive",
    });
  };

  const handleFormSubmit = async (values: InboundFormValues, action?: 'save_draft' | 'submit_approval') => {
    if (!firestore) return;
    const isNew = !receipts?.some(r => r.id === selectedReceipt?.id);
    
    let newStatus: InboundReceipt['status'] = selectedReceipt?.status || 'Mới';
    let newStep = selectedReceipt?.step || 1;
    let toastMessage = isNew ? "Đã tạo phiếu nhập mới." : "Đã cập nhật phiếu nhập.";

    if (action === 'submit_approval' && ['Mới', 'Từ chối'].includes(newStatus)) {
        newStatus = 'Chờ duyệt';
        newStep = 2;
        toastMessage = `Đã gửi phê duyệt phiếu nhập ${values.id}.`;
    } else if (action === 'save_draft') {
        newStatus = 'Mới';
        newStep = 1;
        toastMessage = isNew ? 'Đã lưu nháp phiếu nhập.' : 'Đã cập nhật phiếu nhập.';
    }

    const submittedReceipt: any = {
      ...selectedReceipt!,
      ...values,
      status: newStatus,
      step: newStep,
      inboundDate: values.inboundDate.toISOString(),
    };

    if (newStatus === 'Mới') {
        delete submittedReceipt.rejectionReason;
    }

    if (viewMode) {
      setIsFormOpen(false);
      return;
    }

    if (!isNew) {
      const docRef = doc(firestore, "inbound_receipts", submittedReceipt.id);
      await updateDoc(docRef, submittedReceipt as any);
    } else {
      const docRef = doc(firestore, "inbound_receipts", submittedReceipt.id);
      await setDoc(docRef, submittedReceipt);
    }
    setIsFormOpen(false);
    toast({
      title: "Thành công",
      description: toastMessage,
    });
  };

  const handleRecall = async (receiptId: string) => {
    if (!firestore) return;
    const docRef = doc(firestore, "inbound_receipts", receiptId);
    await updateDoc(docRef, { status: "Mới", step: 1 });
    setIsFormOpen(false);
    toast({
      title: 'Đã triệu hồi',
      description: `Phiếu nhập ${receiptId} đã được chuyển về trạng thái "Mới".`,
    });
  };
  
  const handleApprove = async () => {
    if (!selectedReceipt || !firestore) return;
    
    const docRef = doc(firestore, "inbound_receipts", selectedReceipt.id);
    await updateDoc(docRef, { status: "Đã duyệt", step: 3 });
    
    setIsApprovalDialogOpen(false);
    toast({
      title: "Đã phê duyệt",
      description: `Phiếu nhập kho ${selectedReceipt.id} đã được phê duyệt.`,
    });
  };

  const handleOpenRejectDialog = () => {
    if (!selectedReceipt) return;
    setIsApprovalDialogOpen(false);
    setIsRejectDialogOpen(true);
  };
  
  const handleConfirmReject = async () => {
    if (!selectedReceipt || !rejectionReason.trim() || !firestore) {
        toast({
            variant: "destructive",
            title: "Lỗi",
            description: "Vui lòng nhập lý do từ chối."
        });
        return;
    };
    
    const docRef = doc(firestore, "inbound_receipts", selectedReceipt.id);
    await updateDoc(docRef, { status: "Từ chối", step: 1, rejectionReason: rejectionReason });

    setIsRejectDialogOpen(false);
    setRejectionReason("");
    toast({
      title: "Đã từ chối",
      description: `Phiếu nhập kho ${selectedReceipt.id} đã bị từ chối.`,
      variant: "destructive",
    });
  };


  const getTypeBadgeClass = (type: InboundReceipt["inboundType"]) => {
    switch (type) {
      case "Theo PO":
        return "bg-blue-100 text-blue-800 border-blue-200";
      case "Sau Sửa chữa":
        return "bg-yellow-100 text-yellow-800 border-yellow-200";
      case "Hàng Mượn":
        return "bg-purple-100 text-purple-800 border-purple-200";
      case "Hoàn trả":
        return "bg-orange-100 text-orange-800 border-orange-200";
      default:
        return "bg-gray-100 text-gray-800 border-gray-200";
    }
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
  
  if (!isClient) {
    return null;
  }

  return (
    <TooltipProvider>
      <div className="w-full space-y-2">
        <PageHeader title="Nhập kho" breadcrumbs={<Breadcrumbs />}>
          <Button onClick={handleAdd}>
            <Plus className="mr-2 h-4 w-4" />
            Tạo Phiếu nhập
          </Button>
        </PageHeader>

        <Card>
          <CardContent className="pt-6">
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-4 items-end">
              <div className="space-y-1">
                <label className="text-sm font-medium">Loại nhập kho</label>
                <Select value={typeFilter} onValueChange={setTypeFilter}>
                  <SelectTrigger>
                    <SelectValue placeholder="-- Tất cả --" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">-- Tất cả --</SelectItem>
                    {inboundTypes.map(type => <SelectItem key={type.id} value={type.name}>{type.name}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1">
                <label className="text-sm font-medium">Tìm kiếm</label>
                <Input
                  placeholder="Số Phiếu, PO, Đối tác..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
              <div className="space-y-1">
                <label className="text-sm font-medium">Trạng thái</label>
                <Select value={statusFilter} onValueChange={setStatusFilter}>
                  <SelectTrigger>
                    <SelectValue placeholder="-- Tất cả --" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Tất cả</SelectItem>
                    {inboundStatuses.map(status => <SelectItem key={status.id} value={status.name}>{status.name}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <Button variant="outline">
                <Filter className="mr-2 h-4 w-4" />
                Lọc
              </Button>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>SỐ PHIẾU</TableHead>
                  <TableHead>LOẠI NHẬP</TableHead>
                  <TableHead>THAM CHIẾU</TableHead>
                  <TableHead>NGÀY NHẬP</TableHead>
                  <TableHead>ĐỐI TÁC</TableHead>
                  <TableHead>TRẠNG THÁI</TableHead>
                  <TableHead className="w-[120px]">THAO TÁC</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading ? (
                  <TableRow>
                    <TableCell
                      colSpan={7}
                      className="h-24 text-center text-muted-foreground"
                    >
                      Đang tải dữ liệu...
                    </TableCell>
                  </TableRow>
                ) : paginatedReceipts.length > 0 ? (
                  paginatedReceipts.map((receipt) => (
                    <TableRow key={receipt.id}>
                      <TableCell
                        className="font-medium text-primary hover:underline cursor-pointer"
                        onClick={() => handleView(receipt)}
                      >
                        {receipt.id}
                      </TableCell>
                      <TableCell>
                        <span
                          className={cn(
                            "rounded-md px-2.5 py-1 text-xs font-semibold border",
                            getTypeBadgeClass(receipt.inboundType)
                          )}
                        >
                          {receipt.inboundType}
                        </span>
                      </TableCell>
                      <TableCell className="text-muted-foreground">
                        {receipt.reference}
                      </TableCell>
                      <TableCell>
                        {format(new Date(receipt.inboundDate), "dd/MM/yyyy")}
                      </TableCell>
                      <TableCell>{receipt.partner}</TableCell>
                      <TableCell>
                        <span
                          className={cn(
                            "rounded-md px-2.5 py-1 text-xs font-semibold",
                            getStatusBadgeClass(receipt.status)
                          )}
                        >
                          {receipt.status}
                        </span>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center space-x-1">
                          {receipt.status === 'Chờ duyệt' && (
                            <Tooltip>
                              <TooltipTrigger asChild>
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  className="h-8 w-8 text-blue-600 hover:text-blue-700"
                                  onClick={() => handleOpenApprovalDialog(receipt)}
                                >
                                  <ThumbsUp className="h-4 w-4" />
                                </Button>
                              </TooltipTrigger>
                              <TooltipContent><p>Duyệt phiếu nhập</p></TooltipContent>
                            </Tooltip>
                          )}
                          {receipt.status === 'Chờ xếp hàng' && (
                             <Tooltip>
                              <TooltipTrigger asChild>
                                <Link href={`/put-away?receiptId=${receipt.id}`}>
                                  <Button variant="ghost" size="icon" className="h-8 w-8 text-primary">
                                    <Archive className="h-4 w-4" />
                                  </Button>
                                </Link>
                              </TooltipTrigger>
                              <TooltipContent><p>Xếp hàng vào kho</p></TooltipContent>
                            </Tooltip>
                          )}
                          <Tooltip>
                            <TooltipTrigger asChild>
                              <Button
                                variant="ghost"
                                size="icon"
                                className="h-8 w-8 text-muted-foreground"
                                onClick={() => handleView(receipt)}
                              >
                                <Eye className="h-4 w-4" />
                              </Button>
                            </TooltipTrigger>
                            <TooltipContent><p>Xem chi tiết</p></TooltipContent>
                          </Tooltip>

                          <Tooltip>
                            <TooltipTrigger asChild>
                              <Button
                                variant="ghost"
                                size="icon"
                                className="h-8 w-8 text-muted-foreground"
                                onClick={() => handleEdit(receipt)}
                                disabled={!['Mới', 'Từ chối'].includes(receipt.status)}
                              >
                                <Pencil className="h-4 w-4" />
                              </Button>
                            </TooltipTrigger>
                            <TooltipContent><p>Chỉnh sửa</p></TooltipContent>
                          </Tooltip>
                         
                          {receipt.status === 'Mới' && (
                            <AlertDialog>
                              <Tooltip>
                                  <TooltipTrigger asChild>
                                      <AlertDialogTrigger asChild>
                                          <Button
                                          variant="ghost"
                                          size="icon"
                                          className="h-8 w-8 text-destructive/80 hover:text-destructive"
                                          >
                                          <Trash2 className="h-4 w-4" />
                                          </Button>
                                      </AlertDialogTrigger>
                                  </TooltipTrigger>
                                  <TooltipContent><p>Xóa</p></TooltipContent>
                              </Tooltip>
                              <AlertDialogContent>
                                <AlertDialogHeader>
                                  <AlertDialogTitle>
                                    Bạn có chắc chắn muốn xóa?
                                  </AlertDialogTitle>
                                  <AlertDialogDescription>
                                    Hành động này không thể được hoàn tác. Phiếu
                                    nhập "{receipt.id}" sẽ bị xóa vĩnh viễn.
                                  </AlertDialogDescription>
                                </AlertDialogHeader>
                                <AlertDialogFooter>
                                  <AlertDialogCancel>Hủy</AlertDialogCancel>
                                  <AlertDialogAction
                                    onClick={() => handleDelete(receipt.id)}
                                    className="bg-destructive hover:bg-destructive/90"
                                  >
                                    Xóa
                                  </AlertDialogAction>
                                </AlertDialogFooter>
                              </AlertDialogContent>
                            </AlertDialog>
                          )}
                        </div>
                      </TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell
                      colSpan={7}
                      className="h-24 text-center text-muted-foreground"
                    >
                      Không tìm thấy phiếu nhập nào.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </CardContent>
          <CardFooter className="flex items-center justify-between pt-4">
            <div className="text-sm text-muted-foreground">
              Hiển thị {filteredReceipts.length > 0 ? startItem : 0}-{endItem} trên{" "}
              {filteredReceipts.length} bản ghi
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
          <DialogContent className="sm:max-w-7xl">
            <DialogHeader className="flex-row justify-between items-start">
              <div>
                <DialogTitle>
                  {viewMode
                    ? `Chi tiết Phiếu nhập: ${selectedReceipt?.id}`
                    : selectedReceipt?.id && receipts?.some((r) => r.id === selectedReceipt.id)
                    ? `Cập nhật Phiếu nhập: ${selectedReceipt?.id}`
                    : "Tạo Phiếu nhập mới"}
                </DialogTitle>
              </div>
              {selectedReceipt && <Stepper currentStep={selectedReceipt.step} />}
            </DialogHeader>
            <InboundForm
              receipt={selectedReceipt}
              onSubmit={handleFormSubmit}
              onRecall={handleRecall}
              onCancel={() => setIsFormOpen(false)}
              viewMode={viewMode}
              inboundTypes={inboundTypes}
            />
          </DialogContent>
        </Dialog>
        
        <Dialog open={isApprovalDialogOpen} onOpenChange={setIsApprovalDialogOpen}>
          <DialogContent className="max-w-7xl">
            <DialogHeader>
              <DialogTitle>
                Duyệt Phiếu nhập kho: {selectedReceipt?.id}
              </DialogTitle>
            </DialogHeader>
            <InboundApprovalDetails receipt={selectedReceipt} />
            <DialogFooter className="border-t pt-4">
              <Button variant="outline" onClick={() => setIsApprovalDialogOpen(false)}>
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

        <Dialog open={isRejectDialogOpen} onOpenChange={setIsRejectDialogOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Lý do từ chối phiếu nhập</DialogTitle>
              <DialogDescription>
                Vui lòng cung cấp lý do từ chối phiếu nhập "{selectedReceipt?.id}".
              </DialogDescription>
            </DialogHeader>
            <div className="py-4">
              <Textarea 
                  placeholder="Chứng từ không hợp lệ, sai số lượng, v.v..."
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
    </TooltipProvider>
  );
}
