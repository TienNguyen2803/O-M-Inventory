"use client";

import type { InboundReceipt } from "@/lib/types";
import { format } from "date-fns";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";

const DetailRow = ({ label, value }: { label: string; value?: string | React.ReactNode }) => (
  <div className="grid grid-cols-3 gap-2 py-1.5">
    <span className="text-sm text-muted-foreground">{label}</span>
    <span className="col-span-2 text-sm font-medium">{value || '---'}</span>
  </div>
);

const FormSectionHeader = ({ title }: { title: string }) => (
  <h3 className="text-sm font-semibold text-foreground uppercase tracking-wider text-primary border-b pb-2 mb-2">
    {title}
  </h3>
);

export function InboundApprovalDetails({ receipt }: { receipt: InboundReceipt | null }) {
  if (!receipt) return null;

  return (
    <div className="space-y-4 pt-2 max-h-[70vh] overflow-y-auto -mr-6 pr-6">
      <div className="grid grid-cols-3 gap-x-6 gap-y-1">
        <DetailRow label="Số Phiếu Nhập" value={receipt.id} />
        <DetailRow label="Loại Nhập kho" value={receipt.inboundType} />
        <DetailRow label="Ngày nhập" value={format(new Date(receipt.inboundDate), "dd/MM/yyyy")} />
        <DetailRow label="Đối tác" value={receipt.partner} />
        <DetailRow label="Tham chiếu" value={receipt.reference} />
      </div>

      <div className="space-y-2 pt-2">
        <FormSectionHeader title="Chi tiết hàng nhập" />
        <div className="w-full rounded-md border overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Mã VT</TableHead>
                <TableHead>Tên Vật tư</TableHead>
                <TableHead className="text-right">SL Nhập</TableHead>
                <TableHead>ĐVT</TableHead>
                <TableHead>Serial/Batch</TableHead>
                <TableHead>KCS</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {receipt.items?.map((item) => (
                <TableRow key={item.id}>
                  <TableCell className="font-medium text-xs">{item.materialCode}</TableCell>
                  <TableCell>{item.materialName}</TableCell>
                  <TableCell className="text-right">{item.receivingQuantity}</TableCell>
                  <TableCell>{item.unit}</TableCell>
                  <TableCell className="text-muted-foreground">{item.serialBatch}</TableCell>
                  <TableCell>{item.kcs ? "Có" : "Không"}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </div>
      
      <div className="space-y-2 pt-2">
        <FormSectionHeader title="Hồ sơ chứng từ kèm theo" />
        <div className="w-full rounded-md border overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Loại Hồ sơ</TableHead>
                <TableHead>Tên File</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {receipt.documents?.map((doc) => (
                <TableRow key={doc.id}>
                  <TableCell>{doc.type}</TableCell>
                  <TableCell>
                    {doc.dataUrl ? (
                      <Button variant="link" className="p-0 h-auto text-primary" asChild>
                        <a href={doc.dataUrl} download={doc.fileName}>{doc.fileName}</a>
                      </Button>
                    ) : (
                      <span>{doc.fileName}</span>
                    )}
                  </TableCell>
                </TableRow>
              ))}
              {(!receipt.documents || receipt.documents.length === 0) && (
                <TableRow>
                  <TableCell colSpan={2} className="text-center text-muted-foreground h-24">Chưa có chứng từ.</TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
      </div>
    </div>
  );
}
