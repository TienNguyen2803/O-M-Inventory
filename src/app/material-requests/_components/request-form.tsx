
"use client";

import * as React from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, useFieldArray } from "react-hook-form";
import * as z from "zod";
import { format } from "date-fns";
import { vi } from "date-fns/locale";

import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { CalendarIcon, Plus, Save, Check, Trash2, Send, Undo2, X, AlertTriangle } from "lucide-react";
import type { Material, MaterialRequest, MasterDataItem } from "@/lib/types";
import { useMemo } from "react";
import { ScrollArea } from "@/components/ui/scroll-area";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { Checkbox } from "@/components/ui/checkbox";

const formSchema = z.object({
  id: z.string(),
  requestDate: z.date(),
  priority: z.string(),
  requesterDept: z.string().min(1, "Đơn vị sử dụng là bắt buộc."),
  workOrder: z.string().optional(),
  reason: z.string().min(1, "Lý do là bắt buộc."),
  items: z.array(
    z.object({
      materialId: z.string().optional(),
      materialCode: z.string(),
      materialName: z.string().min(1, "Tên vật tư/hàng hóa là bắt buộc."),
      partNumber: z.string(),
      unit: z.string().min(1, "ĐVT là bắt buộc."),
      requestedQuantity: z.coerce.number().min(1, "SL phải > 0"),
      stock: z.number(),
      notes: z.string().optional(),
    })
  ).min(1, "Phải có ít nhất một vật tư/hàng hóa trong yêu cầu."),
});

export type RequestFormValues = z.infer<typeof formSchema>;

type RequestFormProps = {
  request: MaterialRequest | null;
  materials: Material[]; // To select new materials
  onSubmit: (values: RequestFormValues, action?: 'save' | 'submit_approval') => void;
  onRecall: (requestId: string) => void;
  onCancel: () => void;
  onComplete: (requestId: string) => void;
  onCancelRequest: (requestId: string) => void;
  viewMode: boolean;
  priorities: MasterDataItem[];
  departments: MasterDataItem[];
};

const FormSectionHeader = ({ title }: { title: string }) => (
  <h3 className="text-sm font-semibold text-foreground uppercase tracking-wider text-primary border-b pb-2 mb-2">
    {title}
  </h3>
);

