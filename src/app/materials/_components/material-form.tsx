
"use client";

import * as React from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import * as z from "zod";
import { Globe, Pencil, QrCode, Save, Loader2, Search } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";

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
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Textarea } from "@/components/ui/textarea";
import type { Material, MasterDataItem } from "@/lib/types";
import { DialogFooter } from "@/components/ui/dialog";
import { Checkbox } from "@/components/ui/checkbox";
import { useToast } from "@/hooks/use-toast";
import { ScrollArea } from "@/components/ui/scroll-area";
import { cn } from "@/lib/utils";

const formSchema = z.object({
  evnCode: z.string().optional(),
  code: z.string().min(1, "Mã nội bộ là bắt buộc."),
  name: z.string().min(2, "Tên vật tư/hàng hóa (Tiếng Việt) phải có ít nhất 2 ký tự."),
  nameEn: z.string().optional(),
  partNo: z.string().min(1, "Part Number không được để trống."),
  unit: z.string({ required_error: "Vui lòng chọn đơn vị tính." }),
  status: z.enum(["Mới", "Cũ nhưng dùng được", "Hư hỏng", "Hư hỏng không thể sửa chữa", "Thanh lý", "Chờ định danh"], { required_error: "Vui lòng chọn trạng thái vật tư." }),
  manufacturer: z.string().optional(),
  origin: z.string().optional(),
  minStock: z.coerce.number().optional(),
  maxStock: z.coerce.number().optional(),
  isSerial: z.boolean().default(false),
  description: z.string().optional(),
  technicalSpecs: z
    .array(
      z.object({
        property: z.string(),
        value: z.string(),
      })
    )
    .optional(),
  linkedMaterialId: z.string().optional(),
});

export type MaterialFormValues = z.infer<typeof formSchema>;

type MaterialFormProps = {
  material: Material | null;
  allMaterials?: Material[];
  onSubmit: (values: MaterialFormValues) => void;
  onCancel: () => void;
  viewMode: boolean;
  units: MasterDataItem[];
  materialStatuses: MasterDataItem[];
  countries: MasterDataItem[];
};

const FormSectionHeader = ({
  title,
  children,
}: {
  title: string;
  children?: React.ReactNode;
}) => (
  <div className="flex justify-between items-center bg-muted/70 px-4 py-2 rounded-t-md border-b">
    <h3 className="text-sm font-semibold text-foreground">{title}</h3>
    {children}
  </div>
);

