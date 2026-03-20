"use client";

import * as React from "react"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { PlaceHolderImages } from "@/lib/placeholder-images";
import { SidebarTrigger } from "@/components/ui/sidebar";
import { Bell, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { CommandMenu } from "../command-menu";

const notifications = [
    { id: 1, title: "Yêu cầu vật tư #YCVT-2025-026", description: "Cần được bạn phê duyệt." },
    { id: 2, title: "Vật tư sắp hết hạn", description: "Mã VT PM-CHEM-OIL-006 còn 5 ngày." },
    { id: 3, title: "Tồn kho dưới mức tối thiểu", description: "Mã VT PM-ELEC-GT-001 đã dưới mức min." },
    { id: 4, title: "Phiếu nhập kho #PNK-2025-015", description: "Đã hoàn thành kiểm tra KCS." },
    { id: 5, title: "Yêu cầu kiểm kê đột xuất", description: "Từ Ban Giám đốc cho Khu A." },
];


export function AppHeader() {
  const userAvatar = PlaceHolderImages.find((p) => p.id === "user-avatar");
  const [openCommandMenu, setOpenCommandMenu] = React.useState(false);

  React.useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (e.key === "k" && (e.metaKey || e.ctrlKey)) {
        e.preventDefault()
        setOpenCommandMenu((open) => !open)
      }
    }
    document.addEventListener("keydown", down)
    return () => document.removeEventListener("keydown", down)
  }, [])

  return (
    <header className="flex h-16 shrink-0 items-center border-b bg-card sticky top-0 z-20">
      <div className="flex w-full items-center justify-between px-4 md:px-6">
        <div className="flex items-center gap-4">
          <SidebarTrigger />
          
          <img
              src="https://solutions.viettel.vn/storage/logo3.png"
              alt="Viettel Solutions Logo"
              width={77}
              height={30}
          />
          
          <div className="hidden h-8 items-center gap-4 md:flex">
              <div className="h-full border-l border-border/70" />
              <div>
                  <h1 className="text-base font-semibold tracking-tight">Hệ Thống Quản Lý Kho Thông Minh</h1>
                  <p className="text-xs text-muted-foreground">Smart Warehouse Management System</p>
              </div>
          </div>
        </div>
        
        <div className="flex items-center gap-4">
           <Button variant="outline" className="h-9 w-9 p-0 md:w-auto md:px-3 md:py-2" onClick={() => setOpenCommandMenu(true)}>
                <Search className="h-4 w-4 md:mr-2" />
                <span className="hidden md:inline-block">Tìm kiếm...</span>
                <kbd className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 hidden h-5 select-none items-center gap-1 rounded border bg-muted px-1.5 font-mono text-[10px] font-medium opacity-100 md:flex">
                  <span className="text-xs">⌘</span>K
                </kbd>
           </Button>
           <CommandMenu open={openCommandMenu} onOpenChange={setOpenCommandMenu} />

           <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="secondary"
                size="icon"
                className="relative h-9 w-9 rounded-full"
              >
                <Bell className="h-5 w-5" />
                <span className="absolute top-0 right-0 flex h-4 w-4 items-center justify-center rounded-full bg-red-600 text-xs font-bold text-white ring-2 ring-card">
                  5
                </span>
                <span className="sr-only">Toggle notifications</span>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-80">
              <DropdownMenuLabel>Thông báo</DropdownMenuLabel>
              <DropdownMenuSeparator />
              {notifications.map((notification) => (
                <DropdownMenuItem key={notification.id} className="flex-col items-start cursor-pointer">
                    <div className="font-semibold">{notification.title}</div>
                    <p className="text-xs text-muted-foreground">{notification.description}</p>
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>

          <div className="hidden flex-col items-end sm:flex">
            <span className="font-semibold text-sm">Nguyễn Văn A</span>
            <span className="text-xs text-muted-foreground">
              Trưởng bộ phận Kho
            </span>
          </div>
          <Avatar className="h-9 w-9">
            <AvatarImage
              src={userAvatar?.imageUrl}
              alt="User"
              data-ai-hint={userAvatar?.imageHint}
            />
            <AvatarFallback>NV</AvatarFallback>
          </Avatar>
        </div>
      </div>
    </header>
  );
}
