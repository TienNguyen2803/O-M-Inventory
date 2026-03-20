
"use client";

import * as React from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, useFieldArray } from "react-hook-form";
import * as z from "zod";
import { CalendarIcon, Save, Upload, Trash2, Printer, ScanLine, X, Send, Undo2, AlertTriangle } from "lucide-react";
import { format } from "date-fns";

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
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from "@/components/ui/dialog";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Checkbox } from "@/components/ui/checkbox";
import { cn } from "@/lib/utils";
import type { InboundReceipt, MasterDataItem, InboundReceiptItem } from "@/lib/types";
import { useToast } from "@/hooks/use-toast";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";


const formSchema = z.object({
  id: z.string(),
  inboundType: z.string({ required_error: "Vui lòng chọn loại nhập." }),
  reference: z.string().optional(),
  inboundDate: z.date({ required_error: "Vui lòng chọn ngày nhập." }),
  partner: z.string().min(1, "Đối tác là bắt buộc."),
  items: z.array(
    z.object({
      id: z.string(),
      materialCode: z.string(),
      materialName: z.string(),
      unit: z.string(),
      managementType: z.enum(["Batch", "Serial"]),
      orderedQuantity: z.number(),
      receivedQuantity: z.number(),
      receivingQuantity: z.coerce.number().min(0, "Số lượng không hợp lệ"),
      serialBatch: z.string(),
      kcs: z.boolean(),
    })
  ).optional(),
  documents: z.array(
    z.object({
      id: z.string(),
      type: z.string(),
      fileName: z.string(),
      dataUrl: z.string().optional(),
    })
  ).optional(),
});

export type InboundFormValues = z.infer<typeof formSchema>;

type InboundFormProps = {
  receipt: InboundReceipt | null;
  onSubmit: (values: InboundFormValues, action?: 'save_draft' | 'submit_approval') => void;
  onRecall: (receiptId: string) => void;
  onCancel: () => void;
  viewMode: boolean;
  inboundTypes: MasterDataItem[];
};

const FormSectionHeader = ({ title, children }: { title: string, children?: React.ReactNode }) => (
  <div className="flex justify-between items-center mt-6 mb-2">
    <h3 className="text-sm font-semibold text-foreground uppercase tracking-wider text-primary">
      {title}
    </h3>
    {children}
  </div>
);


