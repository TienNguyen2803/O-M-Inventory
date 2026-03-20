
"use client";

import * as React from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, useFieldArray } from "react-hook-form";
import * as z from "zod";
import { Plus, Save, Trash2, Check, Send, Undo2, X, AlertTriangle, Upload, Download, ChevronsUpDown } from "lucide-react";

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
  Table,
  TableBody,
  TableCell,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { DialogFooter } from "@/components/ui/dialog";
import type { PurchaseRequest, MasterDataItem, MaterialRequest, MaterialRequestItem, PurchaseRequestItem, Material, Supplier } from "@/lib/types";
import { cn } from "@/lib/utils";
import { MaterialSelector } from "./material-request-item-selector";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { useToast } from "@/hooks/use-toast";
import Papa from "papaparse";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem } from "cmdk";


const formSchema = z.object({
  id: z.string(),
  fundingSource: z.string().min(1, "Nguồn vốn là bắt buộc."),
  source: z.string().min(1, "Nguồn gốc là bắt buộc."),
  description: z.string().min(1, "Diễn giải là bắt buộc."),
  items: z.array(
    z.object({
      id: z.string(),
      materialId: z.string().optional(),
      materialRequestId: z.string().optional(),
      materialRequestItemId: z.string().optional(),
      materialCode: z.string(),
      originalMaterialCode: z.string().optional(),
      name: z.string().min(1, "Tên hàng hóa là bắt buộc"),
      partNumber: z.string(),
      unit: z.string().min(1, "ĐVT là bắt buộc"),
      quantity: z.coerce.number().min(1, "SL phải > 0"),
      estimatedPrice: z.coerce.number().min(0, "Đơn giá không được âm"),
      suggestedSupplier: z.string().min(1, "NCC là bắt buộc"),
    })
  ).min(1, "Phải có ít nhất một mặt hàng."),
});

export type PurchaseRequestFormValues = z.infer<typeof formSchema>;

type PurchaseRequestFormProps = {
  request: PurchaseRequest | null;
  materialRequests: MaterialRequest[];
  allMaterials: Material[];
  allSuppliers: Supplier[];
  onSubmit: (values: PurchaseRequestFormValues, action?: 'save' | 'submit_approval') => void;
  onRecall: (requestId: string) => void;
  onCancel: () => void;
  onComplete: (requestId: string) => void;
  onCancelRequest: (requestId: string) => void;
  viewMode: boolean;
  fundingSources: MasterDataItem[];
  sources: MasterDataItem[];
};

const FormSectionHeader = ({ title, children }: { title: string, children?: React.ReactNode }) => (
  <div className="flex justify-between items-center mt-6 mb-2">
    <h3 className="text-sm font-semibold text-foreground uppercase tracking-wider text-primary">
      {title}
    </h3>
    {children}
  </div>
);

const SupplierCombobox = ({ value, onChange, disabled, suppliers }: { value: string, onChange: (value: string) => void, disabled: boolean, suppliers: Supplier[] }) => {
  const [open, setOpen] = React.useState(false);
  const [searchTerm, setSearchTerm] = React.useState("");

  const filteredSuppliers = searchTerm
    ? suppliers.filter(s => s.name.toLowerCase().includes(searchTerm.toLowerCase()))
    : suppliers;
    
  const hasExactMatch = suppliers.some(s => s.name.toLowerCase() === searchTerm.toLowerCase().trim());
  const canCreate = searchTerm.trim().length > 0 && !hasExactMatch;

  const handleSelect = (name: string) => {
    onChange(name);
    setOpen(false);
    setSearchTerm("");
  };
  
  React.useEffect(() => {
    if (!open) {
      setSearchTerm("");
    }
  }, [open]);

  return (
    <Popover open={open} onOpenChange={setOpen} modal={true}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          role="combobox"
          aria-expanded={open}
          className={cn("w-[250px] justify-between font-normal", !value && "text-muted-foreground")}
          disabled={disabled}
        >
          <span className="truncate">{value || "Chọn hoặc nhập NCC..."}</span>
          <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-[350px] p-0">
        <Command shouldFilter={false}>
          <CommandInput placeholder="Tìm hoặc tạo NCC..." value={searchTerm} onValueChange={setSearchTerm} />
          <CommandEmpty>Không tìm thấy.</CommandEmpty>
          <CommandGroup>
            {canCreate && (
              <CommandItem
                key="create-new"
                value={searchTerm.trim()}
                onSelect={() => handleSelect(searchTerm.trim())}
                className="text-primary cursor-pointer"
              >
                <Plus className="mr-2 h-4 w-4" />
                Tạo mới nhà cung cấp "{searchTerm.trim()}"
              </CommandItem>
            )}
            {filteredSuppliers.map((supplier) => (
              <CommandItem key={supplier.id} value={supplier.name} onSelect={() => handleSelect(supplier.name)} className="cursor-pointer">
                <Check className={cn("mr-2 h-4 w-4", value === supplier.name ? "opacity-100" : "opacity-0")} />
                {supplier.name}
              </CommandItem>
            ))}
          </CommandGroup>
        </Command>
      </PopoverContent>
    </Popover>
  );
};


