
"use client";

import { useState, useCallback, useMemo, useRef, useEffect } from "react";
import type { Material, WarehouseLocation } from "@/lib/types";
import { PageHeader } from "@/components/page-header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Search, Loader2, Save, MapPin, XCircle, Truck, ScanLine } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { format } from "date-fns";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { WarehouseMap } from "./warehouse-map";
import { useCollection } from "@/firebase/firestore/use-collection";
import { collection } from "firebase/firestore";
import { useFirestore, useMemoFirebase } from "@/firebase";
import jsQR from "jsqr";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";


const Breadcrumbs = () => (
  <div className="text-sm text-muted-foreground mb-1">
    <span className="cursor-pointer hover:text-primary">Vận hành Kho</span>
    <span className="mx-2">/</span>
    <span className="font-medium text-foreground">Xuất khẩn cấp</span>
  </div>
);

type QuickIssueLog = {
  id: string;
  materialName: string;
  materialCode: string;
  fromLocation: string;
  quantity: number;
  reason: string;
  timestamp: Date;
};

export function QuickIssueClient() {
  const firestore = useFirestore();
  const { data: materials } = useCollection<Material>(useMemoFirebase(() => (firestore ? collection(firestore, "materials") : null), [firestore]));
  const { data: locations } = useCollection<WarehouseLocation>(useMemoFirebase(() => (firestore ? collection(firestore, "warehouses") : null), [firestore]));

  const [itemScanInput, setItemScanInput] = useState("");
  const [locationScanInput, setLocationScanInput] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [reason, setReason] = useState("");
  
  const [isLoading, setIsLoading] = useState(false);
  const [foundMaterial, setFoundMaterial] = useState<Material | null>(null);
  const [issueLog, setIssueLog] = useState<QuickIssueLog[]>([]);
  const [isMapOpen, setIsMapOpen] = useState(false);

  const { toast } = useToast();

    // Scanner state
    const [isScannerOpen, setIsScannerOpen] = useState(false);
    const [hasCameraPermission, setHasCameraPermission] = useState<boolean | null>(null);
    const [scannerContext, setScannerContext] = useState<'item' | 'location' | null>(null);
    const videoRef = useRef<HTMLVideoElement>(null);
    const canvasRef = useRef<HTMLCanvasElement>(null);

  const handleFindItem = useCallback(() => {
    if (!itemScanInput || !materials) return;
    setIsLoading(true);
    setFoundMaterial(null);
    setTimeout(() => {
      const material = materials.find(m => 
        m.code.toLowerCase() === itemScanInput.toLowerCase() || 
        (m.partNo && m.partNo.toLowerCase() === itemScanInput.toLowerCase()) ||
        m.serialNumber?.toLowerCase() === itemScanInput.toLowerCase()
      );
      if (material) {
        setFoundMaterial(material);
        setQuantity(material.managementType === 'Serial' ? 1 : 1);
        toast({ title: "Thành công", description: `Đã tìm thấy vật tư: ${material.name}` });
      } else {
        toast({ variant: "destructive", title: "Không tìm thấy", description: `Không có vật tư nào khớp với mã "${itemScanInput}".` });
      }
      setIsLoading(false);
    }, 500);
  }, [itemScanInput, materials, toast]);

    const handleOpenScanner = (context: 'item' | 'location') => {
        setScannerContext(context);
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
      
                    if (code && code.data) {
                      if (scannerContext === 'item') {
                          setItemScanInput(code.data);
                      } else if (scannerContext === 'location') {
                          setLocationScanInput(code.data);
                      }
                      setIsScannerOpen(false);
                      toast({ title: 'Quét thành công!', description: `Đã nhập mã: ${code.data}` });
                      return; // Stop scanning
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
      }, [isScannerOpen, scannerContext, toast]);


  const handleConfirmIssue = () => {
    if (!foundMaterial || !locations) return;
    if (!locationScanInput.trim()) {
      toast({ variant: "destructive", title: "Lỗi", description: "Vui lòng quét hoặc nhập vị trí lấy hàng." });
      return;
    }
    const locationExists = locations.some(l => l.code.toLowerCase() === locationScanInput.toLowerCase().trim());
    if (!locationExists) {
      toast({ variant: "destructive", title: "Vị trí không hợp lệ", description: `Không tìm thấy vị trí kho với mã "${locationScanInput}".` });
      return;
    }
    if (quantity <= 0) {
      toast({ variant: "destructive", title: "Lỗi", description: "Số lượng phải lớn hơn 0." });
      return;
    }
    if (!reason.trim()) {
      toast({ variant: "destructive", title: "Lỗi", description: "Vui lòng nhập lý do xuất khẩn cấp." });
      return;
    }

    const newLogEntry: QuickIssueLog = {
      id: `log-${Date.now()}`,
      materialName: foundMaterial.name,
      materialCode: foundMaterial.code,
      fromLocation: locationScanInput.trim().toUpperCase(),
      quantity: quantity,
      reason: reason,
      timestamp: new Date(),
    };

    setIssueLog([newLogEntry, ...issueLog]);
    toast({ title: "Thành công!", description: `Đã xuất ${quantity} ${foundMaterial.unit} ${foundMaterial.name} từ vị trí ${newLogEntry.fromLocation}.` });

    // Reset for next scan
    setFoundMaterial(null);
    setItemScanInput("");
    setLocationScanInput("");
    setQuantity(1);
    setReason("");
  };
  
  const handleCancel = () => {
      setFoundMaterial(null);
      setItemScanInput("");
      setLocationScanInput("");
      setQuantity(1);
      setReason("");
  }
  
  const handleLocationSelect = (locationCode: string) => {
    setLocationScanInput(locationCode);
    setMapOpen(false);
  };
  
  const highlightedLocations = useMemo(() => {
    if (!foundMaterial || !locations) {
      return [];
    }
    return locations
      .filter(loc => loc.items?.some(item => item.materialId === foundMaterial.id))
      .map(loc => loc.code);
  }, [foundMaterial, locations]);

  return (
    <div className="space-y-4 max-w-4xl mx-auto">
      <PageHeader
        title="Xuất hàng Khẩn cấp"
        description="Quy trình xuất kho nhanh cho các tình huống đột xuất, không có phiếu yêu cầu trước."
        breadcrumbs={<Breadcrumbs />}
      />

      <Card>
        <CardContent className="pt-6">
          {!foundMaterial ? (
            <div className="space-y-4">
              <h3 className="font-semibold">Bước 1: Quét mã vật tư</h3>
              <div className="flex w-full items-center space-x-2">
                <div className="relative flex-grow">
                    <Button type="button" variant="ghost" size="icon" className="absolute left-1 top-1/2 -translate-y-1/2 h-8 w-8 text-muted-foreground hover:text-primary" onClick={() => handleOpenScanner('item')}>
                        <ScanLine className="h-5 w-5" />
                    </Button>
                    <Input
                        type="text"
                        placeholder="Quét hoặc nhập Part Number, Serial, Mã VT..."
                        value={itemScanInput}
                        onChange={(e) => setItemScanInput(e.target.value)}
                        onKeyDown={(e) => e.key === 'Enter' && handleFindItem()}
                        className="pl-10"
                    />
                </div>
                <Button onClick={handleFindItem} disabled={isLoading || !itemScanInput}>
                  {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Search className="mr-2 h-4 w-4" />}
                  Tìm vật tư
                </Button>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
                <div className="flex justify-between items-start">
                    <div>
                        <h3 className="font-semibold text-lg text-primary">{foundMaterial.name}</h3>
                        <p className="text-sm text-muted-foreground">
                            {foundMaterial.code} | Tồn kho: {foundMaterial.stock} {foundMaterial.unit}
                        </p>
                    </div>
                    <Button variant="ghost" size="icon" className="h-8 w-8" onClick={handleCancel}>
                        <XCircle className="h-5 w-5 text-red-500" />
                    </Button>
                </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                      <label className="text-sm font-medium">Bước 2: Quét vị trí lấy hàng</label>
                      <div className="relative">
                        <Button type="button" variant="ghost" size="icon" className="absolute left-1 top-1/2 -translate-y-1/2 h-8 w-8 text-muted-foreground hover:text-primary" onClick={() => handleOpenScanner('location')}>
                            <ScanLine className="h-5 w-5" />
                        </Button>
                        <Input
                            type="text"
                            placeholder="Quét, nhập hoặc chọn vị trí..."
                            value={locationScanInput}
                            onChange={(e) => setLocationScanInput(e.target.value)}
                            className="pl-10 pr-10"
                        />
                         <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            className="absolute right-1 top-1/2 -translate-y-1/2 h-8 w-8 text-muted-foreground hover:text-primary"
                            onClick={() => setIsMapOpen(true)}
                         >
                            <MapPin className="h-4 w-4" />
                         </Button>
                      </div>
                  </div>
                  <div className="space-y-2">
                     <label className="text-sm font-medium">Bước 3: Nhập số lượng</label>
                      <Input
                        type="number"
                        value={quantity}
                        onChange={(e) => setQuantity(Number(e.target.value))}
                        disabled={foundMaterial.managementType === 'Serial'}
                        min="1"
                      />
                      {foundMaterial.managementType === 'Serial' && <p className="text-xs text-muted-foreground">Vật tư quản lý theo Serial, số lượng là 1.</p>}
                  </div>
                   <div className="md:col-span-2 space-y-2">
                     <label className="text-sm font-medium">Bước 4: Nhập lý do</label>
                      <Textarea
                        placeholder="Vd: Thay thế khẩn cấp cho tổ máy GT11..."
                        value={reason}
                        onChange={(e) => setReason(e.target.value)}
                      />
                  </div>
              </div>

               <div className="pt-4 flex justify-end">
                    <Button onClick={handleConfirmIssue} size="lg">
                        <Truck className="mr-2 h-5 w-5" /> Xác nhận Xuất hàng
                    </Button>
               </div>
            </div>
          )}
        </CardContent>
      </Card>
      
      <Card>
        <CardHeader>
            <CardTitle>Lịch sử xuất khẩn cấp gần đây</CardTitle>
        </CardHeader>
        <CardContent>
            <Table>
                <TableHeader>
                    <TableRow>
                        <TableHead>Thời gian</TableHead>
                        <TableHead>Vật tư</TableHead>
                        <TableHead>Từ vị trí</TableHead>
                        <TableHead>Lý do</TableHead>
                        <TableHead className="text-right">Số lượng</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {issueLog.length > 0 ? issueLog.slice(0, 10).map(log => (
                        <TableRow key={log.id}>
                            <TableCell className="text-xs text-muted-foreground">{format(log.timestamp, "dd/MM/yy HH:mm:ss")}</TableCell>
                            <TableCell>
                                <div className="font-medium">{log.materialName}</div>
                                <div className="text-xs text-muted-foreground">{log.materialCode}</div>
                            </TableCell>
                            <TableCell className="font-semibold text-primary">{log.fromLocation}</TableCell>
                            <TableCell className="text-sm text-muted-foreground">{log.reason}</TableCell>
                            <TableCell className="text-right font-bold">{log.quantity}</TableCell>
                        </TableRow>
                    )) : (
                         <TableRow>
                            <TableCell colSpan={5} className="h-24 text-center text-muted-foreground">
                                Chưa có hoạt động nào.
                            </TableCell>
                        </TableRow>
                    )}
                </TableBody>
            </Table>
        </CardContent>
      </Card>
      <Dialog open={isMapOpen} onOpenChange={setIsMapOpen}>
        <DialogContent className="max-w-4xl">
            <DialogHeader>
                <DialogTitle>Chọn vị trí lấy hàng cho: {foundMaterial?.name}</DialogTitle>
                <DialogDescription>Các vị trí có chứa vật tư đang chọn sẽ được làm nổi bật.</DialogDescription>
            </DialogHeader>
            <WarehouseMap
                locations={locations || []}
                highlightedCodes={highlightedLocations}
                onSelect={handleLocationSelect}
            />
        </DialogContent>
      </Dialog>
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
                <video ref={videoRef} className="w-full h-full object-cover" playsInline muted />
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
