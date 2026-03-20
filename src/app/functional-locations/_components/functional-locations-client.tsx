"use client";

import { useState, useMemo, useEffect } from "react";
import type { FunctionalLocation, MasterDataCategory } from "@/lib/types";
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
import { useToast } from "@/hooks/use-toast";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { FunctionalLocationForm, type FunctionalLocationFormValues } from "./functional-location-form";
import { useCollection } from "@/firebase/firestore/use-collection";
import {
  collection,
  doc,
  deleteDoc,
  setDoc,
  updateDoc,
} from "firebase/firestore";
import { useFirestore, useMemoFirebase } from "@/firebase";

type FunctionalLocationsClientProps = {
  masterData: MasterDataCategory[];
};

const Breadcrumbs = () => (
  <div className="text-sm text-muted-foreground mb-1">
    <span className="cursor-pointer hover:text-primary">Trang chủ</span>
    <span className="mx-2">/</span>
    <span className="cursor-pointer hover:text-primary">Danh mục</span>
  </div>
);

export function FunctionalLocationsClient({ masterData }: FunctionalLocationsClientProps) {
  const firestore = useFirestore();
  const locationsCollection = useMemoFirebase(
    () => (firestore ? collection(firestore, "functional_locations") : null),
    [firestore]
  );
  const { data: locations, loading } =
    useCollection<FunctionalLocation>(locationsCollection);

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [selectedLocation, setSelectedLocation] =
    useState<FunctionalLocation | null>(null);
  const [viewMode, setViewMode] = useState(false);
  const { toast } = useToast();

  // Filter and search states
  const [searchQuery, setSearchQuery] = useState("");
  const [systemFilter, setSystemFilter] = useState("all");

  const systems = useMemo(
    () => masterData.find((cat) => cat.id === "plant-systems")?.items || [],
    [masterData]
  );

  const filteredLocations = useMemo(() => {
    if (!locations) return [];
    return locations.filter((location) => {
      const searchLower = searchQuery.toLowerCase();
      const matchesSearch =
        !searchQuery ||
        location.code.toLowerCase().includes(searchLower) ||
        location.name.toLowerCase().includes(searchLower) ||
        (location.description && location.description.toLowerCase().includes(searchLower));

      const matchesSystem =
        systemFilter === "all" || location.system === systemFilter;

      return matchesSearch && matchesSystem;
    });
  }, [locations, searchQuery, systemFilter]);

  // Pagination states
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, systemFilter]);

  const totalPages = Math.ceil(filteredLocations.length / itemsPerPage);
  const paginatedLocations = filteredLocations.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );
  const startItem = (currentPage - 1) * itemsPerPage + 1;
  const endItem = Math.min(
    currentPage * itemsPerPage,
    filteredLocations.length
  );

  const handleAdd = () => {
    setSelectedLocation(null);
    setViewMode(false);
    setIsFormOpen(true);
  };

  const handleEdit = (location: FunctionalLocation) => {
    setSelectedLocation(location);
    setViewMode(false);
    setIsFormOpen(true);
  };

  const handleView = (location: FunctionalLocation) => {
    setSelectedLocation(location);
    setViewMode(true);
    setIsFormOpen(true);
  };

  const handleDelete = (locationId: string) => {
    if (!firestore) return;
    const docRef = doc(firestore, "functional_locations", locationId);
    deleteDoc(docRef).catch((err) => console.error(err));
    toast({
      title: "Thành công",
      description: "Đã xóa vị trí lắp đặt thành công.",
      variant: "destructive",
    });
  };

  const handleFormSubmit = (values: FunctionalLocationFormValues) => {
    if (viewMode || !firestore) {
      setIsFormOpen(false);
      return;
    }
    const isEditing = !!selectedLocation;

    if (isEditing) {
      const updatedLocation: FunctionalLocation = {
        ...selectedLocation,
        ...values,
      };
      const docRef = doc(firestore, "functional_locations", selectedLocation.id);
      updateDoc(docRef, updatedLocation as any).catch((err) =>
        console.error(err)
      );
    } else {
      const newLocationId = `fl-${Date.now()}`;
      const newLocation: FunctionalLocation = {
        id: newLocationId,
        ...values,
      };
      const docRef = doc(firestore, "functional_locations", newLocationId);
      setDoc(docRef, newLocation).catch((err) => console.error(err));
    }
    setIsFormOpen(false);
    toast({
      title: "Thành công",
      description: isEditing
        ? "Đã cập nhật vị trí lắp đặt."
        : "Đã thêm vị trí lắp đặt mới.",
    });
  };

  const handleCancel = () => {
    setIsFormOpen(false);
  };

  return (
    <div className="w-full space-y-2">
      <PageHeader title="Danh mục Vị trí Lắp đặt" breadcrumbs={<Breadcrumbs />}>
        <Button onClick={handleAdd}>
          <Plus className="mr-2 h-4 w-4" />
          Thêm mới
        </Button>
      </PageHeader>

      <Card>
        <CardContent className="pt-6">
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
            <Input
              placeholder="Mã vị trí, tên, mô tả..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
            <Select value={systemFilter} onValueChange={setSystemFilter}>
              <SelectTrigger>
                <SelectValue placeholder="-- Tất cả hệ thống --" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">-- Tất cả hệ thống --</SelectItem>
                {systems.map((system) => (
                  <SelectItem key={system.id} value={system.name}>
                    {system.name}
                  </SelectItem>
                ))}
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
                <TableHead>Mã Vị trí</TableHead>
                <TableHead>Tên Vị trí</TableHead>
                <TableHead>Hệ thống</TableHead>
                <TableHead>Mô tả</TableHead>
                <TableHead className="w-[120px]">Thao tác</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell
                    colSpan={5}
                    className="h-24 text-center text-muted-foreground"
                  >
                    Đang tải...
                  </TableCell>
                </TableRow>
              ) : paginatedLocations.length > 0 ? (
                paginatedLocations.map((location) => {
                  return (
                    <TableRow key={location.id}>
                      <TableCell
                        className="font-medium text-primary hover:underline cursor-pointer"
                        onClick={() => handleView(location)}
                      >
                        {location.code}
                      </TableCell>
                      <TableCell>{location.name}</TableCell>
                      <TableCell className="text-muted-foreground">
                        {location.system}
                      </TableCell>
                      <TableCell className="text-muted-foreground">
                        {location.description}
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center space-x-1">
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 text-muted-foreground"
                            onClick={() => handleView(location)}
                          >
                            <Eye className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 text-muted-foreground"
                            onClick={() => handleEdit(location)}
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
                                  Hành động này không thể được hoàn tác. Vị trí
                                  "{location.name}" sẽ bị xóa vĩnh viễn.
                                </AlertDialogDescription>
                              </AlertDialogHeader>
                              <AlertDialogFooter>
                                <AlertDialogCancel>Hủy</AlertDialogCancel>
                                <AlertDialogAction
                                  onClick={() => handleDelete(location.id)}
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
                  );
                })
              ) : (
                <TableRow>
                  <TableCell
                    colSpan={5}
                    className="h-24 text-center text-muted-foreground"
                  >
                    Không tìm thấy vị trí nào.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
        <CardFooter className="flex items-center justify-between pt-4">
          <div className="text-sm text-muted-foreground">
            Hiển thị {filteredLocations.length > 0 ? startItem : 0}-{endItem}{" "}
            trên {filteredLocations.length} bản ghi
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
            {[...Array(totalPages)].map((_, i) => (
              <Button
                key={i}
                variant={currentPage === i + 1 ? "default" : "outline"}
                size="icon"
                className="h-8 w-8"
                onClick={() => setCurrentPage(i + 1)}
              >
                {i + 1}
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
        <DialogContent className="sm:max-w-3xl">
          <DialogHeader>
            <DialogTitle>
              {viewMode
                ? `Chi tiết Vị trí Lắp đặt: ${selectedLocation?.name}`
                : selectedLocation
                ? "Cập nhật Vị trí"
                : "Tạo Vị trí mới"}
            </DialogTitle>
          </DialogHeader>
          <FunctionalLocationForm
            location={selectedLocation}
            onSubmit={handleFormSubmit}
            onCancel={handleCancel}
            viewMode={viewMode}
            systems={systems}
          />
        </DialogContent>
      </Dialog>
    </div>
  );
}