// New Component for Material Search Dialog
const MaterialSearchDialog = ({
  isOpen,
  onOpenChange,
  materials,
  onItemsSelected,
  onAddNewMaterial,
}: {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  materials: Material[];
  onItemsSelected: (materials: Material[]) => void;
  onAddNewMaterial: (materialName: string) => void;
}) => {
  const [searchTerm, setSearchTerm] = React.useState('');
  const [selectedItems, setSelectedItems] = React.useState<Record<string, boolean>>({});
  const inputRef = React.useRef<HTMLInputElement>(null);

  React.useEffect(() => {
    if (isOpen) {
      const timer = setTimeout(() => {
        inputRef.current?.focus();
      }, 100);
      return () => clearTimeout(timer);
    } else {
      // Reset state on close
      setSearchTerm('');
      setSelectedItems({});
    }
  }, [isOpen]);

  const filteredMaterials = React.useMemo(() => {
    if (searchTerm.length < 2) return [];
    const lowercasedFilter = searchTerm.toLowerCase();
    return materials.filter(
      (material) =>
        material.name.toLowerCase().includes(lowercasedFilter) ||
        material.code.toLowerCase().includes(lowercasedFilter) ||
        (material.partNo && material.partNo.toLowerCase().includes(lowercasedFilter))
    ).slice(0, 50);
  }, [searchTerm, materials]);

  const handleSelectItem = (materialId: string, checked: boolean) => {
    setSelectedItems(prev => ({ ...prev, [materialId]: checked }));
  };

  const handleSelectAll = (checked: boolean) => {
    const newSelected = { ...selectedItems };
    filteredMaterials.forEach(item => {
      newSelected[item.id] = checked;
    });
    setSelectedItems(newSelected);
  };

  const handleSubmit = () => {
    const selectedMaterials = materials.filter(m => selectedItems[m.id]);
    onItemsSelected(selectedMaterials);
    onOpenChange(false);
  };
  
  const allItemsSelected = filteredMaterials.length > 0 && filteredMaterials.every(item => !!selectedItems[item.id]);
  const someItemsSelected = filteredMaterials.some(item => !!selectedItems[item.id]);
  const headerCheckboxState = allItemsSelected ? true : (someItemsSelected ? 'indeterminate' : false);
  const totalSelectedCount = Object.values(selectedItems).filter(Boolean).length;
  
  const handleAddNewAndClose = (name: string) => {
    onAddNewMaterial(name);
    onOpenChange(false);
  }

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-4xl">
        <DialogHeader>
          <DialogTitle>Tìm kiếm & Chọn vật tư/hàng hóa</DialogTitle>
          <DialogDescription>
            Gõ ít nhất 2 ký tự để tìm kiếm theo Mã VT/HH, Tên, hoặc Part Number.
          </DialogDescription>
        </DialogHeader>
        <div className="flex flex-col gap-4">
          <Input
            ref={inputRef}
            placeholder="Tìm mã, tên, part no..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
          <ScrollArea className="h-72 border rounded-md">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-[50px]">
                    <Checkbox 
                      checked={headerCheckboxState}
                      onCheckedChange={(checked) => handleSelectAll(checked === true)}
                    />
                  </TableHead>
                  <TableHead>Tên Vật tư/Hàng hóa</TableHead>
                  <TableHead>Mã VT/HH / Part No</TableHead>
                  <TableHead className="text-right">Tồn Kho</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {searchTerm.length < 2 ? (
                  <TableRow>
                    <TableCell colSpan={4} className="h-24 text-center text-sm text-muted-foreground">
                      Gõ ít nhất 2 ký tự để tìm kiếm...
                    </TableCell>
                  </TableRow>
                ) : filteredMaterials.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={4} className="p-4 text-center">
                      <p className="text-sm text-muted-foreground mb-2">Không tìm thấy vật tư/hàng hóa.</p>
                      <Button className="w-full" onClick={() => handleAddNewAndClose(searchTerm)}>
                        <Plus className="mr-2 h-4 w-4"/> Yêu cầu vật tư/hàng hóa mới: "{searchTerm}"
                      </Button>
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredMaterials.map((material) => (
                    <TableRow key={material.id} onClick={() => handleSelectItem(material.id, !selectedItems[material.id])} className="cursor-pointer">
                      <TableCell>
                        <Checkbox checked={!!selectedItems[material.id]} />
                      </TableCell>
                      <TableCell className="font-semibold">{material.name}</TableCell>
                      <TableCell className="text-muted-foreground">
                        <div>{material.code}</div>
                        <div className="text-xs">{material.partNo}</div>
                      </TableCell>
                      <TableCell className="text-right">{material.stock}</TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </ScrollArea>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Hủy
          </Button>
          <Button onClick={handleSubmit} disabled={totalSelectedCount === 0}>
            Thêm vào phiếu ({totalSelectedCount})
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};


export function RequestForm({
  request,
  materials,
  onSubmit,
  onRecall,
  onCancel,
  onComplete,
  onCancelRequest,
  viewMode,
  priorities,
  departments,
}: RequestFormProps) {
  const form = useForm<RequestFormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: request
      ? {
          ...request,
          requestDate: new Date(request.requestDate),
        }
      : {
          id: "",
          requestDate: new Date(),
          priority: "Bình thường",
          requesterDept: "",
          workOrder: "",
          reason: "",
          items: [],
          status: "Mới",
        },
  });

  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: "items",
  });
  
  const isEffectivelyReadOnly = viewMode || !['Mới', 'Từ chối'].includes(request?.status || 'Mới');
  
  const watchedItems = form.watch("items");
  
  const [isMaterialSearchOpen, setMaterialSearchOpen] = React.useState(false);

  const scrollContainerRef = React.useRef<HTMLDivElement>(null);
  const prevItemsLength = React.useRef(fields.length);

  React.useEffect(() => {
    if (fields.length > prevItemsLength.current) {
      const scrollContainer = scrollContainerRef.current;
      if (scrollContainer) {
        setTimeout(() => {
          scrollContainer.scrollTop = scrollContainer.scrollHeight;
        }, 100);
      }
    }
    prevItemsLength.current = fields.length;
  }, [fields.length]);

  const handleItemsSelected = (selectedMaterials: Material[]) => {
    const currentItems = form.getValues("items");
    const newItems = selectedMaterials
      .filter(selMat => !currentItems.some(item => item.materialId === selMat.id))
      .map(material => ({
        materialId: material.id,
        materialName: material.name,
        materialCode: material.code,
        partNumber: material.partNo,
        unit: material.unit,
        stock: material.stock,
        requestedQuantity: 1,
        notes: "",
    }));

    append(newItems);
  };
  
  const handleAddNewMaterial = (materialName: string) => {
    const newItemData = {
      materialId: undefined,
      materialName: materialName,
      materialCode: "TẠO MỚI",
      partNumber: "",
      unit: "",
      stock: 0,
      requestedQuantity: 1,
      notes: "",
    };
    append(newItemData);
    setMaterialSearchOpen(false);
  };

  return (
    <>
    <Form {...form}>
      <form
        onSubmit={(e) => {e.preventDefault()}}
        className="space-y-4 pt-2 min-w-0"
      >
        <div ref={scrollContainerRef} className="max-h-[80vh] overflow-y-auto -mr-6">
          <div className="pr-6">
            {request?.status === 'Từ chối' && request.rejectionReason && (
              <Alert variant="destructive" className="mb-4">
                <AlertTriangle className="h-4 w-4" />
                <AlertTitle>Yêu cầu đã bị từ chối</AlertTitle>
                <AlertDescription>
                  Lý do: {request.rejectionReason}
                </AlertDescription>
              </Alert>
            )}
            <div className="grid grid-cols-3 gap-x-6 gap-y-4 items-end">
              <FormField
                control={form.control}
                name="id"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Mã Phiếu</FormLabel>
                    <FormControl>
                      <Input {...field} disabled className="bg-card" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="requestDate"
                render={({ field }) => (
                  <FormItem className="flex flex-col">
                    <FormLabel>Ngày yêu cầu</FormLabel>
                    <Popover>
                      <PopoverTrigger asChild>
                        <FormControl>
                          <Button
                            variant={"outline"}
                            className={cn(
                              "w-full pl-3 text-left font-normal bg-card",
                              !field.value && "text-muted-foreground"
                            )}
                            disabled={isEffectivelyReadOnly}
                          >
                            {field.value ? (
                              format(field.value, "dd/MM/yyyy")
                            ) : (
                              <span>Chọn ngày</span>
                            )}
                            <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                          </Button>
                        </FormControl>
                      </PopoverTrigger>
                      <PopoverContent className="w-auto p-0" align="start">
                        <Calendar
                          mode="single"
                          selected={field.value}
                          onSelect={field.onChange}
                          initialFocus
                        />
                      </PopoverContent>
                    </Popover>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="priority"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Độ ưu tiên</FormLabel>
                    <Select
                      onValueChange={field.onChange}
                      defaultValue={field.value}
                      disabled={isEffectivelyReadOnly}
                    >
                      <FormControl>
                        <SelectTrigger className="bg-card">
                          <SelectValue placeholder="Chọn độ ưu tiên" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {priorities.map(priority => <SelectItem key={priority.id} value={priority.name}>{priority.name}</SelectItem>)}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="col-span-2">
                <FormField
                  control={form.control}
                  name="requesterDept"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Đơn vị sử dụng</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value} disabled={isEffectivelyReadOnly}>
                        <FormControl>
                          <SelectTrigger className="bg-card">
                            <SelectValue placeholder="Chọn đơn vị" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {departments.map((dept) => (
                            <SelectItem key={dept.id} value={dept.name}>
                              {dept.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <FormField
                control={form.control}
                name="workOrder"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Mã WO/Công trình</FormLabel>
                    <FormControl>
                      <Input {...field} disabled={isEffectivelyReadOnly} className="bg-card" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="col-span-3">
                <FormField
                  control={form.control}
                  name="reason"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Lý do / Mục đích</FormLabel>
                      <FormControl>
                        <Textarea {...field} disabled={isEffectivelyReadOnly} className="bg-card" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
            </div>

            <div className="space-y-2 pt-2">
              <FormSectionHeader title="Chi tiết vật tư/hàng hóa đề nghị cấp" />
              {form.formState.errors.items?.root && <p className="text-sm font-medium text-destructive">{form.formState.errors.items.root.message}</p>}
              <div className="w-full overflow-x-auto rounded-md border">
                <Table className="min-w-[1200px]">
                  <TableHeader>
                    <TableRow>
                      <TableHead className="w-[30%]">Tên Vật tư/Hàng hóa</TableHead>
                      <TableHead>Mã VT/HH</TableHead>
                      <TableHead>Part Number</TableHead>
                      <TableHead>ĐVT</TableHead>
                      <TableHead className="text-right">Tồn Kho</TableHead>
                      <TableHead className="text-right w-[120px]">SL YC</TableHead>
                      <TableHead>Ghi Chú</TableHead>
                      {!isEffectivelyReadOnly && <TableHead className="w-[50px]"></TableHead>}
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {fields.map((field, index) => (
                        <TableRow key={field.id}>
                            <TableCell className="font-medium align-top p-1 min-w-[250px]">
                               <FormField
                                  control={form.control}
                                  name={`items.${index}.materialName`}
                                  render={({ field }) => (
                                    <FormItem>
                                        <Input
                                            {...field}
                                            disabled={isEffectivelyReadOnly || !!watchedItems[index].materialId}
                                            className={cn("bg-card", !!watchedItems[index].materialId && "border-0 shadow-none focus-visible:ring-0")}
                                        />
                                      <FormMessage />
                                    </FormItem>
                                  )}
                                />
                            </TableCell>
                            <TableCell className="text-muted-foreground align-top pt-3">{watchedItems[index].materialCode}</TableCell>
                            <TableCell className="align-top p-1">
                              <Input 
                                value={watchedItems[index].partNumber}
                                onChange={(e) => form.setValue(`items.${index}.partNumber`, e.target.value)}
                                disabled={isEffectivelyReadOnly || !!watchedItems[index].materialId}
                                className="bg-card border-0 p-2"
                               />
                            </TableCell>
                             <TableCell className="align-top p-1">
                               <Input 
                                value={watchedItems[index].unit}
                                onChange={(e) => form.setValue(`items.${index}.unit`, e.target.value)}
                                disabled={isEffectivelyReadOnly || !!watchedItems[index].materialId}
                                className="bg-card border-0 p-2 w-16"
                               />
                               <FormMessage>{form.formState.errors?.items?.[index]?.unit?.message}</FormMessage>
                            </TableCell>
                            <TableCell className="text-right align-top pt-3">{watchedItems[index].stock}</TableCell>
                            <TableCell className="p-1 align-top">
                                 <FormField
                                    control={form.control}
                                    name={`items.${index}.requestedQuantity`}
                                    render={({ field: inputField }) => (
                                        <Input type="number" {...inputField} disabled={isEffectivelyReadOnly} className="text-right bg-card" />
                                    )}
                                />
                            </TableCell>
                            <TableCell className="p-1 align-top">
                                 <FormField
                                    control={form.control}
                                    name={`items.${index}.notes`}
                                    render={({ field: inputField }) => (
                                        <Input {...inputField} disabled={isEffectivelyReadOnly} className="bg-card" />
                                    )}
                                />
                            </TableCell>
                             {!isEffectivelyReadOnly && (
                            <TableCell className="p-1 align-top">
                                <Button type="button" variant="ghost" size="icon" onClick={() => remove(index)}>
                                <Trash2 className="h-4 w-4 text-destructive" />
                                </Button>
                            </TableCell>
                            )}
                        </TableRow>
                    ))}
                    {fields.length === 0 && (
                         <TableRow>
                            <TableCell colSpan={isEffectivelyReadOnly ? 7 : 8} className="h-24 text-center text-muted-foreground">
                                Chưa có vật tư/hàng hóa nào. Nhấn "Thêm vật tư/hàng hóa" để bắt đầu.
                            </TableCell>
                        </TableRow>
                    )}
                  </TableBody>
                </Table>
              </div>
            </div>

            <DialogFooter className="!justify-between items-center sticky bottom-0 bg-background py-4">
               <div className="flex items-center">
                {!isEffectivelyReadOnly && (
                    <Button
                      type="button"
                      variant="link"
                      size="sm"
                      className="p-0 h-auto"
                      onClick={() => setMaterialSearchOpen(true)}
                    >
                      <Plus className="mr-2 h-4 w-4" />
                      Thêm vật tư/hàng hóa
                    </Button>
                )}
              </div>
              <div className="flex items-center gap-2">
                 {!viewMode && request && ['Mới', 'Chờ duyệt', 'Từ chối', 'Đã duyệt'].includes(request.status) && (
                  <AlertDialog>
                    <AlertDialogTrigger asChild>
                      <Button type="button" variant="destructive">
                         <X className="mr-2 h-4 w-4"/> Hủy yêu cầu
                      </Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                      <AlertDialogHeader>
                        <AlertDialogTitle>Bạn có chắc chắn muốn hủy yêu cầu này?</AlertDialogTitle>
                        <AlertDialogDescription>
                          Hành động này sẽ chuyển trạng thái yêu cầu "{request.id}" thành "Đã hủy". Bạn không thể hoàn tác hành động này.
                        </AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel>Không</AlertDialogCancel>
                        <AlertDialogAction onClick={() => onCancelRequest(request!.id)} className="bg-destructive hover:bg-destructive/90">
                          Hủy yêu cầu
                        </AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                )}
                <Button type="button" variant="outline" onClick={onCancel}>
                  Hủy
                </Button>
                
                {/* Draft or Rejected state */}
                {!viewMode && (request?.status === 'Mới' || request?.status === 'Từ chối') && (
                  <>
                    <Button type="button" variant="outline" onClick={form.handleSubmit(values => onSubmit(values, 'save'))}>
                      <Save className="mr-2 h-4 w-4" />
                      Lưu
                    </Button>
                    <Button type="button" onClick={form.handleSubmit(values => onSubmit(values, 'submit_approval'))}>
                      <Send className="mr-2 h-4 w-4" />
                      Gửi phê duyệt
                    </Button>
                  </>
                )}

                {/* Pending state */}
                {!viewMode && request?.status === 'Chờ duyệt' && (
                    <Button type="button" variant="outline" onClick={() => onRecall(request!.id)}>
                        <Undo2 className="mr-2 h-4 w-4"/> Triệu hồi
                    </Button>
                )}

                 {/* Approved state */}
                {!viewMode && request?.status === 'Đã duyệt' && (
                  <>
                    <Button type="button" variant="outline" onClick={() => onRecall(request!.id)}>
                      <Undo2 className="mr-2 h-4 w-4" />
                      Triệu hồi
                    </Button>
                     <Button type="button" onClick={() => onComplete(request!.id)}>
                      <Check className="mr-2 h-4 w-4" />
                      Hoàn thành
                    </Button>
                  </>
                )}
              </div>
            </DialogFooter>
          </div>
        </div>
      </form>
    </Form>
    <MaterialSearchDialog
        isOpen={isMaterialSearchOpen}
        onOpenChange={setMaterialSearchOpen}
        materials={materials}
        onItemsSelected={handleItemsSelected}
        onAddNewMaterial={handleAddNewMaterial}
    />
    </>
  );
}
