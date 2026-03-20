
      
      
"use client";

import React, { useState, useMemo, useEffect } from "react";
import type { Material, MaterialRequest, MasterDataCategory } from "@/lib/types";
import { PageHeader } from "@/components/page-header";
import { Button } from "@/components/ui/button";
import {
  Plus,
  Pencil,
  Trash2,
  Eye,
  ChevronLeft,
  ChevronRight,
  Send,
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
import { format, subDays } from "date-fns";
import { RequestForm, type RequestFormValues } from "./request-form";
import { useCollection } from "@/firebase/firestore/use-collection";
import { collection, doc, addDoc, setDoc, updateDoc } from "firebase/firestore";
import { useFirestore, useMemoFirebase } from "@/firebase";

type MaterialRequestsClientProps = {
  masterData: MasterDataCategory[];
};

const Breadcrumbs = () => (
  <div className="text-sm text-muted-foreground mb-1">
    <span className="cursor-pointer hover:text-primary">Trang chủ</span>
    <span className="mx-2">/</span>
    <span className="font-medium text-foreground">Yêu cầu Vật tư/Hàng hóa</span>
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

export function MaterialRequestsClient({
  masterData,
}: MaterialRequestsClientProps) {
  const firestore = useFirestore();
  const materialRequestsCollection = useMemoFirebase(
    () => (firestore ? collection(firestore, "material-requests") : null),
    [firestore]
  );
  const { data: requests, loading } = useCollection<MaterialRequest>(
    materialRequestsCollection
  );
  const materialsCollection = useMemoFirebase(
    () => (firestore ? collection(firestore, "materials") : null),
    [firestore]
  );
  const { data: materials } = useCollection<Material>(materialsCollection);

  const { toast } = useToast();

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [selectedRequest, setSelectedRequest] =
    useState<MaterialRequest | null>(null);
  const [viewMode, setViewMode] = useState(false);

  // Filter and search states
  const [searchQuery, setSearchQuery] = useState("");
  const [departmentFilter, setDepartmentFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [priorityFilter, setPriorityFilter] = useState("all");
  const [dateFilter, setDateFilter] = useState("all");

  const departments = useMemo(() => masterData.find(cat => cat.id === 'departments')?.items || [], [masterData]);
  const statuses = useMemo(() => masterData.find(cat => cat.id === 'material-request-statuses')?.items || [], [masterData]);
  const priorities = useMemo(() => masterData.find(cat => cat.id === 'request-priorities')?.items || [], [masterData]);

  const filteredRequests = useMemo(() => {
    if (!requests) return [];
    return requests.filter((request) => {
      const searchLower = searchQuery.toLowerCase();
      const matchesSearch =
        !searchQuery ||
        request.id.toLowerCase().includes(searchLower) ||
        request.requesterName.toLowerCase().includes(searchLower) ||
        request.reason.toLowerCase().includes(searchLower);

      const matchesDepartment =
        departmentFilter === "all" ||
        request.requesterDept === departmentFilter;

      const matchesStatus =
        statusFilter === "all" || request.status === statusFilter;

      const matchesPriority =
        priorityFilter === "all" || request.priority === priorityFilter;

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

      return (
        matchesSearch && matchesDepartment && matchesStatus && matchesPriority && matchesDate
      );
    });
  }, [requests, searchQuery, departmentFilter, statusFilter, priorityFilter, dateFilter]);

  // Pagination states
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 6;

  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, departmentFilter, statusFilter, priorityFilter, dateFilter]);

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
    const newRequestTemplate: MaterialRequest = {
      id: `YCVT-${new Date().getFullYear()}-${String(requests?.length ? requests.length + 1 : 1).padStart(3, "0")}`,
      requesterName: "Nguyễn Văn A", // Placeholder for current user
      requesterDept: "",
      reason: "",
      requestDate: new Date().toISOString(),
      priority: "Bình thường",
      status: "Mới",
      items: [],
      step: 1,
    };
    setSelectedRequest(newRequestTemplate);
    setViewMode(false);
    setIsFormOpen(true);
  };

  const handleEdit = (request: MaterialRequest) => {
    setSelectedRequest(request);
    setViewMode(false);
    setIsFormOpen(true);
  };

  const handleView = (request: MaterialRequest) => {
    setSelectedRequest(request);
    setViewMode(true);
    setIsFormOpen(true);
  };

  const handleCancelRequest = async (id: string) => {
    if (!firestore) return;
    const requestDocRef = doc(firestore, "material-requests", id);
    await updateDoc(requestDocRef, { status: "Đã hủy", step: 4 });
    setIsFormOpen(false);
    toast({
      title: "Đã hủy",
      description: `Đã hủy yêu cầu ${id}.`,
      variant: "destructive",
    });
  };
  
  const handleFormSubmit = async (values: RequestFormValues, action?: 'save' | 'submit_approval') => {
    if (viewMode || !firestore) {
      setIsFormOpen(false);
      return;
    }
  
    const isNew = !requests?.some(r => r.id === selectedRequest?.id);

    let newStatus: MaterialRequest['status'] = selectedRequest?.status || 'Mới';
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

    const submittedRequest: Omit<MaterialRequest, 'id'> = {
      ...(selectedRequest!),
      ...values,
      status: newStatus,
      step: newStep,
      requestDate: values.requestDate.toISOString(),
    };
  
    if (isNew) {
      const docRef = doc(firestore, "material-requests", values.id);
      await setDoc(docRef, submittedRequest);
    } else {
      const docRef = doc(firestore, "material-requests", values.id);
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
    const requestDocRef = doc(firestore, "material-requests", requestId);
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
    const requestDocRef = doc(firestore, "material-requests", requestId);
    await updateDoc(requestDocRef, { status: 'Hoàn thành', step: 4 });
    setIsFormOpen(false);
    toast({
      title: 'Hoàn thành',
      description: `Yêu cầu ${requestId} đã được hoàn thành.`,
    });
  };


  const getStatusBadgeClass = (status: MaterialRequest["status"]) => {
    switch (status) {
      case "Đã duyệt":
        return "bg-green-100 text-green-800";
      case "Chờ duyệt":
        return "bg-yellow-100 text-yellow-800";
       case "Hoàn thành":
        return "bg-blue-100 text-blue-800";
      case "Mới":
        return "bg-gray-200 text-gray-800";
      case "Từ chối":
        return "bg-orange-100 text-orange-800";
      case "Đã hủy":
        return "bg-red-100 text-red-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const getPriorityClass = (priority: MaterialRequest["priority"]) => {
    switch (priority) {
      case "Khẩn cấp":
        return "text-red-600 font-semibold";
      default:
        return "";
    }
  };

  return (
    <div className="w-full space-y-2">
      <PageHeader title="Yêu cầu Vật tư/Hàng hóa" breadcrumbs={<Breadcrumbs />}>
        <Button onClick={handleAdd}>
          <Plus className="mr-2 h-4 w-4" />
          Thêm mới
        </Button>
      </PageHeader>

      <Card>
        <CardContent className="pt-6">
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-5">
            <Input
              placeholder="Tìm mã phiếu, người YC, nội dung..."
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
            <Select
              value={departmentFilter}
              onValueChange={setDepartmentFilter}
            >
              <SelectTrigger>
                <SelectValue placeholder="Tất cả bộ phận" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Tất cả bộ phận</SelectItem>
                {departments.map((dept) => (
                  <SelectItem key={dept.id} value={dept.name}>
                    {dept.name}
                  </SelectItem>
                ))}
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
            <Select value={priorityFilter} onValueChange={setPriorityFilter}>
              <SelectTrigger>
                <SelectValue placeholder="Tất cả độ ưu tiên" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Tất cả độ ưu tiên</SelectItem>
                {priorities.map(priority => <SelectItem key={priority.id} value={priority.name}>{priority.name}</SelectItem>)}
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
                <TableHead className="w-[50px]">STT</TableHead>
                <TableHead>Mã phiếu</TableHead>
                <TableHead>Người YC</TableHead>
                <TableHead>Lý do / Mục đích</TableHead>
                <TableHead>Ngày yêu cầu</TableHead>
                <TableHead>Ưu tiên</TableHead>
                <TableHead>Trạng thái</TableHead>
                <TableHead className="w-[120px]">Thao tác</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                 <TableRow>
                    <TableCell colSpan={8} className="h-24 text-center">
                      Đang tải dữ liệu...
                    </TableCell>
                  </TableRow>
              ) : paginatedRequests.length > 0 ? (
                paginatedRequests.map((request, index) => (
                  <TableRow key={request.id}>
                    <TableCell className="text-center">
                      {startItem + index}
                    </TableCell>
                    <TableCell
                      className="font-medium text-primary hover:underline cursor-pointer"
                      onClick={() => handleView(request)}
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
                      {request.reason}
                    </TableCell>
                    <TableCell>
                      {format(new Date(request.requestDate), "dd/MM/yyyy")}
                    </TableCell>
                    <TableCell className={cn(getPriorityClass(request.priority))}>
                      {request.priority}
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
                  ? `Chi tiết Yêu cầu: ${selectedRequest?.id}`
                  : selectedRequest?.id && requests?.some(r=>r.id === selectedRequest.id)
                  ? "Cập nhật Yêu cầu"
                  : "Tạo Yêu cầu mới"}
              </DialogTitle>
            </div>
             { (selectedRequest?.status) && <Stepper currentStep={selectedRequest.step} status={selectedRequest?.status}/>}
          </DialogHeader>
          <RequestForm
            request={selectedRequest}
            materials={materials || []}
            onSubmit={handleFormSubmit}
            onRecall={handleRecall}
            onCancel={() => setIsFormOpen(false)}
            onComplete={handleComplete}
            onCancelRequest={handleCancelRequest}
            viewMode={viewMode}
            priorities={priorities}
            departments={departments}
          />
        </DialogContent>
      </Dialog>
    </div>
  );
}

    

    