export function InboundForm({
  receipt,
  onSubmit,
  onRecall,
  onCancel,
  viewMode,
  inboundTypes,
}: InboundFormProps) {
  const { toast } = useToast();
  const form = useForm<InboundFormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: receipt
      ? {
          ...receipt,
          inboundDate: new Date(receipt.inboundDate),
          items: receipt.items?.map(item => ({...item, serialBatch: item.serialBatch || ''})) || [],
          documents: receipt.documents || [],
        }
      : {
          id: "",
          inboundType: "Theo PO",
          reference: "",
          inboundDate: new Date(),
          partner: "",
          status: "Mới",
          items: [],
          documents: [],
        },
  });

  const { fields: itemFields } = useFieldArray({
    control: form.control,
    name: "items",
  });
  
  const { fields: docFields, append: appendDoc, remove: removeDoc } = useFieldArray({
    control: form.control,
    name: "documents",
  });

  const [multiValueDialogOpen, setMultiValueDialogOpen] = React.useState(false);
  const [editingItemIndex, setEditingItemIndex] = React.useState<number | null>(null);
  const [isUploadDialogOpen, setIsUploadDialogOpen] = React.useState(false);

  const isEffectivelyReadOnly = viewMode || !['Mới', 'Từ chối'].includes(receipt?.status || 'Mới');

  const handleOpenMultiValueDialog = (index: number) => {
    setEditingItemIndex(index);
    setMultiValueDialogOpen(true);
  };
  
  const handleValuesConfirm = (index: number, values: string[]) => {
    form.setValue(`items.${index}.serialBatch`, values.join('\n'));
    setMultiValueDialogOpen(false);
  };

  const handleUploadConfirm = (newDoc: { id: string; type: string; fileName: string; dataUrl: string; }) => {
    appendDoc(newDoc);
    toast({
        title: "Tải lên thành công",
        description: `Đã thêm chứng từ "${newDoc.fileName}".`
    });
  };

  const editingItem = editingItemIndex !== null ? form.getValues().items?.[editingItemIndex] : null;

  return (
    <>
      <Form {...form}>
        <form onSubmit={(e) => e.preventDefault()} className="space-y-4 pt-2">
          <div className="max-h-[85vh] overflow-y-auto -mr-6 pr-6">
            {receipt?.status === 'Từ chối' && receipt.rejectionReason && (
              <Alert variant="destructive" className="mb-4">
                <AlertTriangle className="h-4 w-4" />
                <AlertTitle>Phiếu nhập đã bị từ chối</AlertTitle>
                <AlertDescription>
                  Lý do: {receipt.rejectionReason}
                </AlertDescription>
              </Alert>
            )}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-x-6 gap-y-4">
              <FormField
                control={form.control}
                name="id"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Số Phiếu Nhập</FormLabel>
                    <FormControl>
                      <Input {...field} disabled className="bg-muted/60" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="inboundType"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Loại Nhập kho</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value} disabled={isEffectivelyReadOnly}>
                      <FormControl><SelectTrigger><SelectValue /></SelectTrigger></FormControl>
                      <SelectContent>
                        {inboundTypes.map(type => <SelectItem key={type.id} value={type.name}>{type.name}</SelectItem>)}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="inboundDate"
                render={({ field }) => (
                  <FormItem className="flex flex-col">
                    <FormLabel>Ngày nhập</FormLabel>
                    <Popover>
                      <PopoverTrigger asChild>
                        <FormControl>
                          <Button
                            variant={"outline"}
                            className={cn("w-full pl-3 text-left font-normal", !field.value && "text-muted-foreground")}
                            disabled={isEffectivelyReadOnly}
                          >
                            {field.value ? format(field.value, "dd/MM/yyyy") : <span>Chọn ngày</span>}
                            <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                          </Button>
                        </FormControl>
                      </PopoverTrigger>
                      <PopoverContent className="w-auto p-0" align="start">
                        <Calendar mode="single" selected={field.value} onSelect={field.onChange} initialFocus />
                      </PopoverContent>
                    </Popover>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <div className="md:col-span-2">
               <FormField
                control={form.control}
                name="partner"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Nguồn (NCC/Đơn vị)</FormLabel>
                    <FormControl>
                      <Input {...field} disabled={isEffectivelyReadOnly} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              </div>
              <FormField
                control={form.control}
                name="reference"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Tham chiếu (PO/WO...)</FormLabel>
                    <FormControl>
                      <Input {...field} disabled={isEffectivelyReadOnly} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <div className="space-y-2">
              <FormSectionHeader title="Chi tiết hàng nhập (kế thừa từ PO)" />
              <div className="w-full rounded-md border overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Mã VT</TableHead>
                      <TableHead>Tên Vật tư</TableHead>
                      <TableHead className="text-right">SL Đặt</TableHead>
                      <TableHead className="text-right">Đã Nhập</TableHead>
                      <TableHead className="text-right">Nhập Lần Này</TableHead>
                      <TableHead>ĐVT</TableHead>
                      <TableHead>Serial/Batch</TableHead>
                      <TableHead>KCS</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {itemFields.map((item, index) => (
                      <TableRow key={item.id}>
                        <TableCell className="font-medium text-xs">{item.materialCode}</TableCell>
                        <TableCell>{item.materialName}</TableCell>
                        <TableCell className="text-right">{item.orderedQuantity}</TableCell>
                        <TableCell className="text-right">{item.receivedQuantity}</TableCell>
                        <TableCell className="p-1"><Input type="number" {...form.register(`items.${index}.receivingQuantity`)} disabled={isEffectivelyReadOnly} className="w-20 text-right"/></TableCell>
                        <TableCell>{item.unit}</TableCell>
                        <TableCell className="p-1">
                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              className="font-mono text-xs h-8"
                              onClick={() => handleOpenMultiValueDialog(index)}
                              disabled={isEffectivelyReadOnly || form.watch(`items.${index}.receivingQuantity`) <= 0}
                            >
                              <ScanLine className="mr-2 h-4 w-4" />
                              {item.managementType === 'Serial' 
                                ? `[${form.watch(`items.${index}.serialBatch`).split('\n').filter(Boolean).length} / ${form.watch(`items.${index}.receivingQuantity`)}] Serials`
                                : `[${form.watch(`items.${index}.serialBatch`).split('\n').filter(Boolean).length}] Batches`
                              }
                            </Button>
                        </TableCell>
                        <TableCell className="text-center">
                            <FormField
                                control={form.control}
                                name={`items.${index}.kcs`}
                                render={({ field }) => (
                                    <FormItem className="flex items-center justify-center">
                                    <FormControl>
                                        <Checkbox
                                        checked={field.value}
                                        onCheckedChange={field.onChange}
                                        disabled={isEffectivelyReadOnly}
                                        />
                                    </FormControl>
                                    </FormItem>
                                )}
                            />
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </div>
            
            <div className="space-y-2">
                <FormSectionHeader title="Hồ sơ chứng từ kèm theo">
                    {!isEffectivelyReadOnly && <Button type="button" variant="outline" size="sm" onClick={() => setIsUploadDialogOpen(true)}><Upload className="mr-2 h-4 w-4" /> Tải lên</Button>}
                </FormSectionHeader>
                <div className="w-full rounded-md border overflow-x-auto">
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead className="w-1/3">Loại Hồ sơ</TableHead>
                                <TableHead>Tên File</TableHead>
                                <TableHead className="w-[100px]">Thao tác</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {docFields.map((doc, index) => (
                                 <TableRow key={doc.id}>
                                    <TableCell>{doc.type}</TableCell>
                                    <TableCell>
                                        {doc.dataUrl ? (
                                            <Button variant="link" className="p-0 h-auto text-primary" asChild>
                                                <a href={doc.dataUrl} download={doc.fileName}>{doc.fileName}</a>
                                            </Button>
                                        ) : (
                                            <span className="text-muted-foreground" title="Không thể tải xuống tệp mẫu">{doc.fileName}</span>
                                        )}
                                    </TableCell>
                                    <TableCell>
                                        {!isEffectivelyReadOnly && <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive" onClick={() => removeDoc(index)}><Trash2 className="h-4 w-4" /></Button>}
                                    </TableCell>
                                 </TableRow>
                            ))}
                             {docFields.length === 0 && (
                                <TableRow><TableCell colSpan={3} className="text-center text-muted-foreground h-24">Chưa có chứng từ.</TableCell></TableRow>
                             )}
                        </TableBody>
                    </Table>
                </div>
            </div>

            <DialogFooter className="!justify-between pt-8">
                <div>
                     {receipt?.status !== 'Mới' && <Button type="button" variant="outline"><Printer className="mr-2 h-4 w-4"/> In Phiếu Nhập</Button>}
                </div>
                <div className="flex gap-2">
                     <Button type="button" variant="outline" onClick={onCancel}>
                        Đóng
                    </Button>
                    {!viewMode && (receipt?.status === 'Mới' || receipt?.status === 'Từ chối') && (
                      <>
                        <Button type="button" variant="outline" onClick={form.handleSubmit((values) => onSubmit(values, 'save_draft'))}>
                            <Save className="mr-2 h-4 w-4"/> Lưu
                        </Button>
                        <Button type="button" onClick={form.handleSubmit((values) => onSubmit(values, 'submit_approval'))}>
                            <Send className="mr-2 h-4 w-4"/> Gửi phê duyệt
                        </Button>
                      </>
                    )}
                    {!viewMode && receipt?.status === 'Chờ duyệt' && (
                       <Button type="button" variant="outline" onClick={() => onRecall(receipt.id)}>
                            <Undo2 className="mr-2 h-4 w-4"/> Triệu hồi
                        </Button>
                    )}
                </div>
            </DialogFooter>
          </div>
        </form>
      </Form>
      
      {editingItemIndex !== null && editingItem && (
        <MultiValueEntryDialog
            isOpen={multiValueDialogOpen}
            onOpenChange={setMultiValueDialogOpen}
            item={editingItem}
            initialValues={editingItem.serialBatch}
            onConfirm={(values) => handleValuesConfirm(editingItemIndex, values)}
            entryType={editingItem.managementType}
        />
      )}

      <UploadDocumentDialog 
        isOpen={isUploadDialogOpen}
        onOpenChange={setIsUploadDialogOpen}
        onConfirm={handleUploadConfirm}
      />
    </>
  );
}

function UploadDocumentDialog({
  isOpen,
  onOpenChange,
  onConfirm
}: {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  onConfirm: (doc: { id: string; type: string; fileName: string; dataUrl: string; }) => void;
}) {
    const [docType, setDocType] = React.useState('');
    const [file, setFile] = React.useState<File | null>(null);
    const fileInputRef = React.useRef<HTMLInputElement>(null);

    const handleConfirm = () => {
        if (file && docType) {
            const reader = new FileReader();
            reader.onload = (e) => {
                const dataUrl = e.target?.result as string;
                if (dataUrl) {
                    onConfirm({
                        id: `doc-${Date.now()}`,
                        type: docType,
                        fileName: file.name,
                        dataUrl: dataUrl,
                    });
                    onOpenChange(false);
                }
            };
            reader.readAsDataURL(file);
        }
    };

    React.useEffect(() => {
        if (!isOpen) {
            setDocType('');
            setFile(null);
            if (fileInputRef.current) {
                fileInputRef.current.value = '';
            }
        }
    }, [isOpen]);

    return (
        <Dialog open={isOpen} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-md">
                <DialogHeader>
                    <DialogTitle>Tải lên chứng từ</DialogTitle>
                    <DialogDescription>Chọn loại chứng từ và tệp cần tải lên. Chỉ các tệp tài liệu được chấp nhận.</DialogDescription>
                </DialogHeader>
                <div className="grid gap-4 py-4">
                    <div className="grid grid-cols-4 items-center gap-4">
                        <Label htmlFor="doc-type" className="text-right">
                            Loại
                        </Label>
                        <Input id="doc-type" value={docType} onChange={(e) => setDocType(e.target.value)} className="col-span-3" placeholder="Vd: Invoice, Packing List..." />
                    </div>
                    <div className="grid grid-cols-4 items-center gap-4">
                        <Label htmlFor="file-upload" className="text-right">
                            Tệp
                        </Label>
                        <Input
                            id="file-upload"
                            type="file"
                            ref={fileInputRef}
                            onChange={(e) => setFile(e.target.files ? e.target.files[0] : null)}
                            className="col-span-3"
                            accept=".pdf,.doc,.docx,.xls,.xlsx,.jpg,.jpeg,.png,.msg"
                        />
                    </div>
                </div>
                <DialogFooter>
                    <Button variant="outline" onClick={() => onOpenChange(false)}>Hủy</Button>
                    <Button onClick={handleConfirm} disabled={!file || !docType}>Xác nhận</Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}

// Helper component for multi-value entry dialog
function MultiValueEntryDialog({
  isOpen,
  onOpenChange,
  item,
  initialValues,
  onConfirm,
  entryType,
}: {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  item: InboundReceiptItem;
  initialValues: string;
  onConfirm: (values: string[]) => void;
  entryType: 'Serial' | 'Batch';
}) {
  const { toast } = useToast();
  const [values, setValues] = React.useState<string[]>([]);
  const [pasteInput, setPasteInput] = React.useState("");
  
  const isSerial = entryType === 'Serial';

  React.useEffect(() => {
    if (isOpen) {
      setValues(initialValues.split('\n').filter(Boolean));
    }
  }, [isOpen, initialValues]);

  const handleAddFromPaste = () => {
    const newValues = pasteInput
      .split(/[\s,;\n]+/)
      .map(s => s.trim().toUpperCase())
      .filter(Boolean);

    const combined = [...values, ...newValues];
    const uniqueValues = [...new Set(combined)];

    if (isSerial && uniqueValues.length > item.receivingQuantity) {
      toast({
        variant: "destructive",
        title: "Vượt quá số lượng",
        description: `Bạn đã nhập ${uniqueValues.length} serial, nhưng chỉ cần ${item.receivingQuantity}.`,
      });
      setValues(uniqueValues.slice(0, item.receivingQuantity));
    } else {
      setValues(uniqueValues);
    }
    setPasteInput("");
  };

  const handleRemoveValue = (valueToRemove: string) => {
    setValues(currentValues => currentValues.filter(s => s !== valueToRemove));
  };
  
  const handleConfirm = () => {
      if (isSerial && values.length !== item.receivingQuantity) {
          toast({
              variant: "destructive",
              title: "Số lượng không khớp",
              description: `Cần nhập đủ ${item.receivingQuantity} serial, bạn mới nhập ${values.length}.`
          });
          return;
      }
      onConfirm(values);
  }

  const title = isSerial ? `Nhập Serial Numbers cho: ${item.materialName}` : `Nhập Mã Lô (Batches) cho: ${item.materialName}`;
  const description = isSerial 
    ? `Dán danh sách serial vào ô bên dưới hoặc nhập thủ công. Số lượng cần nhập: ${item.receivingQuantity}.`
    : `Dán danh sách mã lô vào ô bên dưới. Hệ thống sẽ tự động tách các mã cách nhau bởi dấu phẩy, khoảng trắng hoặc xuống dòng.`;
  const placeholder = "Dán danh sách tại đây. Hệ thống sẽ tự động tách các mã cách nhau bởi dấu phẩy, khoảng trắng hoặc xuống dòng.";
  const countLabel = isSerial ? `Đã nhập: ${values.length} / ${item.receivingQuantity}` : `Đã nhập: ${values.length} lô`;
  const emptyLabel = isSerial ? "Chưa có serial nào được nhập." : "Chưa có mã lô nào được nhập.";

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 py-4">
          <div className="space-y-2">
            <Textarea
              placeholder={placeholder}
              value={pasteInput}
              onChange={(e) => setPasteInput(e.target.value)}
              rows={5}
            />
            <Button onClick={handleAddFromPaste}>Thêm từ danh sách</Button>
          </div>
          <div className="space-y-2">
            <div className="flex justify-between items-center">
                 <h4 className="font-medium">{countLabel}</h4>
                 {values.length > 0 && <Button variant="link" size="sm" className="h-auto p-0 text-destructive" onClick={() => setValues([])}>Xóa tất cả</Button>}
            </div>
            <div className="max-h-48 overflow-y-auto rounded-md border p-2 bg-muted/50 flex flex-wrap gap-2">
              {values.length > 0 ? values.map((value) => (
                <Badge key={value} variant="secondary" className="text-sm">
                  {value}
                  <button onClick={() => handleRemoveValue(value)} className="ml-2 rounded-full hover:bg-destructive/20 p-0.5">
                    <X className="h-3 w-3" />
                  </button>
                </Badge>
              )) : (
                <p className="text-sm text-muted-foreground w-full text-center p-4">{emptyLabel}</p>
              )}
            </div>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>Hủy</Button>
          <Button onClick={handleConfirm}>Xác nhận</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
