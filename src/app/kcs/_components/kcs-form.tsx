"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, useFieldArray, useWatch } from "react-hook-form";
import * as z from "zod";
import { format } from "date-fns";
import { ShieldCheck, Paperclip } from "lucide-react";

import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { DialogFooter } from "@/components/ui/dialog";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import type { InboundReceipt, InboundReceiptDocument } from "@/lib/types";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";

const formSchema = z.object({
  items: z.array(
    z.object({
      id: z.string(),
      receivingQuantity: z.number(),
      kcsFailedQty: z.coerce.number().min(0, "SL không được âm").default(0),
      kcsFailedNotes: z.string().optional(),
    })
  ),
  documents: z.array(
    z.object({
      id: z.string(),
      fileName: z.string(),
      type: z.string(),
      dataUrl: z.string().optional(),
      kcsResult: z.enum(["passed", "failed"]),
      kcsNotes: z.string().optional(),
    })
  ),
}).refine(data => {
    return data.documents.every(doc => {
        return doc.kcsResult === 'failed' ? doc.kcsNotes && doc.kcsNotes.trim() !== '' : true;
    });
}, {
    message: "Vui lòng nhập lý do cho chứng từ không đạt.",
    path: ['documents'],
});

export type KcsFormValues = z.infer<typeof formSchema>;

type KcsFormProps = {
  receipt: InboundReceipt | null;
  onSubmit: (values: KcsFormValues) => void;
  onCancel: () => void;
};

