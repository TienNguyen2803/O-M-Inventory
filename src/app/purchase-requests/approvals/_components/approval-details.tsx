"use client";

import type { PurchaseRequest } from "@/lib/types";
import { format } from "date-fns";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow, TableFooter } from "@/components/ui/table";
import { cn } from "@/lib/utils";

const DetailRow = ({ label, value, className }: { label: string; value?: string | React.ReactNode; className?: string }) => (
  <div className={cn("grid grid-cols-3 gap-2 py-1.5", className)}>
    <span className="text-sm text-muted-foreground">{label}</span>
    <span className="col-span-2 text-sm font-medium">{value || '---'}</span>
  </div>
);

const FormSectionHeader = ({ title }: { title: string }) => (
  <h3 className="text-sm font-semibold text-foreground uppercase tracking-wider text-primary border-b pb-2 mb-2">
    {title}
  </h3>
);

export function ApprovalDetails({ request }: { request: PurchaseRequest | null }) {
  if (!request) return null;
  const totalAmount = request.items.reduce((sum, item) => sum + (item.quantity || 0) * (item.estimatedPrice || 0), 0);

  return (
    <div className="space-y-4 pt-2 max-h-[70vh] overflow-y-auto -mr-6 pr-6">
      <div className="grid grid-cols-3 gap-x-6 gap-y-1">
        <DetailRow label="Mã PR" value={request.id} />
        <DetailRow label="Ngày tạo" value={format(new Date(request.requestDate), "dd/MM/yyyy")} />
        <DetailRow label="Người YC" value={`${request.requesterName} (${request.requesterDept})`} />
        <DetailRow label="Nguồn vốn" value={request.fundingSource} />
        <DetailRow label="Nguồn gốc" value={request.source} />
        <DetailRow label="Diễn giải" value={request.description} className="col-span-3" />
      </div>

      <div className="space-y-2 pt-2">
        <FormSectionHeader title="Chi tiết hàng hóa/vật tư" />
        <div className="w-full overflow-x-auto rounded-md border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-[25%]">TÊN HÀNG HÓA / QUY CÁCH</TableHead>
                <TableHead>YCVT GỐC</TableHead>
                <TableHead>MÃ VT</TableHead>
                <TableHead>PART NUMBER</TableHead>
                <TableHead>ĐVT</TableHead>
                <TableHead className="text-right">SL</TableHead>
                <TableHead className="text-right">ĐƠN GIÁ (EST)</TableHead>
                <TableHead className="text-right">THÀNH TIỀN</TableHead>
                <TableHead>NCC ĐỀ XUẤT</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {request.items.map((item) => (
                <TableRow key={item.id}>
                  <TableCell className="font-medium">{item.name}</TableCell>
                  <TableCell className="text-muted-foreground">{item.materialRequestId || '---'}</TableCell>
                  <TableCell className="text-muted-foreground">
                    {item.materialCode}
                    {item.materialCode === 'TẠO MỚI' && item.originalMaterialCode && (
                      <div className="text-xs italic text-gray-500">({item.originalMaterialCode})</div>
                    )}
                  </TableCell>
                  <TableCell className="text-muted-foreground">{item.partNumber}</TableCell>
                  <TableCell>{item.unit}</TableCell>
                  <TableCell className="text-right font-bold">{item.quantity}</TableCell>
                  <TableCell className="text-right">{item.estimatedPrice.toLocaleString('vi-VN')}</TableCell>
                  <TableCell className="text-right font-medium">{ (item.quantity * item.estimatedPrice).toLocaleString('vi-VN') }</TableCell>
                  <TableCell>{item.suggestedSupplier}</TableCell>
                </TableRow>
              ))}
            </TableBody>
             <TableFooter>
                <TableRow>
                  <TableCell colSpan={7} className="text-right font-bold p-2">Tổng cộng (VNĐ):</TableCell>
                  <TableCell className="text-right font-bold text-red-600 p-2">{totalAmount.toLocaleString('vi-VN')}</TableCell>
                  <TableCell className="p-2"></TableCell>
                </TableRow>
              </TableFooter>
          </Table>
        </div>
      </div>
    </div>
  );
}
