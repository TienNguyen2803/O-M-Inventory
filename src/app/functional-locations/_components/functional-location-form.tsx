"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import * as z from "zod";
import { Save } from "lucide-react";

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
import { Textarea } from "@/components/ui/textarea";
import type { FunctionalLocation, MasterDataItem } from "@/lib/types";
import { DialogFooter } from "@/components/ui/dialog";

const formSchema = z.object({
  code: z.string().min(1, "Mã vị trí là bắt buộc."),
  name: z.string().min(1, "Tên vị trí là bắt buộc."),
  system: z.string({ required_error: "Vui lòng chọn hệ thống." }),
  subsystem: z.string().optional(),
  description: z.string().optional(),
});

export type FunctionalLocationFormValues = z.infer<typeof formSchema>;

type FunctionalLocationFormProps = {
  location: FunctionalLocation | null;
  onSubmit: (values: FunctionalLocationFormValues) => void;
  onCancel: () => void;
  viewMode: boolean;
  systems: MasterDataItem[];
};

export function FunctionalLocationForm({
  location,
  onSubmit,
  onCancel,
  viewMode,
  systems,
}: FunctionalLocationFormProps) {
  const form = useForm<FunctionalLocationFormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: location
      ? {
          ...location,
        }
      : {
          code: "",
          name: "",
          system: "",
          subsystem: "",
          description: "",
        },
  });

  return (
    <Form {...form}>
      <form
        onSubmit={form.handleSubmit(onSubmit)}
        className="space-y-6 pt-4 max-h-[70vh] overflow-y-auto -mr-6 pr-6"
      >
        <div className="grid grid-cols-2 gap-x-6 gap-y-4">
            <FormField
              control={form.control}
              name="code"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Mã Vị trí</FormLabel>
                  <FormControl>
                    <Input {...field} disabled={viewMode} placeholder="PM1-GT11-GEN-001" />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
             <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Tên Vị trí</FormLabel>
                  <FormControl>
                    <Input {...field} disabled={viewMode} placeholder="Tủ kích từ máy phát GT11"/>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="system"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Hệ thống</FormLabel>
                  <Select onValueChange={field.onChange} defaultValue={field.value} disabled={viewMode}>
                    <FormControl>
                      <SelectTrigger><SelectValue placeholder="Chọn hệ thống" /></SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {systems.map(s => <SelectItem key={s.id} value={s.name}>{s.name}</SelectItem>)}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
             <FormField
              control={form.control}
              name="subsystem"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Hệ thống con (nếu có)</FormLabel>
                  <FormControl>
                    <Input {...field} disabled={viewMode} placeholder="Hệ thống kích từ"/>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <div className="col-span-2">
                 <FormField
                  control={form.control}
                  name="description"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Mô tả</FormLabel>
                      <FormControl>
                        <Textarea {...field} disabled={viewMode} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
            </div>
        </div>
        <DialogFooter className="!justify-end items-center pt-6 sticky bottom-0 bg-background py-4">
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
  );
}
