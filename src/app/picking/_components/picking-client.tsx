

"use client";

import React, { useState, useMemo, useEffect, useCallback, useRef } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { useForm, useFieldArray } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { doc, updateDoc, collection } from "firebase/firestore";
import { useFirestore, useMemoFirebase, useDoc, useCollection } from "@/firebase";
import type { OutboundVoucher } from "@/lib/types";
import { PageHeader } from "@/components/page-header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Loader2, Save, ScanLine, ArrowLeft, ChevronLeft, ChevronRight, PackageSearch } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { Form, FormControl, FormField, FormItem } from "@/components/ui/form";
import { cn } from "@/lib/utils";
import Link from "next/link";
import { format } from "date-fns";
import { Badge } from "@/components/ui/badge";
import jsQR from "jsqr";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";


const formSchema = z.object({
  items: z.array(
    z.object({
      id: z.string(),
      managementType: z.enum(["Batch", "Serial"]),
      issuedQuantity: z.coerce.number().min(0, "Số lượng phải >= 0"),
      actualSerial: z.string(),
    })
  ),
});

type PickingFormValues = z.infer<typeof formSchema>;

const Breadcrumbs = ({ isDetail }: { isDetail: boolean }) => (
  <div className="text-sm text-muted-foreground mb-1">
    <span className="cursor-pointer hover:text-primary">Vận hành Kho</span>
    <span className="mx-2">/</span>
    {isDetail ? (
      <>
        <Link href="/outbound" className="cursor-pointer hover:text-primary">Xuất kho</Link>
        <span className="mx-2">/</span>
        <Link href="/picking" className="cursor-pointer hover:text-primary">Soạn hàng</Link>
         <span className="mx-2">/</span>
        <span className="font-medium text-foreground">Chi tiết</span>
      </>
    ) : (
      <span className="font-medium text-foreground">Soạn hàng</span>
    )}
  </div>
);


