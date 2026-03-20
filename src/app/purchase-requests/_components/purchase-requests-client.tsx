
"use client";

import React, { useState, useMemo, useEffect } from "react";
import type { PurchaseRequest, MasterDataCategory, Material, MaterialRequest, Supplier } from "@/lib/types";
import { PageHeader } from "@/components/page-header";
import { Button } from "@/components/ui/button";
import {
  Plus,
  Pencil,
  Trash2,
  Eye,
  ChevronLeft,
  ChevronRight,
  Check,
  X,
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";
import { PurchaseRequestForm, type PurchaseRequestFormValues } from "./purchase-request-form";
import { format, subDays } from "date-fns";
import { useCollection } from "@/firebase/firestore/use-collection";
import { collection, doc, setDoc, updateDoc, writeBatch } from "firebase/firestore";
import { useFirestore, useMemoFirebase } from "@/firebase";

type PurchaseRequestsClientProps = {
  masterData: MasterDataCategory[];
};

const Breadcrumbs = () => (
  <div className="text-sm text-muted-foreground mb-1">
    <span className="cursor-pointer hover:text-primary">Trang chủ</span>
    <span className="mx-2">/</span>
    <span className="font-medium text-foreground">Yêu cầu Mua sắm</span>
  </div>
);

const Stepper = ({ currentStep, status }: { currentStep: number; status?: string }) => {
  const steps = useMemo(() => {
    const baseSteps = [
      { id: 1, name: "Tạo yêu cầu" },
      { id: 2, name: "Chờ duyệt" },
      { id: 3, name: "Đã duyệt" },
      { id: 4, name: "Hoàn thành" },
    ];
    if (status === 'Đã hủy') {
      baseSteps[3] = { id: 4, name: "Đã hủy yêu cầu" };
    }
    return baseSteps;
  }, [status]);

  return (
    <div className="flex items-start justify-center">
      {steps.map((step, index) => {
        const isRejectedStep = status === 'Từ chối' && step.id === 2;
        const isCancelledStep = status === 'Đã hủy' && step.id === 4;
        
        let icon: React.ReactNode = step.id;
        let iconBgClass = "bg-muted text-muted-foreground";
        let textColor = "text-muted-foreground";

        if (isCancelledStep) {
          icon = <X className="w-4 h-4" />;
          iconBgClass = "bg-red-500 text-white";
          textColor = "font-semibold text-red-600";
        } else if (isRejectedStep) {
          icon = <X className="w-4 h-4" />;
          iconBgClass = "bg-orange-500 text-white";
          textColor = "font-semibold text-orange-600";
        } else if (step.id < currentStep) {
          icon = <Check className="w-4 h-4" />;
          iconBgClass = "bg-green-500 text-white";
          textColor = "font-semibold text-green-600";
        } else if (step.id === currentStep) {
          iconBgClass = "bg-primary text-primary-foreground";
          textColor = "font-semibold text-primary";
        }

        let stepName = isRejectedStep ? "Bị từ chối" : step.name;

        return (
          <React.Fragment key={step.id}>
            <div className="flex flex-col items-center w-24 text-center">
              <div className={cn("w-7 h-7 rounded-full flex items-center justify-center font-bold text-base", iconBgClass)}>
                {icon}
              </div>
              <p className={cn("text-xs mt-1", textColor)}>{stepName}</p>
            </div>
            {index < steps.length - 1 && (
              <div
                className={cn(
                  "h-0.5 mt-3.5 w-8",
                  (step.id < currentStep && !isCancelledStep && !isRejectedStep) ? "bg-green-500" : "bg-border"
                )}
              />
            )}
          </React.Fragment>
        );
      })}
    </div>
  );
};

export function PurchaseRequestsClient({
  masterData,
}: PurchaseRequestsClientProps) {
  const firestore = useFirestore();
  const purchaseRequestsCollection = useMemoFirebase(
    () => (firestore ? collection(firestore, "purchase-requests") : null),
    [firestore]
  );
  const { data: requests, loading: loadingPRs } = useCollection<PurchaseRequest>(
    purchaseRequestsCollection
  );
  const materialRequestsCollection = useMemoFirebase(
    () => (firestore ? collection(firestore, "material-requests") : null),
    [firestore]
  );
   const { data: materialRequests, loading: loadingMRs } = useCollection<MaterialRequest>(
    materialRequestsCollection
  );
   const { data: materials, loading: materialsLoading } = useCollection<Material>(useMemoFirebase(() => (firestore ? collection(firestore, "materials") : null), [firestore]));
  const { data: suppliers } = useCollection<Supplier>(useMemoFirebase(() => (firestore ? collection(firestore, "suppliers") : null), [firestore]));


  const { toast } = useToast();

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [selectedRequest, setSelectedRequest] =
    useState<PurchaseRequest | null>(null);
  const [viewMode, setViewMode] = useState(false);

  const [searchQuery, setSearchQuery] = useState("");
  const [sourceFilter, setSourceFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [dateFilter, setDateFilter] = useState("all");

  const sources = useMemo(() => masterData.find(cat => cat.id === 'purchase-sources')?.items || [], [masterData]);
  const statuses = useMemo(() => masterData.find(cat => cat.id === 'purchase-request-statuses')?.items || [], [masterData]);
  const fundingSources = useMemo(() => masterData.find(cat => cat.id === 'funding-sources')?.items || [], [masterData]);

  const filteredRequests = useMemo(() => {
    if (!requests) return [];
    return requests.filter((request) => {
      const searchLower = searchQuery.toLowerCase();
      const matchesSearch =
        !searchQuery ||
        request.id.toLowerCase().includes(searchLower) ||
        request.requesterName.toLowerCase().includes(searchLower) ||
        request.description.toLowerCase().includes(searchLower);

      const matchesSource =
        sourceFilter === "all" || request.source === sourceFilter;

      const matchesStatus =
        statusFilter === "all" || request.status === statusFilter;

      const matchesDate = (() => {
        if (dateFilter === "all") return true;
        const now = new Date();
        let fromDate: Date;
        if (dateFilter === 'last7') {
            fromDate = subDays(now, 7);
        } else if (dateFilter === 'last15') {
            fromDate = subDays(now, 15);
        } else { // 'last30'
            fromDate = subDays(now, 30);
        }
        fromDate.setHours(0, 0, 0, 0);
        return new Date(request.requestDate) >= fromDate;
      })();

      return matchesSearch && matchesSource && matchesStatus && matchesDate;
    });
  }, [requests, searchQuery, sourceFilter, statusFilter, dateFilter]);

  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 6;

  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, sourceFilter, statusFilter, dateFilter]);

  const totalPages = Math.ceil(filteredRequests.length / itemsPerPage);
  const paginatedRequests = filteredRequests.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );
  const startItem = (currentPage - 1) * itemsPerPage + 1;
  const endItem = Math.min(
    currentPage * itemsPerPage,
    filteredRequests.length
  );

  const handleAdd = () => {
    const newRequestTemplate: PurchaseRequest = {
      id: `PR-${new Date().getFullYear()}-${String(requests?.length ? requests.length + 1 : 1).padStart(3, "0")}`,
      requestDate: new Date().toISOString(),
      requesterName: "Kho Vật tư", // Placeholder
      requesterDept: "P.Kế hoạch", // Placeholder
      description: "",
      fundingSource: "SCL",
      source: "Trong nước",
      status: "Mới",
      items: [],
      totalAmount: 0,
      step: 1,
    };
    setSelectedRequest(newRequestTemplate);
    setViewMode(false);
    setIsFormOpen(true);
  };
  
  const handleEdit = (request: PurchaseRequest) => {
    setSelectedRequest(request);
    setViewMode(false);
    setIsFormOpen(true);
  };

  const handleView = (request: PurchaseRequest) => {
    setSelectedRequest(request);
    setViewMode(true);
    setIsFormOpen(true);
  };

  const handleCancelRequest = async (id: string) => {
    if (!firestore) return;
    const requestDocRef = doc(firestore, "purchase-requests", id);
    await updateDoc(requestDocRef, { status: "Đã hủy", step: 4 });
    setIsFormOpen(false);
    toast({
      title: "Đã hủy",
      description: `Đã hủy yêu cầu ${id}.`,
      variant: "destructive",
    });
  };

  const handleFormSubmit = async (values: PurchaseRequestFormValues, action?: 'save' | 'submit_approval') => {
    if (viewMode || !firestore) {
      setIsFormOpen(false);
      return;
    }

    const newSuppliersToCreate: Supplier[] = [];
    values.items.forEach(item => {
        const supplierName = item.suggestedSupplier;
        if (supplierName && !suppliers?.some(s => s.name === supplierName) && !newSuppliersToCreate.some(s => s.name === supplierName)) {
            newSuppliersToCreate.push({
                id: `sup-pending-${Date.now()}-${newSuppliersToCreate.length}`,
                name: supplierName,
                code: 'CHUA_DINH_DANH',
                taxCode: '',
                address: '',
                country: '',
                type: '',
                paymentTerm: '',
                currency: 'VND',
                status: 'Chờ định danh',
                contacts: [],
            });
        }
    });

    if (newSuppliersToCreate.length > 0) {
        const batch = writeBatch(firestore);
        newSuppliersToCreate.forEach(supplier => {
            const docRef = doc(firestore, "suppliers", supplier.id);
            batch.set(docRef, supplier);
        });
        await batch.commit();
        toast({
            title: "Nhà cung cấp mới",
            description: `Đã tạo ${newSuppliersToCreate.length} nhà cung cấp mới ở trạng thái chờ định danh.`
        });
    }
  
    const isNew = !requests?.some(r => r.id === selectedRequest?.id);
    const totalAmount = values.items.reduce((sum, item) => sum + item.quantity * item.estimatedPrice, 0);

    let newStatus: PurchaseRequest['status'] = selectedRequest?.status || 'Mới';
    let newStep = selectedRequest?.step || 1;
    let toastMessage = isNew ? "Đã tạo yêu cầu mới." : "Đã cập nhật yêu cầu.";

    if (action === 'submit_approval') {
        newStatus = 'Chờ duyệt';
        newStep = 2;
        toastMessage = `Đã gửi phê duyệt yêu cầu ${values.id}.`;
    } else if (action === 'save') {
        newStatus = 'Mới';
        newStep = 1;
        toastMessage = isNew ? "Đã lưu yêu cầu mới." : "Đã cập nhật yêu cầu.";
    }

    const submittedRequest: Omit<PurchaseRequest, 'id'> = {
      ...(selectedRequest!),
      ...values,
      status: newStatus,
      step: newStep,
      totalAmount,
    };
  
    if (isNew) {
      const docRef = doc(firestore, "purchase-requests", values.id);
      await setDoc(docRef, submittedRequest);
    } else {
      const docRef = doc(firestore, "purchase-requests", values.id);
      await updateDoc(docRef, submittedRequest as any);
    }
    
    setIsFormOpen(false);
    
    toast({
      title: "Thành công",
      description: toastMessage,
    });
  };

  const handleRecall = async (requestId: string) => {
    if (!firestore) return;
    const requestDocRef = doc(firestore, "purchase-requests", requestId);
    await updateDoc(requestDocRef, { status: 'Mới', step: 1 });
    
    if (selectedRequest && selectedRequest.id === requestId) {
      setSelectedRequest(prev => prev ? { ...prev, status: 'Mới', step: 1 } : null);
    }
    
    toast({
      title: 'Đã triệu hồi',
      description: `Yêu cầu ${requestId} đã được chuyển về trạng thái "Mới".`,
    });
  };

  const handleComplete = async (requestId: string) => {
    if (!firestore) return;
    const requestDocRef = doc(firestore, "purchase-requests", requestId);
    await updateDoc(requestDocRef, { status: 'Hoàn thành', step: 4 });
    setIsFormOpen(false);
    toast({
      title: 'Hoàn thành',
      description: `Yêu cầu ${requestId} đã được hoàn thành.`,
    });
  };


  const getStatusBadgeClass = (status: PurchaseRequest["status"]) => {
    switch (status) {
      case "Đã duyệt":
        return "bg-green-100 text-green-800";
      case "Chờ duyệt":
        return "bg-yellow-100 text-yellow-800";
      case "Từ chối":
        return "bg-orange-100 text-orange-800";
      case "Hoàn thành":
        return "bg-blue-100 text-blue-800";
       case "Mới":
        return "bg-gray-200 text-gray-800";
      case "Đã hủy":
        return "bg-red-100 text-red-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  return (
    <div className="w-full space-y-2">
      <PageHeader title="Yêu cầu Mua sắm" breadcrumbs={<Breadcrumbs />}>
        <Button onClick={handleAdd}>
          <Plus className="mr-2 h-4 w-4" />
          Thêm mới
        </Button>
      </PageHeader>

      <Card>
        <CardContent className="pt-6">
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-4">
            <Input
              placeholder="Tìm kiếm Số PR, Người đề nghị, Nội dung..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
            <Select value={dateFilter} onValueChange={setDateFilter}>
              <SelectTrigger>
                <SelectValue placeholder="Tất cả thời gian" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Tất cả thời gian</SelectItem>
                <SelectItem value="last7">7 ngày qua</SelectItem>
                <SelectItem value="last15">15 ngày qua</SelectItem>
                <SelectItem value="last30">1 tháng qua</SelectItem>
              </SelectContent>
            </Select>
            <Select value={sourceFilter} onValueChange={setSourceFilter}>
              <SelectTrigger>
                <SelectValue placeholder="Tất cả nguồn gốc" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Tất cả nguồn gốc</SelectItem>
                {sources.map(source => <SelectItem key={source.id} value={source.name}>{source.name}</SelectItem>)}
              </SelectContent>
            </Select>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger>
                <SelectValue placeholder="Tất cả trạng thái" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Tất cả trạng thái</SelectItem>
                {statuses.map(status => <SelectItem key={status.id} value={status.name}>{status.name}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="pt-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>MÃ PR</TableHead>
                <TableHead>NGÀY TẠO</TableHead>
                <TableHead>NGƯỜI YC</TableHead>
                <TableHead>NỘI DUNG</TableHead>
                <TableHead>NGUỒN GỐC</TableHead>
                <TableHead className="text-right">TỔNG TIỀN</TableHead>
                <TableHead>TRẠNG THÁI</TableHead>
                <TableHead className="w-[120px]">THAO TÁC</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loadingPRs ? (
                <TableRow>
                    <TableCell colSpan={8} className="h-24 text-center">
                        Đang tải dữ liệu...
                    </TableCell>
                </TableRow>
              ) : paginatedRequests.length > 0 ? (
                paginatedRequests.map((request) => (
                  <TableRow key={request.id}>
                    <TableCell
                      className="font-medium text-primary hover:underline cursor-pointer"
                      onClick={() => handleView(request)}
                    >
                      {request.id}
                    </TableCell>
                    <TableCell>
                      {format(new Date(request.requestDate), "dd/MM/yyyy")}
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
                    <TableCell>{request.source}</TableCell>
                    <TableCell className="text-right font-medium">
                      {request.totalAmount.toLocaleString("vi-VN", { style: 'currency', currency: 'VND' })}
                    </TableCell>
                    <TableCell>
                      <span
                        className={cn(
                          "rounded-md px-2.5 py-1 text-xs font-semibold",
                          getStatusBadgeClass(request.status)
                        )}
                      >
                        {request.status}
                      </span>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center space-x-1">
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 text-muted-foreground"
                          onClick={() => handleView(request)}
                        >
                          <Eye className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 text-muted-foreground"
                          onClick={() => handleEdit(request)}
                          disabled={['Hoàn thành', 'Đã hủy'].includes(request.status)}
                        >
                          <Pencil className="h-4 w-4" />
                        </Button>
                        <AlertDialog>
                          <AlertDialogTrigger asChild>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-8 w-8 text-destructive/80 hover:text-destructive"
                              disabled={['Hoàn thành', 'Đã hủy'].includes(request.status)}
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </AlertDialogTrigger>
                          <AlertDialogContent>
                            <AlertDialogHeader>
                              <AlertDialogTitle>
                                Bạn có chắc chắn muốn hủy yêu cầu này?
                              </AlertDialogTitle>
                              <AlertDialogDescription>
                                Hành động này sẽ chuyển trạng thái yêu cầu "{request.id}" thành "Đã hủy". Bạn không thể hoàn tác hành động này.
                              </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                              <AlertDialogCancel>Không</AlertDialogCancel>
                              <AlertDialogAction
                                onClick={() => handleCancelRequest(request.id)}
                                className="bg-destructive hover:bg-destructive/90"
                              >
                                Hủy yêu cầu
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
                    colSpan={8}
                    className="h-24 text-center text-muted-foreground"
                  >
                    Không tìm thấy yêu cầu nào.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
        <CardFooter className="flex items-center justify-between pt-4">
          <div className="text-sm text-muted-foreground">
            Hiển thị {filteredRequests.length > 0 ? startItem : 0}-{endItem} trên {filteredRequests.length} bản ghi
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
        <DialogContent className="max-w-7xl">
          <DialogHeader className="flex-row justify-between items-start">
            <div>
              <DialogTitle>
                {viewMode
                  ? `Chi tiết Phiếu mua: ${selectedRequest?.id}`
                  : requests?.some((r) => r.id === selectedRequest?.id)
                  ? "Cập nhật Phiếu mua"
                  : "Tạo Phiếu mua mới"}
              </DialogTitle>
            </div>
            {selectedRequest && <Stepper currentStep={selectedRequest.step} status={selectedRequest.status} />}
          </DialogHeader>
          <PurchaseRequestForm
            request={selectedRequest}
            materialRequests={materialRequests || []}
            allMaterials={materials || []}
            allSuppliers={suppliers || []}
            onSubmit={handleFormSubmit}
            onRecall={handleRecall}
            onCancel={() => setIsFormOpen(false)}
            onComplete={handleComplete}
            onCancelRequest={handleCancelRequest}
            viewMode={viewMode}
            fundingSources={fundingSources}
            sources={sources}
          />
        </DialogContent>
      </Dialog>
    </div>
  );
}
