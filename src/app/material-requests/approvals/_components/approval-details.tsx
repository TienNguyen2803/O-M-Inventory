
"use client";

import type { MaterialRequest } from "@/lib/types";
import { format } from "date-fns";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { cn } from "@/lib/utils";

const DetailRow = ({ label, value, className }: { label: string; value?: string | React.ReactNode; className?: string }) => (
  <div className={cn("grid grid-cols-3 gap-2 py-1", className)}>
    <span className="text-sm text-muted-foreground">{label}</span>
    <span className="col-span-2 text-sm font-medium">{value || '---'}</span>
  </div>
);

const FormSectionHeader = ({ title }: { title: string }) => (
  <h3 className="text-sm font-semibold text-foreground uppercase tracking-wider text-primary border-b pb-2 mb-2">
    {title}
  </h3>
);

export function ApprovalDetails({ request }: { request: MaterialRequest | null }) {
  if (!request) return null;

  return (
    <div className="space-y-4 pt-2 max-h-[70vh] overflow-y-auto -mr-6 pr-6">
      <div className="grid grid-cols-3 gap-x-6 gap-y-1">
        <DetailRow label="Mã Phiếu" value={request.id} />
        <DetailRow label="Ngày yêu cầu" value={format(new Date(request.requestDate), "dd/MM/yyyy")} />
        <DetailRow label="Độ ưu tiên" value={request.priority} />
        <DetailRow label="Đơn vị sử dụng" value={request.requesterDept} className="col-span-2" />
        <DetailRow label="Mã WO/Công trình" value={request.workOrder} />
        <DetailRow label="Lý do / Mục đích" value={request.reason} className="col-span-3" />
      </div>

      <div className="space-y-2 pt-2">
        <FormSectionHeader title="Chi tiết vật tư/hàng hóa đề nghị cấp" />
        <div className="w-full overflow-x-auto rounded-md border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-[30%]">Tên Vật tư/Hàng hóa</TableHead>
                <TableHead>Mã VT/HH</TableHead>
                <TableHead>Part Number</TableHead>
                <TableHead>ĐVT</TableHead>
                <TableHead className="text-right">Tồn Kho</TableHead>
                <TableHead className="text-right">SL YC</TableHead>
                <TableHead>Ghi Chú</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {request.items.map((item) => (
                <TableRow key={item.id}>
                  <TableCell className="font-medium">{item.materialName}</TableCell>
                  <TableCell className="text-muted-foreground">{item.materialCode}</TableCell>
                  <TableCell className="text-muted-foreground">{item.partNumber}</TableCell>
                  <TableCell>{item.unit}</TableCell>
                  <TableCell className="text-right">{item.stock}</TableCell>
                  <TableCell className="text-right font-bold">{item.requestedQuantity}</TableCell>
                  <TableCell className="text-muted-foreground">{item.notes}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </div>
    </div>
  );
}
