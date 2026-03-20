
"use client";

import * as React from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Checkbox } from "@/components/ui/checkbox";
import { ScrollArea } from "@/components/ui/scroll-area";
import type { Material, MaterialRequestItem } from "@/lib/types";
import { Plus } from "lucide-react";

type ApprovedItem = MaterialRequestItem & { parentRequestId: string };

interface MaterialSelectorProps {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  approvedMaterialRequestItems: ApprovedItem[];
  allMaterials: Material[];
  onItemsSelected: (selected: { mrItems: ApprovedItem[], catalogItems: Material[] }) => void;
}

export function MaterialSelector({
  isOpen,
  onOpenChange,
  approvedMaterialRequestItems,
  allMaterials,
  onItemsSelected,
}: MaterialSelectorProps) {
  const [selectedMrItems, setSelectedMrItems] = React.useState<Record<string, boolean>>({});
  const [selectedCatalogItems, setSelectedCatalogItems] = React.useState<Record<string, boolean>>({});
  
  const [mrSearchTerm, setMrSearchTerm] = React.useState("");
  const [catalogSearchTerm, setCatalogSearchTerm] = React.useState("");

  const [activeTab, setActiveTab] = React.useState("from-mr");
  const mrInputRef = React.useRef<HTMLInputElement>(null);
  const catalogInputRef = React.useRef<HTMLInputElement>(null);

  React.useEffect(() => {
    if (isOpen) {
      const timer = setTimeout(() => {
        if (activeTab === 'from-mr') {
          mrInputRef.current?.focus();
        } else {
          catalogInputRef.current?.focus();
        }
      }, 100);
      return () => clearTimeout(timer);
    }
  }, [isOpen, activeTab]);
  
  const filteredMrItems = React.useMemo(() => {
    const lowercasedFilter = mrSearchTerm.toLowerCase();
    return approvedMaterialRequestItems.filter(item =>
      item.materialName.toLowerCase().includes(lowercasedFilter) ||
      item.materialCode.toLowerCase().includes(lowercasedFilter) ||
      item.parentRequestId.toLowerCase().includes(lowercasedFilter)
    );
  }, [mrSearchTerm, approvedMaterialRequestItems]);
  
  const filteredCatalogItems = React.useMemo(() => {
     if (catalogSearchTerm.length < 2) return [];
    const lowercasedFilter = catalogSearchTerm.toLowerCase();
    return allMaterials.filter(item =>
      item.name.toLowerCase().includes(lowercasedFilter) ||
      item.code.toLowerCase().includes(lowercasedFilter) ||
      item.partNo.toLowerCase().includes(lowercasedFilter)
    );
  }, [catalogSearchTerm, allMaterials]);

  const handleSelectMrItem = (itemId: string, checked: boolean) => {
    setSelectedMrItems(prev => ({ ...prev, [itemId]: checked }));
  };

  const handleSelectCatalogItem = (itemId: string, checked: boolean) => {
    setSelectedCatalogItems(prev => ({ ...prev, [itemId]: checked }));
  };

  const handleSubmit = () => {
    const mrItems = approvedMaterialRequestItems.filter(item => selectedMrItems[item.id]);
    const catalogItems = allMaterials.filter(item => selectedCatalogItems[item.id]);
    onItemsSelected({ mrItems, catalogItems });
    onOpenChange(false);
    setSelectedMrItems({});
    setSelectedCatalogItems({});
  };
  
  const totalSelectedCount = Object.values(selectedMrItems).filter(Boolean).length + Object.values(selectedCatalogItems).filter(Boolean).length;

  const handleSelectAllMrItems = (checked: boolean) => {
    const newSelected = { ...selectedMrItems };
    filteredMrItems.forEach(item => {
      newSelected[item.id] = checked;
    });
    setSelectedMrItems(newSelected);
  };
  
  const allMrItemsSelected = filteredMrItems.length > 0 && filteredMrItems.every(item => !!selectedMrItems[item.id]);
  const someMrItemsSelected = filteredMrItems.some(item => !!selectedMrItems[item.id]);
  const mrHeaderCheckboxState = allMrItemsSelected ? true : (someMrItemsSelected ? 'indeterminate' : false);
  
  const handleSelectAllCatalogItems = (checked: boolean) => {
    const newSelected = { ...selectedCatalogItems };
    filteredCatalogItems.forEach(item => {
      newSelected[item.id] = checked;
    });
    setSelectedCatalogItems(newSelected);
  };
  
  const allCatalogItemsSelected = filteredCatalogItems.length > 0 && filteredCatalogItems.every(item => !!selectedCatalogItems[item.id]);
  const someCatalogItemsSelected = filteredCatalogItems.some(item => !!selectedCatalogItems[item.id]);
  const catalogHeaderCheckboxState = allCatalogItemsSelected ? true : (someCatalogItemsSelected ? 'indeterminate' : false);

  return (
    <Dialog open={isOpen} onOpenChange={(open) => {
        if (!open) {
            setSelectedMrItems({});
            setSelectedCatalogItems({});
        }
        onOpenChange(open);
    }}>
      <DialogContent className="max-w-5xl">
        <DialogHeader>
          <DialogTitle>Chọn vật tư/hàng hóa</DialogTitle>
          <DialogDescription>
            Bạn có thể chọn vật tư/hàng hóa từ các Yêu cầu vật tư đã duyệt hoặc trực tiếp từ danh mục.
          </DialogDescription>
        </DialogHeader>
        <Tabs defaultValue="from-mr" value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="from-mr">Từ Yêu cầu VT/HH</TabsTrigger>
            <TabsTrigger value="from-catalog">Từ Danh mục VT/HH</TabsTrigger>
          </TabsList>
          <TabsContent value="from-mr">
            <div className="flex flex-col gap-4 py-4">
              <Input
                ref={mrInputRef}
                placeholder="Tìm theo Mã YCVT, Mã VT/HH, Tên vật tư/hàng hóa..."
                value={mrSearchTerm}
                onChange={(e) => setMrSearchTerm(e.target.value)}
              />
              <ScrollArea className="h-72 border rounded-md">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="w-[50px]">
                        <Checkbox 
                          checked={mrHeaderCheckboxState}
                          onCheckedChange={(checked) => handleSelectAllMrItems(checked === true)}
                        />
                      </TableHead>
                      <TableHead>Mã YCVT</TableHead>
                      <TableHead className="w-1/3">Tên VT/Hàng hóa</TableHead>
                      <TableHead>Mã VT/HH / Part No</TableHead>
                      <TableHead className="text-right">SL Yêu cầu</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredMrItems.length > 0 ? (
                      filteredMrItems.map(item => (
                        <TableRow key={`${item.parentRequestId}-${item.id}`}>
                          <TableCell>
                            <Checkbox
                              checked={!!selectedMrItems[item.id]}
                              onCheckedChange={(checked) => handleSelectMrItem(item.id, !!checked)}
                            />
                          </TableCell>
                          <TableCell>{item.parentRequestId}</TableCell>
                          <TableCell className="font-medium">{item.materialName}</TableCell>
                          <TableCell>
                            <div>{item.materialCode}</div>
                            <div className="text-xs text-muted-foreground">{item.partNumber}</div>
                          </TableCell>
                          <TableCell className="text-right font-bold">{item.requestedQuantity} {item.unit}</TableCell>
                        </TableRow>
                      ))
                    ) : (
                      <TableRow>
                        <TableCell colSpan={5} className="h-24 text-center">
                          Không tìm thấy vật tư/hàng hóa nào cần mua sắm từ các YCVT đã duyệt.
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </ScrollArea>
            </div>
          </TabsContent>
          <TabsContent value="from-catalog">
             <div className="flex flex-col gap-4 py-4">
              <Input
                ref={catalogInputRef}
                placeholder="Tìm theo Mã VT/HH, Tên vật tư/hàng hóa, Part Number..."
                value={catalogSearchTerm}
                onChange={(e) => setCatalogSearchTerm(e.target.value)}
              />
              <ScrollArea className="h-72 border rounded-md">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="w-[50px]">
                        <Checkbox
                          checked={catalogHeaderCheckboxState}
                          onCheckedChange={(checked) => handleSelectAllCatalogItems(checked === true)}
                        />
                      </TableHead>
                      <TableHead className="w-1/3">Tên VT/Hàng hóa</TableHead>
                      <TableHead>Mã VT/HH</TableHead>
                      <TableHead>Part No</TableHead>
                      <TableHead className="text-right">Tồn kho</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {catalogSearchTerm.length >= 2 && filteredCatalogItems.length > 0 ? (
                      filteredCatalogItems.map(item => (
                        <TableRow key={item.id}>
                          <TableCell>
                            <Checkbox
                              checked={!!selectedCatalogItems[item.id]}
                              onCheckedChange={(checked) => handleSelectCatalogItem(item.id, !!checked)}
                            />
                          </TableCell>
                          <TableCell className="font-medium">{item.name}</TableCell>
                          <TableCell>{item.code}</TableCell>
                          <TableCell className="text-muted-foreground">{item.partNo}</TableCell>
                          <TableCell className="text-right font-bold">{item.stock} {item.unit}</TableCell>
                        </TableRow>
                      ))
                    ) : (
                      <TableRow>
                        <TableCell colSpan={5} className="h-24 text-center text-muted-foreground">
                          {catalogSearchTerm.length < 2 ? "Gõ ít nhất 2 ký tự để tìm kiếm." : "Không có vật tư/hàng hóa nào."}
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </ScrollArea>
            </div>
          </TabsContent>
        </Tabs>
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
}
