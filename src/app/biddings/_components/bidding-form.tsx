"use client";

import * as React from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, useFieldArray } from "react-hook-form";
import * as z from "zod";
import { format } from "date-fns";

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
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  TableFooter,
} from "@/components/ui/table";
import { DialogFooter } from "@/components/ui/dialog";
import { CalendarIcon, Save, Plus, Trash2 } from "lucide-react";
import type { BiddingPackage, MasterDataItem, PurchaseRequest, PurchaseRequestItem } from "@/lib/types";
import { PurchaseRequestItemSelector } from "./purchase-request-item-selector";

const formSchema = z.object({
  id: z.string(),
  name: z.string().min(1, "Tên gói thầu là bắt buộc."),
  purchaseRequestId: z.string(),
  method: z.string(),
  estimatedPrice: z.coerce.number(),
  openingDate: z.date().optional(),
  closingDate: z.date().optional(),
  items: z.array(
    z.object({
      id: z.string(),
      name: z.string(),
      unit: z.string(),
      quantity: z.number(),
      amount: z.number(),
    })
  ).optional(),
  result: z.object({
    winner: z.string(),
    winningPrice: z.coerce.number(),
    technicalScore: z.string(),
    negotiationStatus: z.string(),
  }).optional(),
  status: z.string(),
});

export type BiddingFormValues = z.infer<typeof formSchema>;

type BiddingFormProps = {
  biddingPackage: BiddingPackage | null;
  onSubmit: (values: BiddingFormValues) => void;
  onCancel: () => void;
  viewMode: boolean;
  biddingMethods: MasterDataItem[];
  biddingStatuses: MasterDataItem[];
  approvedPurchaseRequests: PurchaseRequest[];
};


const FormSectionHeader = ({ title, children }: { title: string, children?: React.ReactNode }) => (
  <div className="flex justify-between items-center border-b pb-2 my-4">
    <h3 className="text-sm font-semibold text-primary uppercase tracking-wider">
      {title}
    </h3>
    {children}
  </div>
);

