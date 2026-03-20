
"use client";

import { useState, useEffect, useCallback, useMemo, useRef } from "react";
import type { InboundReceipt, InboundReceiptItem, WarehouseLocation } from "@/lib/types";
import { PageHeader } from "@/components/page-header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import { Search, Loader2, Save, Plus, Trash2, ScanLine, MapPin, Archive, ChevronLeft, ChevronRight, XCircle } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";
import { useSearchParams } from "next/navigation";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { WarehouseMap } from "./warehouse-map";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { useCollection } from "@/firebase/firestore/use-collection";
import { collection, doc, setDoc } from "firebase/firestore";
import { useFirestore, useMemoFirebase } from "@/firebase";
import jsQR from "jsqr";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { format } from "date-fns";


const Breadcrumbs = () => (
  <div className="text-sm text-muted-foreground mb-1">
    <span className="cursor-pointer hover:text-primary">Vận hành Kho</span>
    <span className="mx-2">/</span>
    <span className="font-medium text-foreground">Xếp hàng vào kho</span>
  </div>
);

export function PutAwayClient() {
    const firestore = useFirestore();
    const receiptsCollection = useMemoFirebase(() => (firestore ? collection(firestore, "inbound_receipts") : null), [firestore]);
    const { data: receipts, loading: loadingReceipts } = useCollection<InboundReceipt>(receiptsCollection);
    const { data: allLocations } = useCollection<WarehouseLocation>(useMemoFirebase(() => (firestore ? collection(firestore, "warehouses") : null), [firestore]));

    const [selectedReceipt, setSelectedReceipt] = useState<InboundReceipt | null>(null);
    
    const { toast } = useToast();
    const searchParams = useSearchParams();

    // Unified search query for list filtering and direct lookup
    const [searchQuery, setSearchQuery] = useState('');

    const [currentPage, setCurrentPage] = useState(1);
    const itemsPerPage = 10;

    // States for detail view
    const [isMapOpen, setIsMapOpen] = useState(false);
    const [mapViewContext, setMapViewContext] = useState<{ itemId: string; splitIndex: number } | null>(null);
    const [isConfirmDialogOpen, setIsConfirmDialogOpen] = useState(false);

    // Scanner state
    const [isScannerOpen, setIsScannerOpen] = useState(false);
    const [hasCameraPermission, setHasCameraPermission] = useState<boolean | null>(null);
    const [scannerContext, setScannerContext] = useState<any>(null);
    const videoRef = useRef<HTMLVideoElement>(null);
    const canvasRef = useRef<HTMLCanvasElement>(null);
    
    const handleStartPutAway = useCallback((receipt: InboundReceipt) => {
        const initializedItems = receipt.items?.map(item => ({
            ...item,
            putAwayLocations: item.putAwayLocations && item.putAwayLocations.length > 0 
                ? item.putAwayLocations 
                : [{ location: '', quantity: item.receivingQuantity }]
        })) || [];
        setSelectedReceipt({ ...receipt, items: initializedItems });
    }, []);

    const handleSearchById = useCallback((idToSearch: string) => {
        if (!idToSearch || !receipts) return;
        const foundTask = receipts.find(t => t.id.toLowerCase() === idToSearch.toLowerCase());
        if (foundTask && ['Chờ xếp hàng', 'Hoàn thành'].includes(foundTask.status)) {
            handleStartPutAway(foundTask);
        } else {
            toast({
                variant: "destructive",
                title: "Không tìm thấy",
                description: `Không tìm thấy phiếu nhập chờ xếp hàng với mã "${idToSearch}".`
            });
        }
    }, [receipts, handleStartPutAway, toast]);
    
    useEffect(() => {
        const receiptId = searchParams.get('receiptId');
        if (receiptId && receipts && !selectedReceipt) {
           handleSearchById(receiptId);
        }
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [searchParams, receipts, selectedReceipt]);


    const handleSplitChange = useCallback((itemId: string, splitIndex: number, field: 'location' | 'quantity', value: string | number) => {
        setSelectedReceipt(prevTask => {
            if (!prevTask || !prevTask.items) return prevTask;

            const itemToUpdate = prevTask.items.find(item => item.id === itemId);
            if (!itemToUpdate) return prevTask;
            
            const newSplits = [...(itemToUpdate.putAwayLocations || [])];
            const newSplit = { ...newSplits[splitIndex], [field]: field === 'quantity' ? Number(value) : value };
            newSplits[splitIndex] = newSplit;
            
            if (field === 'quantity') {
                const totalSplitQuantity = newSplits.reduce((sum, split) => sum + split.quantity, 0);
                if (totalSplitQuantity > itemToUpdate.receivingQuantity) {
                    toast({
                        variant: "destructive",
                        title: "Số lượng không hợp lệ",
                        description: `Tổng số lượng xếp (${totalSplitQuantity}) không thể vượt quá số lượng nhập (${itemToUpdate.receivingQuantity}).`,
                    });
                    return prevTask; // Abort update
                }
            }

            const updatedItems = prevTask.items.map(item => 
                item.id === itemId ? { ...item, putAwayLocations: newSplits } : item
            );

            return { ...prevTask, items: updatedItems };
        });
    }, [toast]);

    const handleAddSplit = (itemId: string) => {
        if (!selectedReceipt || !selectedReceipt.items) return;
         const updatedItems = selectedReceipt.items.map(item => {
            if (item.id === itemId) {
                const newSplits = [...(item.putAwayLocations || []), { location: '', quantity: 0 }];
                return { ...item, putAwayLocations: newSplits };
            }
            return item;
        });
        setSelectedReceipt({ ...selectedReceipt, items: updatedItems });
    };

    const handleRemoveSplit = (itemId: string, splitIndex: number) => {
         if (!selectedReceipt || !selectedReceipt.items) return;
         const updatedItems = selectedReceipt.items.map(item => {
            if (item.id === itemId) {
                const newSplits = item.putAwayLocations?.filter((_, index) => index !== splitIndex);
                return { ...item, putAwayLocations: newSplits };
            }
            return item;
        });
        setSelectedReceipt({ ...selectedReceipt, items: updatedItems });
    };

    const handleOpenMap = (itemId: string, splitIndex: number) => {
        setMapViewContext({ itemId, splitIndex });
        setIsMapOpen(true);
    };

    const handleLocationSelect = (locationCode: string) => {
        if (!selectedReceipt || !mapViewContext) return;

        handleSplitChange(mapViewContext.itemId, mapViewContext.splitIndex, 'location', locationCode);
        setIsMapOpen(false);
    };

    const handleOpenScanner = (context: 'receipt' | 'location', itemId?: string, splitIndex?: number) => {
        setScannerContext({ type: context, itemId, splitIndex } as any);
        setIsScannerOpen(true);
    };

    useEffect(() => {
        if (!isScannerOpen) {
          return;
        }
    
        let animationFrameId: number;
        let mediaStream: MediaStream | null = null;
        
        const startScan = async () => {
          try {
            mediaStream = await navigator.mediaDevices.getUserMedia({
              video: { facingMode: "environment" },
            });
            
            const video = videoRef.current;
            if (video) {
                video.srcObject = mediaStream;
                video.play();
            }
    
            setHasCameraPermission(true);
    
            const scan = () => {
              const videoElem = videoRef.current;
              if (videoElem && videoElem.readyState === videoElem.HAVE_ENOUGH_DATA) {
                const canvas = canvasRef.current;
                if (canvas) {
                  const context = canvas.getContext("2d");
                  if (context) {
                    canvas.height = videoElem.videoHeight;
                    canvas.width = videoElem.videoWidth;
                    context.drawImage(videoElem, 0, 0, canvas.width, canvas.height);
                    const imageData = context.getImageData(0, 0, canvas.width, canvas.height);
                    const code = jsQR(imageData.data, imageData.width, imageData.height, {
                      inversionAttempts: "dontInvert",
                    });
      
                    if (code && code.data && scannerContext) {
                        toast({ title: 'Quét thành công!', description: `Đã nhập mã: ${code.data}` });
                        if (scannerContext.type === 'receipt') {
                            setSearchQuery(code.data);
                            handleSearchById(code.data);
                        } else if (scannerContext.type === 'location' && scannerContext.itemId !== undefined && scannerContext.splitIndex !== undefined) {
                            handleSplitChange(scannerContext.itemId, scannerContext.splitIndex, 'location', code.data);
                        }
                        setIsScannerOpen(false);
                        return;
                    }
                  }
                }
              }
              animationFrameId = requestAnimationFrame(scan);
            };
            animationFrameId = requestAnimationFrame(scan);
    
          } catch (err) {
            console.error("Camera access error:", err);
            setHasCameraPermission(false);
            toast({
              variant: "destructive",
              title: "Lỗi Camera",
              description: "Không thể truy cập camera. Vui lòng kiểm tra quyền truy cập và thử lại.",
            });
            setIsScannerOpen(false);
          }
        };
    
        startScan();
    
        return () => {
          cancelAnimationFrame(animationFrameId);
          if (mediaStream) {
            mediaStream.getTracks().forEach((track) => track.stop());
          }
          const video = videoRef.current;
           if (video) {
             video.srcObject = null;
           }
        };
      }, [isScannerOpen, scannerContext, handleSearchById, handleSplitChange, toast]);

    const availableCodes = useMemo(() => {
        if (!allLocations) return [];
        return allLocations.filter(loc => loc.status === 'Active').map(loc => loc.code);
    }, [allLocations]);
    
    const isFullyShelved = useMemo(() => {
        if (!selectedReceipt || !selectedReceipt.items || selectedReceipt.status === 'Hoàn thành') {
            return true; 
        }
        return selectedReceipt.items.every(item => {
            const totalPutAway = item.putAwayLocations?.reduce((sum, p) => sum + p.quantity, 0) || 0;
            return totalPutAway === item.receivingQuantity;
        });
    }, [selectedReceipt]);

    const handleSave = () => {
        if (!selectedReceipt || !firestore) return;
        const docRef = doc(firestore, "inbound_receipts", selectedReceipt.id);
        setDoc(docRef, selectedReceipt, { merge: true });
        toast({
            title: "Đã lưu",
            description: `Đã lưu tạm thời tiến độ xếp hàng cho phiếu ${selectedReceipt.id}.`,
        });
    };

    const executeFinalConfirmation = () => {
        if (!selectedReceipt || !firestore) return;

        const updatedTask = { ...selectedReceipt, status: 'Hoàn thành' as const, step: 6 };
        const docRef = doc(firestore, "inbound_receipts", updatedTask.id);
        setDoc(docRef, updatedTask, { merge: true });
        setSelectedReceipt(updatedTask);
        
        toast({
            title: "Thành công",
            description: `Đã hoàn tất xếp hàng cho phiếu ${selectedReceipt.id}.`,
        });
        setIsConfirmDialogOpen(false);
    };

    const handleConfirmPutAway = () => {
        if (!selectedReceipt || !selectedReceipt.items) return;
        
        const isPartiallyShelved = selectedReceipt.items.some(item => {
            const totalSplitQuantity = item.putAwayLocations?.reduce((sum, split) => sum + split.quantity, 0) || 0;
            return totalSplitQuantity !== item.receivingQuantity;
        });

        const hasEmptyLocation = selectedReceipt.items.some(item => 
            item.putAwayLocations?.some(p => !p.location.trim())
        );

        if (hasEmptyLocation) {
            toast({
                variant: "destructive",
                title: "Thiếu thông tin",
                description: "Vui lòng nhập vị trí cho tất cả các lần xếp kho.",
            });
            return;
        }

        if (isPartiallyShelved) {
            setIsConfirmDialogOpen(true);
        } else {
            executeFinalConfirmation();
        }
    };

    const AllocatedSummary = ({ item }: { item: InboundReceiptItem }) => {
        const allocated = item.putAwayLocations?.reduce((sum, s) => sum + s.quantity, 0) || 0;
        const remaining = item.receivingQuantity - allocated;
        
        const remainingColor = () => {
            if (remaining < 0) return "text-red-600 font-bold";
            if (remaining > 0) return "text-blue-600";
            return "text-green-600 font-bold";
        }

        return (
            <div className="text-xs text-muted-foreground mt-1">
                <span>Tổng: {item.receivingQuantity}</span> | 
                <span className="text-green-600"> Đã xếp: {allocated}</span> | 
                <span className={cn("transition-colors", remainingColor())}> Còn lại: {remaining}</span>
            </div>
        )
    };

    // --- List View Logic ---
    const pendingReceipts = useMemo(() => {
        if (!receipts) return [];
        return receipts.filter(r => 
          r.status === 'Chờ xếp hàng' &&
          (!searchQuery ||
            r.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
            r.partner.toLowerCase().includes(searchQuery.toLowerCase()))
        );
    }, [receipts, searchQuery]);
    
    useEffect(() => {
        setCurrentPage(1);
    }, [searchQuery]);

    const totalPages = Math.ceil(pendingReceipts.length / itemsPerPage);
    const paginatedReceipts = pendingReceipts.slice(
        (currentPage - 1) * itemsPerPage,
        currentPage * itemsPerPage
    );
    const startItem = (currentPage - 1) * itemsPerPage + 1;
    const endItem = Math.min(currentPage * itemsPerPage, pendingReceipts.length);

    if (!selectedReceipt) {
        return (
          <div className="space-y-4">
            <PageHeader
              title="Xếp hàng vào kho"
              description="Tìm kiếm hoặc chọn một phiếu nhập để bắt đầu quy trình xếp hàng."
              breadcrumbs={<Breadcrumbs />}
            />
            
            <Card>
              <CardHeader>
                <CardTitle>Danh sách phiếu chờ xếp hàng</CardTitle>
                <CardDescription>Tìm kiếm phiếu nhập hoặc chọn từ danh sách bên dưới để bắt đầu.</CardDescription>
                <div className="flex w-full max-w-lg items-center space-x-2 pt-4">
                    <div className="relative flex-grow">
                        <Button variant="ghost" size="icon" className="absolute left-1 top-1/2 -translate-y-1/2 h-8 w-8 text-muted-foreground hover:text-primary" onClick={() => handleOpenScanner('receipt')}>
                            <ScanLine className="h-5 w-5" />
                        </Button>
                        <Input
                            placeholder="Quét hoặc nhập mã phiếu, đối tác..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            onKeyDown={(e) => e.key === 'Enter' && handleSearchById(searchQuery)}
                            className="pl-10"
                        />
                    </div>
                    <Button onClick={() => handleSearchById(searchQuery)} disabled={!searchQuery}>
                        <Search className="mr-2 h-4 w-4" />
                        Tìm kiếm
                    </Button>
                </div>
              </CardHeader>
              <CardContent className="p-0">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Số Phiếu</TableHead>
                      <TableHead>Ngày nhập</TableHead>
                      <TableHead>Đối tác (NCC)</TableHead>
                      <TableHead>Trạng thái</TableHead>
                      <TableHead className="w-[150px]">Thao tác</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {loadingReceipts ? (
                      <TableRow>
                        <TableCell colSpan={5} className="h-24 text-center">Đang tải...</TableCell>
                      </TableRow>
                    ) : paginatedReceipts.length > 0 ? (
                      paginatedReceipts.map(receipt => (
                        <TableRow key={receipt.id}>
                          <TableCell className="font-medium text-primary">{receipt.id}</TableCell>
                          <TableCell>{format(new Date(receipt.inboundDate), 'dd/MM/yyyy')}</TableCell>
                          <TableCell>{receipt.partner}</TableCell>
                          <TableCell>
                            <span className="rounded-md px-3 py-1 text-sm font-semibold border bg-yellow-100 text-yellow-800 border-yellow-200">
                                {receipt.status}
                            </span>
                          </TableCell>
                          <TableCell>
                            <Button onClick={() => handleStartPutAway(receipt)}>
                              <Archive className="mr-2 h-4 w-4" />
                              Xếp hàng
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))
                    ) : (
                      <TableRow>
                        <TableCell colSpan={5} className="h-24 text-center text-muted-foreground">Không có phiếu nào chờ xếp hàng.</TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </CardContent>
              {totalPages > 1 && (
                 <CardFooter className="flex items-center justify-between pt-4">
                    <div className="text-sm text-muted-foreground">
                        Hiển thị {pendingReceipts.length > 0 ? startItem : 0}-{endItem} trên {pendingReceipts.length} bản ghi
                    </div>
                    <div className="flex items-center space-x-1">
                        <Button variant="outline" size="icon" className="h-8 w-8" onClick={() => setCurrentPage(p => Math.max(1, p - 1))} disabled={currentPage === 1}>
                        <ChevronLeft className="h-4 w-4" />
                        </Button>
                        {Array.from({ length: totalPages }, (_, i) => i + 1).map(page => (
                        <Button key={page} variant={currentPage === page ? "default" : "outline"} size="icon" className="h-8 w-8" onClick={() => setCurrentPage(page)}>
                            {page}
                        </Button>
                        ))}
                        <Button variant="outline" size="icon" className="h-8 w-8" onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))} disabled={currentPage === totalPages}>
                        <ChevronRight className="h-4 w-4" />
                        </Button>
                    </div>
                </CardFooter>
              )}
            </Card>
             <Dialog open={isScannerOpen} onOpenChange={setIsScannerOpen}>
                <DialogContent>
                <DialogHeader>
                    <DialogTitle>Quét mã phiếu nhập</DialogTitle>
                    <DialogDescription>
                    Hướng camera vào mã vạch hoặc mã QR trên phiếu nhập.
                    </DialogDescription>
                </DialogHeader>
                <div className="mt-4">
                    <canvas ref={canvasRef} className="hidden" />
                    {hasCameraPermission === null && <p>Đang yêu cầu quyền truy cập camera...</p>}
                    <div className="relative w-full aspect-video bg-black rounded-md overflow-hidden">
                        <video ref={videoRef} className="w-full h-full object-cover" autoPlay playsInline muted />
                        <div className="absolute inset-0 border-4 border-red-500/50 rounded-md" style={{
                        clipPath: 'polygon(0% 0%, 0% 100%, 25% 100%, 25% 25%, 75% 25%, 75% 75%, 25% 75%, 25% 100%, 100% 100%, 100% 0%)'
                        }}></div>
                    </div>
                    {hasCameraPermission === false && (
                        <Alert variant="destructive" className="mt-4">
                        <AlertTitle>Camera Access Required</AlertTitle>
                        <AlertDescription>
                            Please allow camera access to use this feature.
                        </AlertDescription>
                        </Alert>
                    )}
                </div>
                </DialogContent>
            </Dialog>
          </div>
        );
    }
    
    // --- Detail View ---
    return (
        <div className="space-y-4">
            <PageHeader
                title={`Xếp hàng cho phiếu: ${selectedReceipt.id}`}
                description={`Ngày nhập: ${new Date(selectedReceipt.inboundDate).toLocaleDateString('vi-VN')} | NCC: ${selectedReceipt.partner}`}
                breadcrumbs={<Breadcrumbs />}
            >
                <Button variant="outline" onClick={() => setSelectedReceipt(null)}>
                    <ChevronLeft className="mr-2 h-4 w-4"/>
                    Trở về danh sách
                </Button>
            </PageHeader>

            <Card>
                <CardHeader>
                    <div className="flex flex-col md:flex-row justify-between md:items-start gap-2">
                        <div>
                            <CardTitle>Phiếu nhập kho: {selectedReceipt.id}</CardTitle>
                            <CardDescription>
                                Ngày nhập: {new Date(selectedReceipt.inboundDate).toLocaleDateString('vi-VN')} | NCC: {selectedReceipt.partner}
                            </CardDescription>
                        </div>
                        <div className={cn(
                            "rounded-md px-3 py-1 text-sm font-semibold border w-fit",
                            selectedReceipt.status === 'Hoàn thành' ? 'bg-green-100 text-green-800 border-green-200' : 'bg-yellow-100 text-yellow-800 border-yellow-200'
                        )}>
                            {selectedReceipt.status}
                        </div>
                    </div>
                </CardHeader>
                <CardContent>
                    <div className="space-y-4">
                        {selectedReceipt.items?.map((item) => (
                            <Card key={item.id} className="overflow-hidden">
                                <CardHeader className="bg-muted/50 p-4">
                                    <CardTitle className="text-base">{item.materialName}</CardTitle>
                                    <CardDescription>
                                        {item.materialCode} | SL Nhập: <span className="font-bold text-foreground">{item.receivingQuantity} {item.unit}</span>
                                    </CardDescription>
                                </CardHeader>
                                <CardContent className="p-4 space-y-4">
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        <div>
                                            <label className="text-xs font-semibold text-muted-foreground">Serial/Batch</label>
                                            <p>{item.serialBatch || 'N/A'}</p>
                                        </div>
                                        <div>
                                            <label className="text-xs font-semibold text-muted-foreground">Vị trí gợi ý</label>
                                            <p className="font-semibold text-primary">{item.location}</p>
                                        </div>
                                    </div>
                                    
                                    <div>
                                        <label className="text-sm font-medium">Vị trí thực tế & Số lượng</label>
                                        <div className="flex flex-col gap-2 mt-2">
                                            {item.putAwayLocations?.map((split, index) => (
                                                <div key={index} className="grid grid-cols-[1fr_auto_auto] md:grid-cols-[1fr_100px_auto] items-center gap-2">
                                                    <div className="relative">
                                                        <Button type="button" variant="ghost" size="icon" className="absolute left-1 top-1/2 -translate-y-1/2 h-8 w-8 text-muted-foreground hover:text-primary" onClick={() => handleOpenScanner('location', item.id, index)}>
                                                            <ScanLine className="h-5 w-5" />
                                                        </Button>
                                                        <Input
                                                            value={split.location}
                                                            onChange={(e) => handleSplitChange(item.id, index, 'location', e.target.value)}
                                                            placeholder="Quét, nhập hoặc chọn vị trí..."
                                                            disabled={selectedReceipt.status === 'Hoàn thành'}
                                                            className="pl-10 pr-10"
                                                        />
                                                        <Button
                                                            type="button"
                                                            variant="ghost"
                                                            size="icon"
                                                            className="absolute right-1 top-1/2 -translate-y-1/2 h-8 w-8 text-muted-foreground hover:text-primary"
                                                            onClick={() => handleOpenMap(item.id, index)}
                                                            disabled={selectedReceipt.status === 'Hoàn thành'}
                                                        >
                                                            <MapPin className="h-4 w-4" />
                                                        </Button>
                                                    </div>
                                                    <Input 
                                                        type="number"
                                                        value={split.quantity}
                                                        onChange={(e) => handleSplitChange(item.id, index, 'quantity', e.target.value)}
                                                        disabled={selectedReceipt.status === 'Hoàn thành'}
                                                        className="text-right"
                                                    />
                                                    <Button 
                                                        variant="ghost" 
                                                        size="icon" 
                                                        onClick={() => handleRemoveSplit(item.id, index)}
                                                        disabled={selectedReceipt.status === 'Hoàn thành' || (item.putAwayLocations && item.putAwayLocations.length <= 1)}
                                                        className="h-9 w-9"
                                                    >
                                                        <Trash2 className="h-4 w-4 text-destructive" />
                                                    </Button>
                                                </div>
                                            ))}
                                            {selectedReceipt.status !== 'Hoàn thành' && (
                                                <div className="flex items-center justify-between mt-2">
                                                    <Button 
                                                        variant="default" 
                                                        size="sm" 
                                                        onClick={() => handleAddSplit(item.id)}
                                                    >
                                                        <Plus className="mr-2 h-3 w-3" /> Tách vị trí
                                                    </Button>
                                                    <AllocatedSummary item={item} />
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>
                        ))}
                         {(!selectedReceipt.items || selectedReceipt.items.length === 0) && (
                            <div className="text-center text-muted-foreground p-8">Không có mặt hàng nào trong phiếu nhập này.</div>
                        )}
                    </div>
                    {selectedReceipt.items && selectedReceipt.items.length > 0 && selectedReceipt.status !== 'Hoàn thành' && (
                       <div className="flex justify-end gap-2 mt-6">
                            <Button onClick={handleSave} variant="secondary">
                                <Save className="mr-2 h-4 w-4"/>
                                Lưu
                            </Button>
                            <Button onClick={handleConfirmPutAway} disabled={!isFullyShelved}>
                                Xác nhận xếp hàng toàn bộ phiếu
                            </Button>
                        </div>
                    )}
                </CardContent>
            </Card>

             <Dialog open={isMapOpen} onOpenChange={setIsMapOpen}>
                <DialogContent className="max-w-4xl">
                    <DialogHeader>
                        <DialogTitle>Chọn vị trí cất hàng</DialogTitle>
                        <DialogDescription>Các vị trí không khả dụng (đã đầy hoặc không hoạt động) sẽ bị làm mờ.</DialogDescription>
                    </DialogHeader>
                    <WarehouseMap
                        locations={allLocations || []}
                        availableCodes={availableCodes}
                        onSelect={handleLocationSelect}
                    />
                </DialogContent>
            </Dialog>
            <AlertDialog open={isConfirmDialogOpen} onOpenChange={setIsConfirmDialogOpen}>
                <AlertDialogContent>
                    <AlertDialogHeader>
                    <AlertDialogTitle>Cảnh báo: Hàng chưa được xếp hết</AlertDialogTitle>
                    <AlertDialogDescription>
                        Một hoặc nhiều mặt hàng chưa được xếp đủ số lượng vào kho. Việc xác nhận sẽ hoàn tất phiếu nhập này và có thể gây chênh lệch tồn kho.
                        <br/><br/>
                        Bạn có chắc chắn muốn tiếp tục?
                    </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                    <AlertDialogCancel>Hủy</AlertDialogCancel>
                    <AlertDialogAction onClick={executeFinalConfirmation} className="bg-destructive hover:bg-destructive/90">Vẫn xác nhận</AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>

             <Dialog open={isScannerOpen} onOpenChange={setIsScannerOpen}>
                <DialogContent>
                <DialogHeader>
                    <DialogTitle>Quét mã vạch</DialogTitle>
                    <DialogDescription>
                    Hướng camera vào mã vạch hoặc mã QR.
                    </DialogDescription>
                </DialogHeader>
                <div className="mt-4">
                    <canvas ref={canvasRef} className="hidden" />
                    {hasCameraPermission === null && <p>Đang yêu cầu quyền truy cập camera...</p>}
                    <div className="relative w-full aspect-video bg-black rounded-md overflow-hidden">
                        <video ref={videoRef} className="w-full h-full object-cover" autoPlay playsInline muted />
                        <div className="absolute inset-0 border-4 border-red-500/50 rounded-md" style={{
                        clipPath: 'polygon(0% 0%, 0% 100%, 25% 100%, 25% 25%, 75% 25%, 75% 75%, 25% 75%, 25% 100%, 100% 100%, 100% 0%)'
                        }}></div>
                    </div>
                    {hasCameraPermission === false && (
                        <Alert variant="destructive" className="mt-4">
                        <AlertTitle>Camera Access Required</AlertTitle>
                        <AlertDescription>
                            Please allow camera access to use this feature.
                        </AlertDescription>
                        </Alert>
                    )}
                </div>
                </DialogContent>
            </Dialog>
        </div>
    );
}
