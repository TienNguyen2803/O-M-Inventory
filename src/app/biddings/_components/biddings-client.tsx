
"use client";

import React, { useState, useMemo, useEffect } from "react";
import type { BiddingPackage, MasterDataCategory, PurchaseRequest } from "@/lib/types";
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
import { BiddingForm, type BiddingFormValues } from "./bidding-form";
import { useCollection } from "@/firebase/firestore/use-collection";
import { collection, doc, setDoc, deleteDoc } from "firebase/firestore";
import { useFirestore, useMemoFirebase } from "@/firebase";

type BiddingsClientProps = {
  masterData: MasterDataCategory[];
};

const Breadcrumbs = () => (
  <div className="text-sm text-muted-foreground mb-1">
    <span className="cursor-pointer hover:text-primary">Trang chủ</span>
    <span className="mx-2">/</span>
    <span className="font-medium text-foreground">Quản lý Đấu thầu</span>
  </div>
);

const Stepper = ({ currentStep, status }: { currentStep: number; status?: string }) => {
  const steps = useMemo(() => {
    const baseSteps = [
      { id: 1, name: "Mời thầu" },
      { id: 2, name: "Mở thầu" },
      { id: 3, name: "Chấm thầu" },
      { id: 4, name: "Hoàn thành" },
    ];
    if (status === 'Đã hủy') {
      baseSteps[3] = { id: 4, name: "Đã hủy" };
    }
    return baseSteps;
  }, [status]);

  return (
    <div className="flex items-start justify-center">
      {steps.map((step, index) => {
        const isCancelledStep = status === 'Đã hủy' && step.id === 4;
        
        let icon: React.ReactNode = step.id;
        let iconBgClass = "bg-muted text-muted-foreground";
        let textColor = "text-muted-foreground";

        if (isCancelledStep) {
          icon = <X className="w-4 h-4" />;
          iconBgClass = "bg-red-500 text-white";
          textColor = "font-semibold text-red-600";
        } else if (step.id < currentStep) {
          icon = <Check className="w-4 h-4" />;
          iconBgClass = "bg-green-500 text-white";
          textColor = "font-semibold text-green-600";
        } else if (step.id === currentStep) {
          iconBgClass = "bg-primary text-primary-foreground";
           textColor = "font-semibold text-primary";
        }
        
        return (
          <React.Fragment key={step.id}>
            <div className="flex flex-col items-center w-24 text-center">
              <div className={cn("w-7 h-7 rounded-full flex items-center justify-center font-bold text-base", iconBgClass)}>
                {icon}
              </div>
              <p className={cn("text-xs mt-1", textColor)}>{step.name}</p>
            </div>
            {index < steps.length - 1 && (
              <div
                className={cn(
                  "h-0.5 mt-3.5 w-8",
                  (step.id < currentStep && !isCancelledStep) ? "bg-green-500" : "bg-border"
                )}
              />
            )}
          </React.Fragment>
        );
      })}
    </div>
  );
};