export function KcsForm({ receipt, onSubmit, onCancel }: KcsFormProps) {
  const { toast } = useToast();
  const form = useForm<KcsFormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      items: receipt?.items?.map(item => ({
        id: item.id,
        receivingQuantity: item.receivingQuantity,
        kcsFailedQty: item.kcsFailedQty ?? 0,
        kcsFailedNotes: item.kcsFailedNotes || "",
      })) || [],
      documents: receipt?.documents?.map(doc => ({
        id: doc.id,
        fileName: doc.fileName,
        type: doc.type,
        dataUrl: doc.dataUrl,
        kcsResult: doc.kcsResult || "passed",
        kcsNotes: doc.kcsNotes || "",
      })) || [],
    },
  });

  const { fields: itemFields } = useFieldArray({ control: form.control, name: "items" });
  const { fields: docFields } = useFieldArray({ control: form.control, name: "documents" });
  
  const watchedItems = useWatch({ control: form.control, name: "items" });
  const watchedDocs = useWatch({ control: form.control, name: "documents" });

  const handleSubmit = (values: KcsFormValues) => {
    for (const [index, item] of values.items.entries()) {
        const itemInReceipt = receipt?.items?.[index];
        if (item.kcsFailedQty > itemInReceipt!.receivingQuantity) {
             toast({
                variant: "destructive",
                title: "Số lượng không hợp lệ",
                description: `Số lượng không đạt của "${itemInReceipt?.materialName}" không thể lớn hơn số lượng nhập (${itemInReceipt?.receivingQuantity}).`
            });
            return;
        }

        if ((item.kcsFailedQty ?? 0) > 0 && !item.kcsFailedNotes?.trim()) {
             toast({
                variant: "destructive",
                title: "Thiếu ghi chú",
                description: `Vui lòng nhập ghi chú cho số lượng không đạt của vật tư "${itemInReceipt?.materialName}".`
            });
            return;
        }
    }
    onSubmit(values);
  }

  return (
    <div className="max-h-[75vh] overflow-y-auto -mr-6 pr-6">
        <Form {...form}>
          <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-4 pt-2">
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
              <Card className="col-span-1">
                  <CardHeader className="p-4">
                      <CardTitle className="text-base">Thông tin phiếu nhập</CardTitle>
                  </CardHeader>
                  <CardContent className="p-4 pt-0 space-y-1">
                      <div className="flex justify-between"><span className="text-muted-foreground">Số phiếu:</span> <span className="font-semibold">{receipt?.id}</span></div>
                      <div className="flex justify-between"><span className="text-muted-foreground">Ngày nhập:</span> <span className="font-semibold">{receipt ? format(new Date(receipt.inboundDate), "dd/MM/yyyy") : ''}</span></div>
                      <div className="flex justify-between"><span className="text-muted-foreground">Nhà cung cấp:</span> <span className="font-semibold">{receipt?.partner}</span></div>
                      <div className="flex justify-between"><span className="text-muted-foreground">Tham chiếu PO:</span> <span className="font-semibold">{receipt?.reference}</span></div>
                  </CardContent>
              </Card>
               <Card className="col-span-2">
                  <CardHeader className="p-4">
                      <CardTitle className="text-base">Hồ sơ & Chứng từ đính kèm</CardTitle>
                  </CardHeader>
                  <CardContent className="p-4 pt-0 space-y-2">
                    {docFields.length > 0 ? (
                      docFields.map((field, index) => {
                        const doc = receipt?.documents?.[index];
                        if (!doc) return null;

                        return (
                          <div key={field.id} className="rounded-md border p-3 bg-muted/40">
                            <div className="flex items-start justify-between gap-4">
                              <div className="flex items-center gap-2">
                                <Paperclip className="h-4 w-4 text-muted-foreground mt-1" />
                                <div>
                                  {doc.dataUrl ? (
                                    <a
                                      href={doc.dataUrl}
                                      download={doc.fileName}
                                      className="font-medium text-primary cursor-pointer hover:underline"
                                    >
                                      {doc.fileName}
                                    </a>
                                  ) : (
                                    <p className="font-medium">{doc.fileName}</p>
                                  )}
                                  <p className="text-xs text-muted-foreground">{doc.type}</p>
                                </div>
                              </div>
                              <FormField
                                control={form.control}
                                name={`documents.${index}.kcsResult`}
                                render={({ field }) => (
                                  <FormItem>
                                    <FormControl>
                                      <RadioGroup
                                        onValueChange={field.onChange}
                                        defaultValue={field.value}
                                        className="flex gap-4"
                                      >
                                        <FormItem className="flex items-center space-x-2 space-y-0">
                                          <FormControl><RadioGroupItem value="passed" id={`doc-passed-${index}`} /></FormControl>
                                          <FormLabel htmlFor={`doc-passed-${index}`} className="font-normal text-green-700">Đạt</FormLabel>
                                        </FormItem>
                                        <FormItem className="flex items-center space-x-2 space-y-0">
                                          <FormControl><RadioGroupItem value="failed" id={`doc-failed-${index}`} /></FormControl>
                                          <FormLabel htmlFor={`doc-failed-${index}`} className="font-normal text-red-700">Không đạt</FormLabel>
                                        </FormItem>
                                      </RadioGroup>
                                    </FormControl>
                                  </FormItem>
                                )}
                              />
                            </div>
                            {watchedDocs?.[index]?.kcsResult === 'failed' && (
                              <div className="mt-2 pl-6">
                                <FormField
                                  control={form.control}
                                  name={`documents.${index}.kcsNotes`}
                                  render={({ field }) => (
                                    <FormItem>
                                      <FormLabel className="text-xs text-destructive">Lý do không đạt</FormLabel>
                                      <FormControl>
                                        <Input {...field} placeholder="Nhập lý do..." className="h-8" />
                                      </FormControl>
                                      <FormMessage />
                                    </FormItem>
                                  )}
                                />
                              </div>
                            )}
                          </div>
                        );
                      })
                    ) : (
                      <p className="text-muted-foreground text-center p-4">Không có chứng từ nào.</p>
                    )}
                    {form.formState.errors.documents && (
                        <p className="text-sm font-medium text-destructive mt-2">{form.formState.errors.documents.message}</p>
                    )}
                  </CardContent>
              </Card>
            </div>

            <h3 className="text-sm font-semibold text-foreground uppercase tracking-wider text-primary border-b pb-2 my-4">
              Kết quả kiểm tra
            </h3>

            <div className="w-full rounded-md border overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="min-w-[250px]">Tên Vật tư / Mã</TableHead>
                    <TableHead className="text-right">SL Nhập</TableHead>
                    <TableHead className="w-[150px] text-right">SL Không Đạt</TableHead>
                    <TableHead>Ghi chú (lỗi)</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {receipt?.items?.map((item, index) => {
                    const watchedItem = watchedItems?.[index];
                    
                    return (
                        <TableRow key={item.id}>
                            <TableCell>
                                <div className="font-semibold">{item.materialName}</div>
                                <div className="text-xs text-muted-foreground">{item.materialCode}</div>
                                <div className="text-xs text-muted-foreground">{item.serialBatch}</div>
                            </TableCell>
                            <TableCell className="text-right font-medium">{item.receivingQuantity} {item.unit}</TableCell>
                            <TableCell className="p-1 align-top">
                                <FormField
                                    control={form.control}
                                    name={`items.${index}.kcsFailedQty`}
                                    render={({ field }) => (
                                        <Input
                                            type="number"
                                            {...field}
                                            className="w-24 text-right ml-auto"
                                            min={0}
                                        />
                                    )}
                                />
                            </TableCell>
                            <TableCell className="p-1 align-top">
                                <FormField
                                    control={form.control}
                                    name={`items.${index}.kcsFailedNotes`}
                                    render={({ field }) => (
                                        <Input 
                                            {...field} 
                                            placeholder="Lý do không đạt..." 
                                            disabled={!watchedItem || (watchedItem.kcsFailedQty ?? 0) === 0}
                                        />
                                    )}
                                />
                            </TableCell>
                        </TableRow>
                    )
                  })}
                </TableBody>
              </Table>
            </div>

             <DialogFooter className="pt-6">
              <Button type="button" variant="outline" onClick={onCancel}>
                Hủy
              </Button>
              <Button type="submit">
                <ShieldCheck className="mr-2 h-4 w-4" /> 
                Xác nhận Kết quả KCS
              </Button>
            </DialogFooter>
          </form>
        </Form>
    </div>
  );
}