export function BiddingForm({
  biddingPackage,
  onSubmit,
  onCancel,
  viewMode,
  biddingMethods,
  biddingStatuses,
  approvedPurchaseRequests
}: BiddingFormProps) {
  const form = useForm<BiddingFormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: biddingPackage
      ? {
          ...biddingPackage,
          openingDate: biddingPackage.openingDate ? new Date(biddingPackage.openingDate) : undefined,
          closingDate: biddingPackage.closingDate ? new Date(biddingPackage.closingDate) : undefined,
        }
      : {
          id: "",
          name: "",
          purchaseRequestId: "",
          method: "Đấu thầu rộng rãi",
          estimatedPrice: 0,
          items: [],
          status: "Đang mời thầu",
        },
  });

  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: "items"
  });

  const [isSelectorOpen, setIsSelectorOpen] = React.useState(false);

  const handleItemsSelected = (selectedItems: (PurchaseRequestItem & { parentRequestId: string })[]) => {
      const newBiddingItems = selectedItems.map(item => ({
          id: `pr-item-${item.parentRequestId}-${item.id}`,
          name: item.name,
          unit: item.unit,
          quantity: item.quantity,
          amount: item.quantity * item.estimatedPrice,
      }));
      
      const currentItems = form.getValues("items") || [];
      const itemsToAdd = newBiddingItems.filter(newItem => !currentItems.some(ci => ci.id === newItem.id));

      append(itemsToAdd);
  };


  const totalAmount = form.watch("items")?.reduce((sum, item) => sum + (item.amount || 0), 0) || 0;
  const showResults = form.watch("status") === "Hoàn thành";

  return (
    <>
    <div className="max-h-[85vh] overflow-y-auto -mr-6 pr-6">
        <Form {...form}>
          <form
            onSubmit={form.handleSubmit(onSubmit)}
            className="space-y-4 pt-2"
          >
            <div className="grid grid-cols-2 gap-x-6 gap-y-4">
              <div className="col-span-2">
                <FormField
                  control={form.control}
                  name="name"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Tên Gói thầu</FormLabel>
                      <FormControl>
                        <Input {...field} disabled={viewMode} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <FormField
                control={form.control}
                name="id"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Mã Gói</FormLabel>
                    <FormControl>
                      <Input {...field} disabled />
                    </FormControl>
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="purchaseRequestId"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Căn cứ PR</FormLabel>
                    <FormControl>
                      <Input {...field} disabled={viewMode} />
                    </FormControl>
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="method"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Hình thức</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value} disabled={viewMode}>
                      <FormControl><SelectTrigger><SelectValue /></SelectTrigger></FormControl>
                      <SelectContent>
                        {biddingMethods.map(method => (
                          <SelectItem key={method.id} value={method.name}>{method.name}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </FormItem>
                )}
              />

               <FormField
                control={form.control}
                name="status"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Trạng thái</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value} disabled={viewMode}>
                      <FormControl><SelectTrigger><SelectValue /></SelectTrigger></FormControl>
                      <SelectContent>
                        {biddingStatuses.map(status => (
                          <SelectItem key={status.id} value={status.name}>{status.name}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="col-span-2">
                <FormField
                  control={form.control}
                  name="estimatedPrice"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Giá dự toán</FormLabel>
                      <FormControl>
                        <Input type="text" value={field.value.toLocaleString('vi-VN')} disabled={viewMode} className="font-semibold text-right" onChange={(e) => {
                          const numValue = parseInt(e.target.value.replace(/,/g, ''), 10);
                          field.onChange(isNaN(numValue) ? 0 : numValue);
                        }} />
                      </FormControl>
                    </FormItem>
                  )}
                />
              </div>


              <FormField
                  control={form.control}
                  name="openingDate"
                  render={({ field }) => (
                    <FormItem className="flex flex-col">
                      <FormLabel>Ngày Mở thầu</FormLabel>
                      <Popover>
                        <PopoverTrigger asChild>
                          <FormControl>
                            <Button
                              variant={"outline"}
                              className={cn("w-full pl-3 text-left font-normal", !field.value && "text-muted-foreground")}
                              disabled={viewMode}
                            >
                              {field.value ? format(field.value, "dd/MM/yyyy hh:mm a") : <span>Chọn ngày</span>}
                              <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                            </Button>
                          </FormControl>
                        </PopoverTrigger>
                        <PopoverContent className="w-auto p-0" align="start">
                          <Calendar mode="single" selected={field.value} onSelect={field.onChange} initialFocus />
                        </PopoverContent>
                      </Popover>
                    </FormItem>
                  )}
                />

              <FormField
                  control={form.control}
                  name="closingDate"
                  render={({ field }) => (
                    <FormItem className="flex flex-col">
                      <FormLabel>Ngày Đóng thầu</FormLabel>
                      <Popover>
                        <PopoverTrigger asChild>
                          <FormControl>
                            <Button
                              variant={"outline"}
                              className={cn("w-full pl-3 text-left font-normal", !field.value && "text-muted-foreground")}
                              disabled={viewMode}
                            >
                              {field.value ? format(field.value, "dd/MM/yyyy hh:mm a") : <span>Chọn ngày</span>}
                              <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                            </Button>
                          </FormControl>
                        </PopoverTrigger>
                        <PopoverContent className="w-auto p-0" align="start">
                          <Calendar mode="single" selected={field.value} onSelect={field.onChange} initialFocus />
                        </PopoverContent>
                      </Popover>
                    </FormItem>
                  )}
                />
            </div>

            <div className="space-y-2 pt-2">
              <FormSectionHeader title="Phạm vi cung cấp">
                  {!viewMode && (
                      <Button type="button" variant="outline" size="sm" onClick={() => setIsSelectorOpen(true)}>
                          <Plus className="mr-2 h-4 w-4" /> Thêm từ Yêu cầu Mua sắm
                      </Button>
                  )}
              </FormSectionHeader>
              <div className="w-full rounded-md border overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="w-2/5">HẠNG MỤC</TableHead>
                      <TableHead>ĐVT</TableHead>
                      <TableHead className="text-right">KHỐI LƯỢNG</TableHead>
                      <TableHead className="text-right">THÀNH TIỀN</TableHead>
                      {!viewMode && <TableHead className="w-[50px]"></TableHead>}
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {fields.map((item, index) => (
                      <TableRow key={item.id}>
                        <TableCell className="font-medium">{item.name}</TableCell>
                        <TableCell>{item.unit}</TableCell>
                        <TableCell className="text-right">{item.quantity.toLocaleString('vi-VN')}</TableCell>
                        <TableCell className="text-right">{item.amount.toLocaleString('vi-VN')}</TableCell>
                        {!viewMode && (
                            <TableCell>
                                <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive" onClick={() => remove(index)}>
                                    <Trash2 className="h-4 w-4" />
                                </Button>
                            </TableCell>
                        )}
                      </TableRow>
                    ))}
                    {fields.length === 0 && (
                        <TableRow>
                            <TableCell colSpan={viewMode ? 4 : 5} className="h-24 text-center text-muted-foreground">
                                Chưa có hạng mục nào.
                            </TableCell>
                        </TableRow>
                    )}
                  </TableBody>
                  <TableFooter>
                    <TableRow>
                      <TableCell colSpan={viewMode ? 3 : 4} className="text-right font-bold">Tổng cộng</TableCell>
                      <TableCell className="text-right font-bold text-red-600">{totalAmount.toLocaleString('vi-VN')}</TableCell>
                      {!viewMode && <TableCell />}
                    </TableRow>
                  </TableFooter>
                </Table>
              </div>
            </div>

            {showResults && biddingPackage?.result && (
              <div className="space-y-4 pt-2">
                <FormSectionHeader title="Kết quả lựa chọn" />
                <div className="bg-yellow-50/50 p-4 rounded-lg border border-yellow-200 grid grid-cols-2 gap-x-6 gap-y-4">
                   <FormField
                      control={form.control}
                      name="result.winner"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Nhà thầu trúng</FormLabel>
                          <FormControl>
                            <Input {...field} disabled className="font-bold bg-white" />
                          </FormControl>
                        </FormItem>
                      )}
                    />
                     <FormField
                      control={form.control}
                      name="result.winningPrice"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Giá trúng thầu</FormLabel>
                          <FormControl>
                            <Input value={(field.value || 0).toLocaleString('vi-VN')} disabled className="font-bold text-right bg-white" />
                          </FormControl>
                        </FormItem>
                      )}
                    />
                     <FormField
                      control={form.control}
                      name="result.technicalScore"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Điểm kỹ thuật</FormLabel>
                          <FormControl>
                            <Input {...field} disabled className="font-bold bg-white"/>
                          </FormControl>
                        </FormItem>
                      )}
                    />
                     <FormField
                      control={form.control}
                      name="result.negotiationStatus"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Thương thảo HĐ</FormLabel>
                          <FormControl>
                            <Input {...field} disabled className="bg-white" />
                          </FormControl>
                        </FormItem>
                      )}
                    />
                </div>
              </div>
            )}

            <DialogFooter className="pt-4">
              <Button type="button" variant="outline" onClick={onCancel}>
                Đóng
              </Button>
              {!viewMode && (
                <Button type="submit">
                  <Save className="mr-2 h-4 w-4" /> Lưu dữ liệu
                </Button>
              )}
            </DialogFooter>
          </form>
        </Form>
    </div>
    <PurchaseRequestItemSelector
        isOpen={isSelectorOpen}
        onOpenChange={setIsSelectorOpen}
        approvedPurchaseRequests={approvedPurchaseRequests}
        onItemsSelected={handleItemsSelected}
    />
    </>
  );
}