export function BiddingsClient({
  masterData,
}: BiddingsClientProps) {
  const firestore = useFirestore();
  const biddingsCollection = useMemoFirebase(() => (firestore ? collection(firestore, "biddings") : null), [firestore]);
  const { data: biddings, loading } = useCollection<BiddingPackage>(biddingsCollection);
  const purchaseRequestsCollection = useMemoFirebase(() => (firestore ? collection(firestore, "purchase-requests") : null), [firestore]);
  const { data: purchaseRequests } = useCollection<PurchaseRequest>(purchaseRequestsCollection);

  const { toast } = useToast();

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [selectedBidding, setSelectedBidding] =
    useState<BiddingPackage | null>(null);
  const [viewMode, setViewMode] = useState(false);

  // Filters
  const [searchQuery, setSearchQuery] = useState("");
  const [methodFilter, setMethodFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");

  const biddingMethods = useMemo(() => masterData.find(cat => cat.id === 'bidding-methods')?.items || [], [masterData]);
  const biddingStatuses = useMemo(() => masterData.find(cat => cat.id === 'bidding-statuses')?.items || [], [masterData]);
  
  const approvedPurchaseRequests = useMemo(() => {
    if (!purchaseRequests) return [];
    return purchaseRequests.filter(pr => pr.status === 'Đã duyệt');
  }, [purchaseRequests]);

  const filteredBiddings = useMemo(() => {
    if (!biddings) return [];
    return biddings.filter((bidding) => {
      const searchLower = searchQuery.toLowerCase();
      const matchesSearch =
        !searchQuery ||
        bidding.id.toLowerCase().includes(searchLower) ||
        bidding.name.toLowerCase().includes(searchLower);

      const matchesMethod =
        methodFilter === "all" || bidding.method === methodFilter;

      const matchesStatus =
        statusFilter === "all" || bidding.status === statusFilter;

      return matchesSearch && matchesMethod && matchesStatus;
    });
  }, [biddings, searchQuery, methodFilter, statusFilter]);
  
  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 6;

  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, methodFilter, statusFilter]);

  const totalPages = Math.ceil(filteredBiddings.length / itemsPerPage);
  const paginatedBiddings = filteredBiddings.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );
  const startItem = (currentPage - 1) * itemsPerPage + 1;
  const endItem = Math.min(
    currentPage * itemsPerPage,
    filteredBiddings.length
  );
  
  // Handlers
  const handleAdd = () => {
    const newBiddingTemplate: BiddingPackage = {
      id: `TB-2025-${String((biddings?.length || 0) + 1).padStart(2, "0")}`,
      name: "",
      purchaseRequestId: "",
      estimatedPrice: 0,
      method: 'Đấu thầu rộng rãi',
      status: 'Đang mời thầu',
      step: 1,
      items: [],
    };
    setSelectedBidding(newBiddingTemplate);
    setViewMode(false);
    setIsFormOpen(true);
  };
  
  const handleEdit = (bidding: BiddingPackage) => {
    setSelectedBidding(bidding);
    setViewMode(false);
    setIsFormOpen(true);
  };

  const handleView = (bidding: BiddingPackage) => {
    setSelectedBidding(bidding);
    setViewMode(true);
    setIsFormOpen(true);
  };

  const handleDelete = async (id: string) => {
    if (!firestore) return;
    const docRef = doc(firestore, "biddings", id);
    await deleteDoc(docRef);
    toast({
      title: "Thành công",
      description: `Đã xóa gói thầu ${id}.`,
      variant: "destructive",
    });
  };

  const handleFormSubmit = (values: BiddingFormValues) => {
    if (viewMode || !firestore) {
      setIsFormOpen(false);
      return;
    }

    let newStep = selectedBidding?.step || 1;
    switch (values.status) {
        case "Đang mời thầu": newStep = 1; break;
        case "Đã mở thầu": newStep = 2; break;
        case "Đang chấm thầu": newStep = 3; break;
        case "Hoàn thành": newStep = 4; break;
        case "Đã hủy": newStep = 4; break;
    }
    
    const submittedBidding: BiddingPackage = {
      ...selectedBidding!,
      ...values,
      step: newStep,
      openingDate: values.openingDate?.toISOString(),
      closingDate: values.closingDate?.toISOString(),
      items: values.items || [],
      result: values.result,
    };


    const isEditing = biddings?.some(b => b.id === submittedBidding.id);
    const docRef = doc(firestore, "biddings", submittedBidding.id);

    setDoc(docRef, submittedBidding, { merge: true });

    setIsFormOpen(false);
    toast({
      title: "Thành công",
      description: isEditing ? "Đã cập nhật gói thầu." : "Đã tạo gói thầu mới.",
    });
  };

  const getStatusBadgeClass = (status: BiddingPackage["status"]) => {
    switch (status) {
      case "Đang mời thầu":
        return "bg-blue-100 text-blue-800";
      case "Đã mở thầu":
        return "bg-cyan-100 text-cyan-800";
      case "Đang chấm thầu":
        return "bg-yellow-100 text-yellow-800";
      case "Hoàn thành":
        return "bg-green-100 text-green-800";
      case "Đã hủy":
        return "bg-red-100 text-red-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  return (
    <div className="w-full space-y-2">
      <PageHeader title="Quản lý Đấu thầu" breadcrumbs={<Breadcrumbs />}>
        <Button onClick={handleAdd}>
          <Plus className="mr-2 h-4 w-4" />
          Thêm mới
        </Button>
      </PageHeader>

      <Card>
        <CardContent className="pt-6">
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-4 items-end">
            <div className="space-y-1">
                <label className="text-sm font-medium">Hình thức</label>
                <Select value={methodFilter} onValueChange={setMethodFilter}>
                <SelectTrigger>
                    <SelectValue placeholder="-- Tất cả --" />
                </SelectTrigger>
                <SelectContent>
                    <SelectItem value="all">-- Tất cả --</SelectItem>
                    {biddingMethods.map(method => <SelectItem key={method.id} value={method.name}>{method.name}</SelectItem>)}
                </SelectContent>
                </Select>
            </div>
            <div className="space-y-1">
                <label className="text-sm font-medium">Tìm kiếm</label>
                <Input
                placeholder="Mã gói, Tên gói thầu..."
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
                    {biddingStatuses.map(status => <SelectItem key={status.id} value={status.name}>{status.name}</SelectItem>)}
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
                <TableHead>MÃ GÓI</TableHead>
                <TableHead>TÊN GÓI THẦU</TableHead>
                <TableHead>CĂN CỨ PR</TableHead>
                <TableHead className="text-right">GIÁ DỰ TOÁN</TableHead>
                <TableHead>HÌNH THỨC</TableHead>
                <TableHead>TRẠNG THÁI</TableHead>
                <TableHead className="w-[120px]">THAO TÁC</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                <TableRow><TableCell colSpan={7} className="h-24 text-center">Đang tải...</TableCell></TableRow>
              ) : paginatedBiddings.length > 0 ? (
                paginatedBiddings.map((bidding) => (
                  <TableRow key={bidding.id}>
                    <TableCell
                      className="font-medium text-primary hover:underline cursor-pointer"
                      onClick={() => handleView(bidding)}
                    >
                      {bidding.id}
                    </TableCell>
                    <TableCell>
                      {bidding.name}
                    </TableCell>
                    <TableCell className="text-muted-foreground">
                      {bidding.purchaseRequestId}
                    </TableCell>
                    <TableCell className="text-right font-medium">
                      {bidding.estimatedPrice.toLocaleString("en-US")}
                    </TableCell>
                     <TableCell>{bidding.method}</TableCell>
                    <TableCell>
                      <span
                        className={cn(
                          "rounded-md px-2.5 py-1 text-xs font-semibold",
                          getStatusBadgeClass(bidding.status)
                        )}
                      >
                        {bidding.status}
                      </span>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center space-x-1">
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 text-muted-foreground"
                          onClick={() => handleView(bidding)}
                        >
                          <Eye className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 text-muted-foreground"
                          onClick={() => handleEdit(bidding)}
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
                                Hành động này không thể được hoàn tác. Gói thầu "
                                {bidding.id}" sẽ bị xóa vĩnh viễn.
                              </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                              <AlertDialogCancel>Hủy</AlertDialogCancel>
                              <AlertDialogAction
                                onClick={() => handleDelete(bidding.id)}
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
                    colSpan={7}
                    className="h-24 text-center text-muted-foreground"
                  >
                    Không tìm thấy gói thầu nào.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
        <CardFooter className="flex items-center justify-between pt-4">
          <div className="text-sm text-muted-foreground">
            Hiển thị {filteredBiddings.length > 0 ? startItem : 0}-{endItem} trên {filteredBiddings.length} bản ghi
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
        <DialogContent className="max-w-5xl">
          <DialogHeader className="flex-row justify-between items-start">
            <DialogTitle>
              {viewMode
                ? `Chi tiết Gói thầu: ${selectedBidding?.id}`
                : biddings?.some(b => b.id === selectedBidding?.id)
                ? "Cập nhật Gói thầu"
                : "Tạo Gói thầu mới"}
            </DialogTitle>
            {selectedBidding?.step && <Stepper currentStep={selectedBidding.step} status={selectedBidding.status} />}
          </DialogHeader>
          <BiddingForm
            biddingPackage={selectedBidding}
            onSubmit={handleFormSubmit}
            onCancel={() => setIsFormOpen(false)}
            viewMode={viewMode}
            biddingMethods={biddingMethods}
            biddingStatuses={biddingStatuses}
            approvedPurchaseRequests={approvedPurchaseRequests}
          />
        </DialogContent>
      </Dialog>
    </div>
  );
}