function PickingDetail({ voucherId }: { voucherId: string }) {
  const firestore = useFirestore();
  const router = useRouter();
  const { toast } = useToast();

  const [isScannerOpen, setIsScannerOpen] = useState(false);
  const [hasCameraPermission, setHasCameraPermission] = useState<boolean | null>(null);
  const [scannerContext, setScannerContext] = useState<{ index: number } | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const voucherRef = useMemoFirebase(() => {
    if (!firestore || !voucherId) return null;
    return doc(firestore, "outbound_vouchers", voucherId);
  }, [firestore, voucherId]);

  const { data: voucher, loading: loadingVoucher, error } = useDoc<OutboundVoucher>(voucherRef);

  const form = useForm<PickingFormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      items: [],
    },
  });

  const { fields } = useFieldArray({
    control: form.control,
    name: "items",
  });
  
  const watchedItems = form.watch("items");
  
  useEffect(() => {
    if (voucher) {
      form.reset({
        items: voucher.items?.map(item => ({
          id: item.id,
          managementType: item.managementType || 'Batch',
          issuedQuantity: item.issuedQuantity || 0,
          actualSerial: item.actualSerial || "",
        })) || [],
      });
    }
  }, [voucher, form]);

  const handleOpenScanner = (index: number) => {
    setScannerContext({ index });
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
  
                if (code && code.data && scannerContext !== null) {
                  form.setValue(`items.${scannerContext.index}.actualSerial`, code.data);
                  toast({ title: 'Quét thành công!', description: `Đã nhập serial: ${code.data}` });
                  setIsScannerOpen(false);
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
  }, [isScannerOpen, scannerContext, form, toast]);


  const onSubmit = async (data: PickingFormValues) => {
    if (!voucher || !firestore || !voucherRef) return;

    const updatedItems = voucher.items?.map(originalItem => {
      const formItem = data.items.find(i => i.id === originalItem.id);
      return formItem ? { 
        ...originalItem, 
        issuedQuantity: formItem.issuedQuantity, 
        actualSerial: formItem.actualSerial || '' 
      } : originalItem;
    });

    const isFullyPicked = updatedItems?.every(item => item.issuedQuantity === item.requestedQuantity);
    const newStatus = isFullyPicked ? 'Chờ xuất' : 'Đang soạn hàng';
    const newStep = isFullyPicked ? 4 : 3;
    
    await updateDoc(voucherRef, {
      items: updatedItems,
      status: newStatus,
      step: newStep,
    });
    
    toast({
      title: "Thành công",
      description: `Đã cập nhật phiếu soạn hàng. Trạng thái mới: ${newStatus}`,
    });
    router.push('/picking');
  };

  if (loadingVoucher) {
    return <div className="flex justify-center items-center h-full"><Loader2 className="h-8 w-8 animate-spin" /></div>;
  }

  if (error) {
    return <div className="text-red-500 text-center">Lỗi: {error.message}</div>;
  }

  if (!voucher) {
    return (
        <div className="text-center">
            <p>Không tìm thấy phiếu xuất kho.</p>
            <Button onClick={() => router.push('/picking')}>Trở về danh sách</Button>
        </div>
    );
  }
  
  return (
    <div className="space-y-4">
      <PageHeader
        title={`Soạn hàng cho Phiếu xuất: ${voucher.id}`}
        description={`Căn cứ YCVT: ${voucher.materialRequestId} | Bộ phận: ${voucher.department}`}
        breadcrumbs={<Breadcrumbs isDetail={true} />}
      >
        <Button variant="outline" onClick={() => router.push('/picking')}>
          <ArrowLeft className="mr-2 h-4 w-4" />
          Trở về Danh sách
        </Button>
      </PageHeader>
      
       <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Danh sách vật tư cần lấy</CardTitle>
              <CardDescription>Kiểm tra thông tin và ghi nhận số lượng/serial thực tế lấy từ kho.</CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Vật tư</TableHead>
                    <TableHead>Vị trí gợi ý</TableHead>
                    <TableHead className="text-right">SL Yêu cầu</TableHead>
                    <TableHead className="w-[120px]">SL Lấy</TableHead>
                    <TableHead className="w-[250px]">Serial thực tế</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {fields.map((field, index) => {
                    const originalItem = voucher.items?.[index];
                    if (!originalItem) return null;
                    const itemManagementType = watchedItems[index]?.managementType;

                    return (
                      <TableRow key={field.id}>
                        <TableCell>
                          <p className="font-medium">{originalItem.materialName}</p>
                          <p className="text-xs text-muted-foreground">{originalItem.materialCode}</p>
                        </TableCell>
                        <TableCell className="font-semibold text-primary">{originalItem.pickLocationSuggestion}</TableCell>
                        <TableCell className="text-right font-medium">{originalItem.requestedQuantity} {originalItem.unit}</TableCell>
                        <TableCell>
                          <FormField
                            control={form.control}
                            name={`items.${index}.issuedQuantity`}
                            render={({ field }) => (
                              <FormItem>
                                <FormControl>
                                  <Input type="number" {...field} className="text-right" disabled={itemManagementType === 'Serial'}/>
                                </FormControl>
                              </FormItem>
                            )}
                          />
                        </TableCell>
                        <TableCell>
                           <FormField
                            control={form.control}
                            name={`items.${index}.actualSerial`}
                            render={({ field }) => (
                              <FormItem>
                                <FormControl>
                                   <div className="relative">
                                      <Input {...field} placeholder="Quét hoặc nhập..." className="pl-8"/>
                                      <Button type="button" variant="ghost" size="icon" className="absolute left-1 top-1/2 -translate-y-1/2 h-8 w-8 text-muted-foreground hover:text-primary" onClick={() => handleOpenScanner(index)}>
                                        <ScanLine className="h-5 w-5" />
                                      </Button>
                                   </div>
                                </FormControl>
                              </FormItem>
                            )}
                          />
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
          
           <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => router.push('/picking')}>Hủy</Button>
            <Button type="submit">
              <Save className="mr-2 h-4 w-4"/>
              Lưu & Hoàn tất soạn hàng
            </Button>
          </div>
        </form>
      </Form>
      <Dialog open={isScannerOpen} onOpenChange={setIsScannerOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Quét mã Serial</DialogTitle>
            <DialogDescription>
              Hướng camera vào mã vạch hoặc mã QR trên vật tư.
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


function PickingList() {
  const firestore = useFirestore();
  const router = useRouter();
  const { toast } = useToast();

  const vouchersCollection = useMemoFirebase(() => {
    if (!firestore) return null;
    return collection(firestore, "outbound_vouchers");
  }, [firestore]);
  const { data: vouchers, loading } = useCollection<OutboundVoucher>(vouchersCollection);

  const [searchQuery, setSearchQuery] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;
  
  const [isScannerOpen, setIsScannerOpen] = useState(false);
  const [hasCameraPermission, setHasCameraPermission] = useState<boolean | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);


  const handleSearchById = useCallback((idToSearch: string) => {
    if (!idToSearch || !vouchers) return;
    const foundVoucher = vouchers.find(v => v.id.toLowerCase() === idToSearch.toLowerCase());
    if (foundVoucher && ['Đang soạn hàng', 'Chờ xuất'].includes(foundVoucher.status)) {
        router.push(`/picking?voucherId=${foundVoucher.id}`);
    } else {
        toast({
            variant: "destructive",
            title: "Không tìm thấy",
            description: `Không tìm thấy phiếu xuất kho chờ soạn hàng với mã "${idToSearch}".`
        });
    }
  }, [vouchers, router, toast]);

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
                  toast({ title: 'Quét thành công!', description: `Đã nhập mã: ${code.data}` });
                  handleSearchById(code.data);
                  setIsScannerOpen(false);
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
  }, [isScannerOpen, toast, handleSearchById]);

  const pendingVouchers = useMemo(() => {
    if (!vouchers) return [];
    const searchLower = searchQuery.toLowerCase();
    return vouchers.filter(v =>
      (v.status === 'Đang soạn hàng' || v.status === 'Chờ xuất') &&
      (!searchQuery || v.id.toLowerCase().includes(searchLower) || v.department.toLowerCase().includes(searchLower))
    );
  }, [vouchers, searchQuery]);

  const totalPages = Math.ceil(pendingVouchers.length / itemsPerPage);
  const paginatedVouchers = pendingVouchers.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );
  const startItem = (currentPage - 1) * itemsPerPage + 1;
  const endItem = Math.min(currentPage * itemsPerPage, pendingVouchers.length);

  const getStatusBadgeClass = (status: OutboundVoucher["status"]) => {
    switch (status) {
      case "Chờ xuất":
        return "bg-yellow-100 text-yellow-800";
      case "Đang soạn hàng":
        return "bg-blue-100 text-blue-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  return (
    <div className="space-y-4">
      <PageHeader
        title="Soạn hàng (Picking)"
        breadcrumbs={<Breadcrumbs isDetail={false} />}
        description="Danh sách các phiếu xuất kho cần được soạn hàng."
      />
      <Card>
        <CardHeader>
          <CardTitle>Phiếu chờ soạn hàng</CardTitle>
          <CardDescription>Tìm kiếm phiếu xuất hoặc chọn từ danh sách bên dưới để bắt đầu soạn hàng.</CardDescription>
          <div className="flex w-full max-w-lg items-center space-x-2 pt-4">
              <div className="relative flex-grow">
                  <Button variant="ghost" size="icon" className="absolute left-1 top-1/2 -translate-y-1/2 h-8 w-8 text-muted-foreground hover:text-primary" onClick={() => setIsScannerOpen(true)}>
                      <ScanLine className="h-5 w-5" />
                  </Button>
                  <Input
                      placeholder="Quét hoặc nhập mã phiếu xuất..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      onKeyDown={(e) => e.key === 'Enter' && handleSearchById(searchQuery)}
                      className="pl-10"
                  />
              </div>
              <Button onClick={() => handleSearchById(searchQuery)} disabled={!searchQuery}>
                  <PackageSearch className="mr-2 h-4 w-4" />
                  Tìm phiếu
              </Button>
          </div>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>SỐ PHIẾU</TableHead>
                <TableHead>BỘ PHẬN</TableHead>
                <TableHead>NGÀY XUẤT</TableHead>
                <TableHead>TRẠNG THÁI</TableHead>
                <TableHead className="w-[150px]">THAO TÁC</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell colSpan={5} className="h-24 text-center">Đang tải...</TableCell>
                </TableRow>
              ) : paginatedVouchers.length > 0 ? (
                paginatedVouchers.map(voucher => (
                  <TableRow key={voucher.id}>
                    <TableCell className="font-medium">{voucher.id}</TableCell>
                    <TableCell>{voucher.department}</TableCell>
                    <TableCell>{format(new Date(voucher.issueDate), "dd/MM/yyyy")}</TableCell>
                    <TableCell>
                      <Badge variant="outline" className={cn("font-semibold", getStatusBadgeClass(voucher.status))}>
                        {voucher.status}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <Button asChild>
                        <Link href={`/picking?voucherId=${voucher.id}`}>
                          <PackageSearch className="mr-2 h-4 w-4"/> Soạn hàng
                        </Link>
                      </Button>
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={5} className="h-24 text-center text-muted-foreground">
                    Không có phiếu nào cần soạn hàng.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
         <CardFooter className="flex items-center justify-between pt-4">
          <div className="text-sm text-muted-foreground">
            Hiển thị {pendingVouchers.length > 0 ? startItem : 0}-{endItem} trên {pendingVouchers.length} bản ghi
          </div>
          <div className="flex items-center space-x-1">
            <Button
              variant="outline"
              size="icon"
              className="h-8 w-8"
              onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
              disabled={currentPage === 1}
            >
              <ChevronLeft className="h-4 w-4" />
            </Button>
            {Array.from({ length: totalPages }, (_, i) => i + 1).map(
              (page) => (
                <Button
                  key={page}
                  variant={currentPage === page ? "default" : "outline"}
                  size="icon"
                  className="h-8 w-8"
                  onClick={() => setCurrentPage(page)}
                >
                  {page}
                </Button>
              )
            )}
            <Button
              variant="outline"
              size="icon"
              className="h-8 w-8"
              onClick={() =>
                setCurrentPage((p) => Math.min(totalPages, p + 1))
              }
              disabled={currentPage === totalPages}
            >
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </CardFooter>
      </Card>
      <Dialog open={isScannerOpen} onOpenChange={setIsScannerOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Quét mã phiếu xuất</DialogTitle>
            <DialogDescription>
              Hướng camera vào mã vạch hoặc mã QR trên phiếu xuất kho.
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


export function PickingClient() {
    const searchParams = useSearchParams();
    const voucherId = searchParams.get('voucherId');
    
    if (voucherId) {
        return <PickingDetail voucherId={voucherId} />;
    }
    
    return <PickingList />;
}

  