export function PurchaseRequestForm({
  request,
  materialRequests,
  allMaterials,
  allSuppliers,
  onSubmit,
  onRecall,
  onCancel,
  onComplete,
  onCancelRequest,
  viewMode,
  fundingSources,
  sources,
}: PurchaseRequestFormProps) {
  const { toast } = useToast();
  const form = useForm<PurchaseRequestFormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: request
      ? { ...request }
      : {
          id: "",
          fundingSource: "SCL",
          source: "Trong nước",
          description: "",
          items: [],
        },
  });

  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: "items",
  });
  
  const watchedItems = form.watch("items");
  const totalAmount = watchedItems.reduce((sum, item) => sum + (item.quantity || 0) * (item.estimatedPrice || 0), 0);
  const isEffectivelyReadOnly = viewMode || !['Mới', 'Từ chối'].includes(request?.status || 'Mới');
  
  const [isSelectorOpen, setIsSelectorOpen] = React.useState(false);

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

  const approvedMaterialRequestItems = React.useMemo(() => {
    return materialRequests
      .filter(mr => mr.status === 'Đã duyệt')
      .flatMap(mr => mr.items.map(item => ({ ...item, parentRequestId: mr.id })));
  }, [materialRequests]);

  const updateDescription = (futureItems: PurchaseRequestItem[]) => {
    const currentDesc = form.getValues('description') || '';
    const systemPrefix = 'Mua sắm theo YCVT:';
    const defaultSystemText = "Mua sắm vật tư/hàng hóa lẻ theo kế hoạch";
    const lines = currentDesc.split('\n');
    let userText = '';

    if (lines.length > 0 && (lines[0].startsWith(systemPrefix) || lines[0] === defaultSystemText)) {
        userText = lines.slice(1).join('\n');
    } else {
        userText = currentDesc;
    }

    const uniqueRequestIds = [...new Set(futureItems.map(item => item.materialRequestId).filter(Boolean))];
    let newSystemText = '';
    if (uniqueRequestIds.length > 0) {
        newSystemText = `${systemPrefix} ${uniqueRequestIds.sort().join(', ')}`;
    } else if (futureItems.length > 0) {
        if (!userText.trim()) {
            newSystemText = defaultSystemText;
        }
    }
    
    let newDescription = '';
    if (newSystemText && userText.trim()) {
        newDescription = `${newSystemText}\n${userText.trim()}`;
    } else if (newSystemText) {
        newDescription = newSystemText;
    } else {
        newDescription = userText.trim();
    }
    
    form.setValue("description", newDescription, { shouldValidate: true });
  }

 const handleItemsSelected = (selected: { mrItems: (MaterialRequestItem & { parentRequestId: string })[], catalogItems: Material[] }) => {
    const { mrItems, catalogItems } = selected;
    const currentItems = form.getValues('items');

    const newPrItemsFromMr: PurchaseRequestItem[] = mrItems
        .filter(newItem => !currentItems.some(field => field.materialRequestItemId === newItem.id))
        .map(item => ({
            id: `new-mr-${item.parentRequestId}-${item.id}`,
            materialId: item.materialId,
            materialRequestId: item.parentRequestId,
            materialRequestItemId: item.id,
            name: item.materialName,
            materialCode: item.materialCode,
            partNumber: item.partNumber,
            unit: item.unit,
            quantity: item.requestedQuantity,
            estimatedPrice: 0,
            suggestedSupplier: "",
        }));

    const newPrItemsFromCatalog: PurchaseRequestItem[] = catalogItems
        .filter(newItem => !currentItems.some(field => field.materialId === newItem.id))
        .map(item => ({
            id: `new-cat-${item.id}`,
            materialId: item.id,
            name: item.name,
            materialCode: item.code,
            partNumber: item.partNo,
            unit: item.unit,
            quantity: 1,
            estimatedPrice: 0,
            suggestedSupplier: "",
        }));
    
    const futureItems = [...currentItems, ...newPrItemsFromMr, ...newPrItemsFromCatalog];
    updateDescription(futureItems);

    append([...newPrItemsFromMr, ...newPrItemsFromCatalog]);
  };
  
  const handleRemoveItem = (indexToRemove: number) => {
    const futureItems = form.getValues('items').filter((_, index) => index !== indexToRemove);
    updateDescription(futureItems);
    remove(indexToRemove);
  };
  
  const handleExport = () => {
    const items = form.getValues("items");
    const csvData = items.map(item => ({
      id: item.id,
      materialId: item.materialId || '',
      materialRequestId: item.materialRequestId || '',
      materialRequestItemId: item.materialRequestItemId || '',
      name: item.name,
      materialCode: item.materialCode === 'TẠO MỚI' ? item.originalMaterialCode || '' : item.materialCode,
      partNumber: item.partNumber,
      unit: item.unit,
      quantity: item.quantity,
      estimatedPrice: item.estimatedPrice,
      suggestedSupplier: item.suggestedSupplier,
    }));

    if (csvData.length === 0) {
        const headers = "id,materialId,materialRequestId,materialRequestItemId,name,materialCode,partNumber,unit,quantity,estimatedPrice,suggestedSupplier";
        const blob = new Blob([headers], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement("a");
        const url = URL.createObjectURL(blob);
        link.setAttribute("href", url);
        link.setAttribute("download", `PR_Items_${request?.id || 'new'}.csv`);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        return;
    }

    const csv = Papa.unparse(csvData);
    const blob = new Blob([`\uFEFF${csv}`], { type: 'text/csv;charset=utf-8;' }); // BOM for Excel
    const link = document.createElement("a");
    const url = URL.createObjectURL(blob);
    link.setAttribute("href", url);
    link.setAttribute("download", `PR_Items_${request?.id || 'new'}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleFileImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      complete: (results) => {
        const importedData = results.data as any[];
        const currentItems = form.getValues("items");

        const itemsToUpdate: { item: PurchaseRequestItem, index: number }[] = [];
        const itemsToAdd: PurchaseRequestItem[] = [];

        importedData.forEach(row => {
          if (!row.name && !row.materialCode) return;

          const existingItemIndex = row.id ? currentItems.findIndex(item => item.id === row.id) : -1;
          
          const materialFromDb = allMaterials.find(m => m.code === row.materialCode);
          const materialExists = !!materialFromDb;

          const parsedItem: Omit<PurchaseRequestItem, 'id'> = {
            materialId: row.materialId || (materialExists ? materialFromDb.id : undefined),
            materialRequestId: row.materialRequestId || undefined,
            materialRequestItemId: row.materialRequestItemId || undefined,
            name: row.name || "",
            materialCode: materialExists ? row.materialCode : "TẠO MỚI",
            originalMaterialCode: materialExists ? undefined : row.materialCode,
            partNumber: row.partNumber || "",
            unit: row.unit || "",
            quantity: parseFloat(row.quantity) || 0,
            estimatedPrice: parseFloat(row.estimatedPrice) || 0,
            suggestedSupplier: row.suggestedSupplier || "",
          };

          if (existingItemIndex !== -1) {
            itemsToUpdate.push({ item: { ...parsedItem, id: row.id }, index: existingItemIndex });
          } else {
            itemsToAdd.push({ ...parsedItem, id: `imported-${Date.now()}-${Math.random()}` });
          }
        });
        
        itemsToUpdate.forEach(update => {
          form.setValue(`items.${update.index}`, update.item, { shouldValidate: true });
        });

        if (itemsToAdd.length > 0) {
          append(itemsToAdd, { shouldFocus: false });
        }
        
        const futureItems = [...form.getValues("items")];
        itemsToAdd.forEach(item => {
            const index = futureItems.findIndex(i => i.id === item.id);
            if(index === -1) futureItems.push(item);
        });
        updateDescription(futureItems);
        
        toast({
          title: "Import thành công",
          description: `Đã cập nhật ${itemsToUpdate.length} và thêm ${itemsToAdd.length} vật tư/hàng hóa.`,
        });

        if (e.target) {
            e.target.value = '';
        }
      },
      error: (error) => {
        toast({
          variant: "destructive",
          title: "Import lỗi",
          description: `Đã có lỗi xảy ra khi đọc file CSV: ${error.message}`,
        });
      }
    });
  };


  return (
    <>
    <Form {...form}>
      <form
        onSubmit={(e) => e.preventDefault()}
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
                    <FormLabel>Mã PR</FormLabel>
                    <FormControl>
                      <Input {...field} disabled className="bg-card" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="fundingSource"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Nguồn vốn</FormLabel>
                    <Select
                      onValueChange={field.onChange}
                      defaultValue={field.value}
                      disabled={isEffectivelyReadOnly}
                    >
                      <FormControl>
                        <SelectTrigger className="bg-card">
                          <SelectValue placeholder="Chọn nguồn vốn" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {fundingSources.map(source => <SelectItem key={source.id} value={source.name}>{source.name}</SelectItem>)}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="source"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Nguồn gốc</FormLabel>
                    <Select
                      onValueChange={field.onChange}
                      defaultValue={field.value}
                      disabled={isEffectivelyReadOnly}
                    >
                      <FormControl>
                        <SelectTrigger className="bg-card">
                          <SelectValue placeholder="Chọn nguồn gốc" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {sources.map(source => <SelectItem key={source.id} value={source.name}>{source.name}</SelectItem>)}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="col-span-3">
                <FormField
                  control={form.control}
                  name="description"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Diễn giải mua sắm</FormLabel>
                      <FormControl>
                        <Textarea {...field} disabled={isEffectivelyReadOnly} rows={3} className="bg-card"/>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
            </div>

            <div className="space-y-2 pt-2">
              <FormSectionHeader title="Chi tiết hàng hóa/vật tư">
                {!isEffectivelyReadOnly && (
                    <div className="flex items-center gap-2">
                        <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => document.getElementById('csv-import')?.click()}
                        >
                            <Upload className="mr-2 h-4 w-4" /> Import
                        </Button>
                        <input type="file" id="csv-import" accept=".csv" className="hidden" onChange={handleFileImport} />
                        <Button type="button" variant="outline" size="sm" onClick={handleExport}>
                            <Download className="mr-2 h-4 w-4" /> Export
                        </Button>
                    </div>
                )}
              </FormSectionHeader>
               {form.formState.errors.items?.message && <p className="text-sm font-medium text-destructive">{form.formState.errors.items.message}</p>}
              <div className="w-full rounded-md border overflow-x-auto">
                <Table className="min-w-[1400px]">
                  <TableHeader>
                    <TableRow>
                      <TableHead className="w-[25%]">TÊN HÀNG HÓA / QUY CÁCH</TableHead>
                      <TableHead>YCVT GỐC</TableHead>
                      <TableHead>MÃ VT/HH</TableHead>
                      <TableHead>PART NUMBER</TableHead>
                      <TableHead>ĐVT</TableHead>
                      <TableHead className="text-right">SL</TableHead>
                      <TableHead className="text-right">ĐƠN GIÁ (EST)</TableHead>
                      <TableHead className="text-right">THÀNH TIỀN</TableHead>
                      <TableHead>NCC ĐỀ XUẤT</TableHead>
                       {!isEffectivelyReadOnly && <TableHead className="w-[50px]"></TableHead>}
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {fields.map((item, index) => (
                      <TableRow key={item.id}>
                        <TableCell className="font-medium align-top pt-3">{item.name}</TableCell>
                        <TableCell className="text-muted-foreground align-top pt-3">{item.materialRequestId || '---'}</TableCell>
                        <TableCell className="text-muted-foreground align-top pt-3">
                          {watchedItems[index].materialCode}
                          {watchedItems[index].materialCode === 'TẠO MỚI' && watchedItems[index].originalMaterialCode && (
                            <div className="text-xs italic text-gray-500">({watchedItems[index].originalMaterialCode})</div>
                          )}
                        </TableCell>
                        <TableCell className="text-muted-foreground align-top pt-3">{item.partNumber}</TableCell>
                        <TableCell className="align-top pt-3">{item.unit}</TableCell>
                        <TableCell className="align-top p-1">
                           <FormField
                              control={form.control}
                              name={`items.${index}.quantity`}
                              render={({ field }) => (
                                <Input
                                    type="number"
                                    {...field}
                                    disabled={isEffectivelyReadOnly}
                                    className="text-right bg-card w-24"
                                    onChange={e => field.onChange(Number(e.target.value))}
                                />
                              )}
                            />
                        </TableCell>
                        <TableCell className="align-top p-1">
                           <FormField
                              control={form.control}
                              name={`items.${index}.estimatedPrice`}
                              render={({ field }) => (
                                <Input
                                    type="text"
                                    {...field}
                                    value={(field.value || 0).toLocaleString('vi-VN')}
                                    onChange={(e) => {
                                      const numValue = parseInt(e.target.value.replace(/\./g, ''), 10);
                                      field.onChange(isNaN(numValue) ? 0 : numValue);
                                    }}
                                    disabled={isEffectivelyReadOnly}
                                    className="text-right bg-card w-32"
                                />
                              )}
                            />
                        </TableCell>
                        <TableCell className="text-right font-medium align-top pt-3">
                          {((watchedItems[index]?.quantity || 0) * (watchedItems[index]?.estimatedPrice || 0)).toLocaleString('vi-VN')}
                        </TableCell>
                        <TableCell className="align-top p-1">
                          <FormField
                            control={form.control}
                            name={`items.${index}.suggestedSupplier`}
                            render={({ field }) => (
                                <SupplierCombobox
                                    value={field.value}
                                    onChange={field.onChange}
                                    disabled={isEffectivelyReadOnly}
                                    suppliers={allSuppliers}
                                />
                            )}
                            />
                        </TableCell>
                        {!isEffectivelyReadOnly && (
                            <TableCell className="align-top p-1">
                                <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive/80 hover:text-destructive" onClick={() => handleRemoveItem(index)}>
                                    <Trash2 className="h-4 w-4" />
                                </Button>
                            </TableCell>
                        )}
                      </TableRow>
                    ))}
                     {fields.length === 0 && !isEffectivelyReadOnly && (
                        <TableRow>
                            <TableCell colSpan={10} className="h-24 text-center">Chưa có hàng hóa/vật tư. Nhấn "Thêm vật tư/hàng hóa" để bắt đầu.</TableCell>
                        </TableRow>
                    )}
                    {fields.length === 0 && isEffectivelyReadOnly && (
                        <TableRow>
                            <TableCell colSpan={9} className="h-24 text-center">Không có mặt hàng nào trong yêu cầu này.</TableCell>
                        </TableRow>
                    )}
                  </TableBody>
                  <TableFooter>
                    <TableRow>
                      <TableCell colSpan={7} className="text-right font-bold p-2">Tổng cộng (VNĐ):</TableCell>
                      <TableCell className="text-right font-bold text-red-600 p-2">{totalAmount.toLocaleString('vi-VN')}</TableCell>
                      <TableCell colSpan={viewMode ? 1 : 2} className="p-2"></TableCell>
                    </TableRow>
                  </TableFooter>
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
                    onClick={() => setIsSelectorOpen(true)}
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
                        <AlertDialogAction onClick={() => onCancelRequest(request.id)} className="bg-destructive hover:bg-destructive/90">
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
    <MaterialSelector
        isOpen={isSelectorOpen}
        onOpenChange={setIsSelectorOpen}
        approvedMaterialRequestItems={approvedMaterialRequestItems}
        allMaterials={allMaterials}
        onItemsSelected={handleItemsSelected}
    />
    </>
  );
}