export function MaterialForm({
  material,
  allMaterials,
  onSubmit,
  onCancel,
  viewMode,
  units,
  materialStatuses,
  countries,
}: MaterialFormProps) {
  const { toast } = useToast();
  const [isGeneratingCode, setIsGeneratingCode] = React.useState(false);
  const isPendingIdentification = material?.status === 'Chờ định danh';
  const [searchTerm, setSearchTerm] = React.useState(
    isPendingIdentification && !viewMode && material ? material.name : ""
  );
  
  const form = useForm<MaterialFormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: material
      ? {
          ...material,
          isSerial: material.managementType === "Serial",
          minStock: material.minStock ?? undefined,
          maxStock: material.maxStock ?? undefined,
          description: material.description ?? "",
          code: material.status === 'Chờ định danh' ? material.originalMaterialCode || "" : material.code,
          evnCode: material.evnCode === 'Chờ cấp' ? '' : material.evnCode,
        }
      : {
          evnCode: "",
          isSerial: false,
          technicalSpecs: [],
          description: "",
          name: "",
          nameEn: "",
          code: "",
          partNo: "",
          unit: "",
          status: "Mới",
          manufacturer: "",
          origin: "",
        },
  });

  const suggestions = React.useMemo(() => {
    if (!searchTerm || !allMaterials) return [];
    const lowercasedFilter = searchTerm.toLowerCase();
    return allMaterials.filter(m =>
      m.status !== 'Chờ định danh' &&
      (m.name.toLowerCase().includes(lowercasedFilter) ||
      m.code.toLowerCase().includes(lowercasedFilter) ||
      (m.partNo && m.partNo.toLowerCase().includes(lowercasedFilter)))
    ).slice(0, 10);
  }, [searchTerm, allMaterials]);

  const handleLinkMaterial = React.useCallback((linkedMaterial: Material) => {
    form.reset({
        ...form.getValues(),
        ...linkedMaterial,
        evnCode: linkedMaterial.evnCode === 'Chờ cấp' ? '' : linkedMaterial.evnCode,
        isSerial: linkedMaterial.managementType === 'Serial',
        linkedMaterialId: linkedMaterial.id,
    });
    setSearchTerm('');
    toast({ title: 'Đã chọn vật tư/hàng hóa', description: `Sẽ liên kết với "${linkedMaterial.name}". Nhấn "Lưu dữ liệu" để xác nhận.`});
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [form, toast]);
  
  React.useEffect(() => {
      if (isPendingIdentification && !viewMode && allMaterials && material?.originalMaterialCode) {
          const match = allMaterials.find(m => m.code === material.originalMaterialCode);
          if (match) {
              handleLinkMaterial(match);
              toast({ title: 'Tự động liên kết', description: `Đã tìm thấy vật tư/hàng hóa có sẵn với mã "${match.code}".` });
          }
      }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isPendingIdentification, viewMode, allMaterials, material?.originalMaterialCode, handleLinkMaterial]);


  const handleGenerateEvnCode = () => {
    setIsGeneratingCode(true);

    setTimeout(() => {
      const generateRandomString = (length: number, chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789') => {
          let result = '';
          const charactersLength = chars.length;
          for (let i = 0; i < length; i++) {
              result += chars.charAt(Math.floor(Math.random() * charactersLength));
          }
          return result;
      }

      const countryCodes = ['VIE', 'JPN', 'GER', 'USA', 'CHN', 'KOR'];

      const n1 = generateRandomString(1);
      const n2 = generateRandomString(2);
      const n3 = generateRandomString(2);
      const n4 = generateRandomString(3);
      const n5 = countryCodes[Math.floor(Math.random() * countryCodes.length)];
      const n6 = generateRandomString(2);
      const n7 = '000'; // Default quality code for "Mới" (New)

      const newCode = `${n1}.${n2}.${n3}.${n4}.${n5}.${n6}.${n7}`;
      form.setValue('evnCode', newCode);
      setIsGeneratingCode(false);
    }, 2000);
  };

  return (
    <Form {...form}>
      <form
        onSubmit={form.handleSubmit(onSubmit)}
        className="space-y-6 pt-4 max-h-[70vh] overflow-y-auto -mr-6"
      >
        <div className="pr-6">
          {isPendingIdentification && !viewMode && (
              <Alert className="mb-6 border-amber-500/50 bg-amber-50 text-amber-900 [&>svg]:text-amber-600">
                  <Pencil className="h-4 w-4" />
                  <AlertTitle className="font-bold">Vật tư/Hàng hóa chờ định danh</AlertTitle>
                  <AlertDescription>
                      Vật tư/hàng hóa này được đề xuất từ một yêu cầu mua sắm. Vui lòng kiểm tra, bổ sung các thông tin chi tiết và xin cấp mã EVN chính thức. Sau khi hoàn tất, hãy chuyển trạng thái sang "Mới".
                  </AlertDescription>
              </Alert>
          )}

          {isPendingIdentification && !viewMode && (
            <div className="space-y-4 rounded-md border border-amber-500/50 bg-amber-50 p-4 mb-6">
              <h3 className="text-sm font-semibold text-amber-900">Liên kết với Vật tư/Hàng hóa có sẵn</h3>
              <p className="text-sm text-amber-800">
                Vật tư/hàng hóa "{material?.name}" đang chờ định danh. Nếu nó đã tồn tại trong hệ thống, bạn có thể tìm theo tên, mã VT/HH, hoặc part number để liên kết.
              </p>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Tìm tên, mã VT/HH, part no..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
              {suggestions.length > 0 && (
                <ScrollArea className="h-32 border rounded-md bg-background">
                  {suggestions.map(s => (
                    <div key={s.id} onClick={() => handleLinkMaterial(s)} className="p-2 hover:bg-accent cursor-pointer border-b">
                      <p className="font-semibold">{s.name}</p>
                      <p className="text-xs text-muted-foreground">{s.code} / {s.partNo}</p>
                    </div>
                  ))}
                </ScrollArea>
              )}
            </div>
          )}

          {/* THÔNG TIN ĐỊNH DANH */}
          <div className="space-y-4">
            <FormSectionHeader title="THÔNG TIN ĐỊNH DANH">
              {viewMode && (
                <Button
                  type="button"
                  variant="link"
                  size="sm"
                  className="text-sm p-0 h-auto"
                >
                  Soạn thảo
                </Button>
              )}
            </FormSectionHeader>

            <div className="grid grid-cols-2 gap-x-6 gap-y-4">
              <FormField
                control={form.control}
                name="evnCode"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Mã vật tư/hàng hóa (EVN eCat)</FormLabel>
                    <div className="flex gap-2">
                      <FormControl>
                        <Input {...field} disabled={viewMode || isGeneratingCode} />
                      </FormControl>
                      {!viewMode && (
                        <Button type="button" onClick={handleGenerateEvnCode} disabled={isGeneratingCode || !!field.value}>
                          {isGeneratingCode ? (
                              <>
                                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                  Đang tạo...
                              </>
                          ) : (
                              <>
                                  <Globe className="mr-2" /> Xin cấp mã
                              </>
                          )}
                        </Button>
                      )}
                    </div>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="code"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Mã nội bộ (PhuMyTPC)</FormLabel>
                    <div className="relative">
                      <FormControl>
                        <Input {...field} disabled={viewMode} />
                      </FormControl>
                      {viewMode && (
                        <Pencil className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                      )}
                    </div>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <div className="col-span-2">
                <FormField
                  control={form.control}
                  name="name"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Tên vật tư/hàng hóa (Tiếng Việt)</FormLabel>
                      <FormControl>
                        <Input
                          placeholder="Vd: Mỡ hàn Amtech 100g"
                          {...field}
                          disabled={viewMode}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
              <div className="col-span-2">
                <FormField
                  control={form.control}
                  name="nameEn"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Tên vật tư/hàng hóa (Tiếng Anh)</FormLabel>
                      <FormControl>
                        <Input
                          placeholder="Vd: Amtech Solder Paste 100g"
                          {...field}
                          disabled={viewMode}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
            </div>
          </div>

          {/* THÔNG SỐ & QUẢN LÝ */}
          <div className="space-y-4">
            <FormSectionHeader title="THÔNG SỐ & QUẢN LÝ" />
            <div className="grid grid-cols-2 gap-x-6 gap-y-4">
              <FormField
                control={form.control}
                name="partNo"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Part Number</FormLabel>
                    <FormControl>
                      <Input
                        placeholder="Vd: NC-559-ASM"
                        {...field}
                        disabled={viewMode}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="unit"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Đơn vị tính</FormLabel>
                    <Select
                      onValueChange={field.onChange}
                      defaultValue={field.value}
                      disabled={viewMode}
                    >
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Chọn đơn vị" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {units.map(unit => <SelectItem key={unit.id} value={unit.name}>{unit.name}</SelectItem>)}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
               <FormField
                control={form.control}
                name="status"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Trạng thái</FormLabel>
                    <Select
                      onValueChange={field.onChange}
                      defaultValue={field.value}
                      disabled={viewMode}
                    >
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Chọn trạng thái" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {materialStatuses.map(status => <SelectItem key={status.id} value={status.name}>{status.name}</SelectItem>)}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="manufacturer"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Nhà sản xuất</FormLabel>
                    <FormControl>
                      <Input
                        placeholder="Vd: AMTECH Inc."
                        {...field}
                        disabled={viewMode}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="origin"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Xuất xứ</FormLabel>
                     <Select
                      onValueChange={field.onChange}
                      defaultValue={field.value}
                      disabled={viewMode}
                    >
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Chọn xuất xứ" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {countries.map(country => <SelectItem key={country.id} value={country.name}>{country.name}</SelectItem>)}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="minStock"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Tồn kho Tối thiểu</FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        placeholder="10"
                        {...field}
                        disabled={viewMode}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="maxStock"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Tồn kho Tối đa</FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        placeholder="200"
                        {...field}
                        disabled={viewMode}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            <FormField
              control={form.control}
              name="isSerial"
              render={({ field }) => (
                <FormItem className="flex flex-row items-center space-x-3 space-y-0">
                  <FormControl>
                    <Checkbox
                      checked={field.value}
                      onCheckedChange={field.onChange}
                      disabled={viewMode}
                    />
                  </FormControl>
                  <FormLabel className="font-normal mb-0 mt-0!">
                    Quản lý theo Serial/IMEI
                  </FormLabel>
                </FormItem>
              )}
            />
          </div>

          {/* THÔNG SỐ KỸ THUẬT */}
          <div className="space-y-4">
            <FormSectionHeader title="THÔNG SỐ KỸ THUẬT" />
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="bg-muted">THUỘC TÍNH</TableHead>
                  <TableHead className="bg-muted">GIÁ TRỊ</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {(form.getValues("technicalSpecs") || []).map((spec, index) => (
                  <TableRow key={index}>
                    <TableCell>{spec.property}</TableCell>
                    <TableCell>{spec.value}</TableCell>
                  </TableRow>
                ))}
                {(form.getValues("technicalSpecs") || []).length === 0 && (
                   <TableRow>
                      <TableCell colSpan={2} className="text-center text-muted-foreground">Không có thông số kỹ thuật.</TableCell>
                   </TableRow>
                )}
              </TableBody>
            </Table>
          </div>

          <FormField
            control={form.control}
            name="description"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Ghi chú</FormLabel>
                <FormControl>
                  <Textarea
                    placeholder="Ghi chú chi tiết..."
                    className="min-h-[100px]"
                    {...field}
                    disabled={viewMode}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <DialogFooter className="!justify-start items-center pt-6 sticky bottom-0 bg-background py-4">
            <Button type="button" variant="outline" disabled={viewMode}>
              <QrCode className="mr-2" /> In Tem QR
            </Button>
            <div className="flex-grow" />
            <Button type="button" variant="outline" onClick={onCancel}>
              Đóng
            </Button>
            {!viewMode && (
              <Button type="submit">
                <Save className="mr-2" /> Lưu dữ liệu
              </Button>
            )}
          </DialogFooter>
        </div>
      </form>
    </Form>
  );
}
