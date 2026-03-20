"use client";

import * as React from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Checkbox } from "@/components/ui/checkbox";
import { ScrollArea } from "@/components/ui/scroll-area";
import type { PurchaseRequest, PurchaseRequestItem } from "@/lib/types";

type ApprovedItem = PurchaseRequestItem & { parentRequestId: string };

interface PurchaseRequestItemSelectorProps {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  approvedPurchaseRequests: PurchaseRequest[];
  onItemsSelected: (items: ApprovedItem[]) => void;
}

export function PurchaseRequestItemSelector({
  isOpen,
  onOpenChange,
  approvedPurchaseRequests,
  onItemsSelected,
}: PurchaseRequestItemSelectorProps) {
  const [selectedItems, setSelectedItems] = React.useState<Record<string, boolean>>({});
  const [searchTerm, setSearchTerm] = React.useState("");
  const inputRef = React.useRef<HTMLInputElement>(null);

  React.useEffect(() => {
    if (isOpen) {
      const timer = setTimeout(() => {
        inputRef.current?.focus();
      }, 100);
      return () => clearTimeout(timer);
    } else {
      setSearchTerm("");
      setSelectedItems({});
    }
  }, [isOpen]);

  const allApprovedItems = React.useMemo(() => {
    return approvedPurchaseRequests.flatMap(pr => 
      pr.items.map(item => ({ ...item, parentRequestId: pr.id }))
    );
  }, [approvedPurchaseRequests]);

  const filteredItems = React.useMemo(() => {
    const lowercasedFilter = searchTerm.toLowerCase();
    return allApprovedItems.filter(item =>
      item.name.toLowerCase().includes(lowercasedFilter) ||
      item.materialCode.toLowerCase().includes(lowercasedFilter) ||
      item.parentRequestId.toLowerCase().includes(lowercasedFilter)
    );
  }, [searchTerm, allApprovedItems]);

  const handleSelectItem = (itemId: string, checked: boolean) => {
    setSelectedItems(prev => ({ ...prev, [itemId]: checked }));
  };
  
  const handleSelectAll = (checked: boolean) => {
    const newSelected = { ...selectedItems };
    filteredItems.forEach(item => {
      newSelected[item.id] = checked;
    });
    setSelectedItems(newSelected);
  };

  const handleSubmit = () => {
    const selected = allApprovedItems.filter(item => selectedItems[item.id]);
    onItemsSelected(selected);
    onOpenChange(false);
  };
  
  const allItemsSelected = filteredItems.length > 0 && filteredItems.every(item => !!selectedItems[item.id]);
  const someItemsSelected = filteredItems.some(item => !!selectedItems[item.id]);
  const headerCheckboxState = allItemsSelected ? true : (someItemsSelected ? 'indeterminate' : false);
  const totalSelectedCount = Object.values(selectedItems).filter(Boolean).length;

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-5xl">
        <DialogHeader>
          <DialogTitle>Chọn Hàng hóa từ Yêu cầu Mua sắm</DialogTitle>
          <DialogDescription>
            Chọn các hạng mục từ những Yêu cầu Mua sắm đã được phê duyệt để đưa vào gói thầu.
          </DialogDescription>
        </DialogHeader>
        <div className="flex flex-col gap-4">
          <Input
            ref={inputRef}
            placeholder="Tìm theo Mã PR, Mã VT, Tên hàng hóa..."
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
                  <TableHead>Mã PR</TableHead>
                  <TableHead className="w-1/3">Tên Hàng hóa</TableHead>
                  <TableHead>Mã VT / Part No</TableHead>
                  <TableHead className="text-right">Số lượng</TableHead>
                  <TableHead className="text-right">Đơn giá (Ước tính)</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredItems.length > 0 ? (
                  filteredItems.map(item => (
                    <TableRow key={`${item.parentRequestId}-${item.id}`}>
                      <TableCell>
                        <Checkbox
                          checked={!!selectedItems[item.id]}
                          onCheckedChange={(checked) => handleSelectItem(item.id, !!checked)}
                        />
                      </TableCell>
                      <TableCell>{item.parentRequestId}</TableCell>
                      <TableCell className="font-medium">{item.name}</TableCell>
                      <TableCell>
                        <div>{item.materialCode}</div>
                        <div className="text-xs text-muted-foreground">{item.partNumber}</div>
                      </TableCell>
                      <TableCell className="text-right font-bold">{item.quantity} {item.unit}</TableCell>
                      <TableCell className="text-right">{item.estimatedPrice.toLocaleString('vi-VN')}</TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell colSpan={6} className="h-24 text-center">
                      Không tìm thấy hàng hóa nào từ các YCMS đã duyệt.
                    </TableCell>
                  </TableRow>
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
            Thêm vào gói thầu ({totalSelectedCount})
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
