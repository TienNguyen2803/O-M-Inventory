"use client";

import { useState, useMemo, useEffect } from "react";
import type { Material, MasterDataCategory } from "@/lib/types";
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
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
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
import { MaterialForm, type MaterialFormValues } from "./material-form";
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
import { useCollection } from "@/firebase/firestore/use-collection";
import { collection, doc, setDoc, deleteDoc, updateDoc } from "firebase/firestore";
import { useFirestore, useMemoFirebase } from "@/firebase";

type MaterialsClientProps = {
  masterData: MasterDataCategory[];
};

const Breadcrumbs = () => (
  <div className="text-sm text-muted-foreground mb-1">
    <span className="cursor-pointer hover:text-primary">Trang chủ</span>
    <span className="mx-2">/</span>
    <span className="cursor-pointer hover:text-primary">Danh mục</span>
  </div>
);

export function MaterialsClient({ masterData }: MaterialsClientProps) {
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [selectedMaterial, setSelectedMaterial] = useState<Material | null>(
    null
  );
  const [viewMode, setViewMode] = useState(false);
  const { toast } = useToast();
  
  const firestore = useFirestore();
  const materialsCollection = useMemoFirebase(
    () => (firestore ? collection(firestore, "materials") : null),
    [firestore]
  );
  const { data: materials, loading: materialsLoading } = useCollection<Material>(materialsCollection);


  // Filter and search states
  const [searchQuery, setSearchQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [managementTypeFilter, setManagementTypeFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  
  const [isClient, setIsClient] = useState(false);

  const categories = useMemo(() => masterData.find(cat => cat.id === 'material-categories')?.items || [], [masterData]);
  const managementTypes = useMemo(() => masterData.find(cat => cat.id === 'material-management-types')?.items || [], [masterData]);
  const materialStatuses = useMemo(() => masterData.find(cat => cat.id === 'material-status')?.items || [], [masterData]);
  const units = useMemo(() => masterData.find(cat => cat.id === 'units')?.items || [], [masterData]);
  const countries = useMemo(() => masterData.find(cat => cat.id === 'countries')?.items || [], [masterData]);

  const filteredMaterials = useMemo(() => {
    if (!materials) return [];
    return materials.filter((material) => {
      const searchLower = searchQuery.toLowerCase();
      const matchesSearch =
        !searchQuery ||
        material.name.toLowerCase().includes(searchLower) ||
        material.code.toLowerCase().includes(searchLower) ||
        (material.partNo && material.partNo.toLowerCase().includes(searchLower));

      const matchesCategory =
        categoryFilter === "all" || material.category === categoryFilter;

      const matchesManagementType =
        managementTypeFilter === "all" ||
        material.managementType === managementTypeFilter;
      
      const matchesStatus =
        statusFilter === "all" || material.status === statusFilter;

      return matchesSearch && matchesCategory && matchesManagementType && matchesStatus;
    });
  }, [materials, searchQuery, categoryFilter, managementTypeFilter, statusFilter]);

  // Pagination states
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  useEffect(() => {
    setIsClient(true);
  }, []);

  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, categoryFilter, managementTypeFilter, statusFilter]);

  if (!isClient) {
    return null;
  }

  const totalPages = Math.ceil(filteredMaterials.length / itemsPerPage);
  const paginatedMaterials = filteredMaterials.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );
  const startItem = (currentPage - 1) * itemsPerPage + 1;
  const endItem = Math.min(
    currentPage * itemsPerPage,
    filteredMaterials.length
  );

  const handleAdd = () => {
    setSelectedMaterial(null);
    setViewMode(false);
    setIsFormOpen(true);
  };

  const handleEdit = (material: Material) => {
    setSelectedMaterial(material);
    setViewMode(false);
    setIsFormOpen(true);
  };

  const handleView = (material: Material) => {
    setSelectedMaterial(material);
    setViewMode(true);
    setIsFormOpen(true);
  };

  const handleDelete = async (materialId: string) => {
    if (!firestore) return;
    const docRef = doc(firestore, "materials", materialId);
    await deleteDoc(docRef);
    toast({
      title: "Thành công",
      description: "Đã xóa vật tư/hàng hóa thành công.",
      variant: "destructive",
    });
  };

  const handleFormSubmit = async (values: MaterialFormValues) => {
    if (viewMode || !firestore) {
        setIsFormOpen(false);
        return;
    }
    
    const isEditing = !!selectedMaterial;
    
    if (isEditing) {
        const updatedMaterial: Material = { ...selectedMaterial, ...values, managementType: values.isSerial ? "Serial" : "Batch" };
        const docRef = doc(firestore, "materials", selectedMaterial.id);
        await updateDoc(docRef, updatedMaterial as any);
        toast({ title: "Thành công", description: "Đã cập nhật vật tư/hàng hóa." });
    } else {
        const newMaterialId = `mat-${Date.now()}`;
        const newMaterial: Material = {
            id: newMaterialId,
            stock: 0,
            category: "Vật tư tiêu hao",
            ...values,
            managementType: values.isSerial ? "Serial" : "Batch",
            description: values.description || "",
        };
        const docRef = doc(firestore, "materials", newMaterialId);
        await setDoc(docRef, newMaterial);
        toast({ title: "Thành công", description: "Đã thêm vật tư/hàng hóa mới." });
    }

    setIsFormOpen(false);
  };


  const handleCancel = () => {
    setIsFormOpen(false);
  };

   const getStatusBadgeClass = (status: Material["status"]) => {
    switch (status) {
      case "Mới":
        return "bg-green-100 text-green-800";
      case "Cũ nhưng dùng được":
        return "bg-sky-100 text-sky-800";
      case "Hư hỏng":
        return "bg-yellow-100 text-yellow-800";
      case "Chờ định danh":
        return "bg-purple-100 text-purple-800";
      case "Hư hỏng không thể sửa chữa":
        return "bg-red-100 text-red-800";
      case "Thanh lý":
        return "bg-gray-200 text-gray-600";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  return (
    <div className="w-full space-y-2">
      <PageHeader
        title="Danh mục Vật tư/Hàng hóa"
        breadcrumbs={<Breadcrumbs />}
      >
        <Button onClick={handleAdd}>
          <Plus className="mr-2 h-4 w-4" />
          Thêm mới
        </Button>
      </PageHeader>
      
      <Card>
        <CardContent className="pt-6">
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-4">
            <Select value={categoryFilter} onValueChange={setCategoryFilter}>
              <SelectTrigger>
                <SelectValue placeholder="Tất cả nhóm" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Tất cả nhóm</SelectItem>
                {categories.map((category) => (
                  <SelectItem key={category.id} value={category.name}>
                    {category.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Input
              placeholder="Tìm kiếm mã, tên VT/HH, part no..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger>
                <SelectValue placeholder="Tất cả trạng thái" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Tất cả trạng thái</SelectItem>
                {materialStatuses.map(status => <SelectItem key={status.id} value={status.name}>{status.name}</SelectItem>)}
              </SelectContent>
            </Select>
            <Select
              value={managementTypeFilter}
              onValueChange={setManagementTypeFilter}
            >
              <SelectTrigger>
                <SelectValue placeholder="Tất cả loại quản lý" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Tất cả loại quản lý</SelectItem>
                {managementTypes.map(type => <SelectItem key={type.id} value={type.name}>{type.name}</SelectItem>)}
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
                <TableHead>Mã VT/HH</TableHead>
                <TableHead>Tên VT/Hàng hóa</TableHead>
                <TableHead>Part No</TableHead>
                <TableHead>ĐVT</TableHead>
                <TableHead>Quản lý</TableHead>
                <TableHead>Trạng thái</TableHead>
                <TableHead className="w-[120px]">Thao tác</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {materialsLoading ? (
                 <TableRow>
                    <TableCell colSpan={8} className="h-24 text-center">
                      Đang tải dữ liệu...
                    </TableCell>
                  </TableRow>
              ) : paginatedMaterials.length > 0 ? (
                paginatedMaterials.map((material, index) => (
                  <TableRow key={material.id}>
                    <TableCell className="text-center">
                      {startItem + index}
                    </TableCell>
                    <TableCell className="font-medium text-primary hover:underline cursor-pointer">
                      {material.code}
                    </TableCell>
                    <TableCell>{material.name}</TableCell>
                    <TableCell className="text-muted-foreground">
                      {material.partNo}
                    </TableCell>
                    <TableCell>{material.unit}</TableCell>
                    <TableCell>
                      <span
                        className={cn(
                          "rounded-md px-2.5 py-1 text-xs font-semibold",
                          material.managementType === "Batch"
                            ? "bg-sky-100 text-sky-800"
                            : "bg-emerald-100 text-emerald-800"
                        )}
                      >
                        {material.managementType}
                      </span>
                    </TableCell>
                     <TableCell>
                      <span
                        className={cn(
                          "rounded-md px-2.5 py-1 text-xs font-semibold",
                          getStatusBadgeClass(material.status)
                        )}
                      >
                        {material.status}
                      </span>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center space-x-1">
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 text-muted-foreground"
                          onClick={() => handleView(material)}
                        >
                          <Eye className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 text-muted-foreground"
                          onClick={() => handleEdit(material)}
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
                                Hành động này không thể được hoàn tác. Vật tư/hàng hóa "
                                {material.name}" sẽ bị xóa vĩnh viễn.
                              </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                              <AlertDialogCancel>Hủy</AlertDialogCancel>
                              <AlertDialogAction
                                onClick={() => handleDelete(material.id)}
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
                    colSpan={8}
                    className="h-24 text-center text-muted-foreground"
                  >
                    Không tìm thấy vật tư/hàng hóa nào.
                    <br />
                    <Button variant="link" className="text-xs" onClick={() => (window.location.href = '/')}>
                        Hãy thử đưa dữ liệu mẫu vào DB từ trang Dashboard.
                    </Button>
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
        <CardFooter className="flex items-center justify-between pt-4">
          <div className="text-sm text-muted-foreground">
            Hiển thị {filteredMaterials.length > 0 ? startItem : 0}-{endItem}{" "}
            trên {filteredMaterials.length} bản ghi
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
            {Array.from({length: totalPages}, (_, i) => i + 1).map((page) => (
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
        <DialogContent className="sm:max-w-4xl">
          <DialogHeader>
            <DialogTitle>
              {viewMode
                ? "Chi tiết vật tư/hàng hóa"
                : selectedMaterial
                ? "Cập nhật vật tư/hàng hóa"
                : "Thêm vật tư/hàng hóa mới"}
            </DialogTitle>
          </DialogHeader>
          <MaterialForm
            material={selectedMaterial}
            allMaterials={materials?.filter(m => m.status !== 'Chờ định danh') || []}
            onSubmit={handleFormSubmit}
            onCancel={handleCancel}
            viewMode={viewMode}
            units={units}
            materialStatuses={materialStatuses}
            countries={countries}
          />
        </DialogContent>
      </Dialog>
    </div>
  );
}
    