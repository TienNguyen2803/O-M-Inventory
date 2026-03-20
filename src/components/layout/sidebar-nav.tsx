"use client";

import {
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarContent,
} from "@/components/ui/sidebar";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { navItems } from "./nav-items";

export function SidebarNav() {
  const pathname = usePathname();

  return (
    <SidebarContent className="pt-2">
      <Accordion
        type="multiple"
        defaultValue={navItems.map((g) => g.group)}
        className="w-full space-y-1"
      >
        {navItems.map((group) => (
          <AccordionItem
            value={group.group}
            key={group.group}
            className="border-none"
          >
            <AccordionTrigger className="py-1 px-2 text-xs font-semibold text-sidebar-foreground/70 hover:no-underline hover:bg-sidebar-accent rounded-md [&[data-state=open]>svg]:text-sidebar-foreground/90">
              <div className="group-data-[collapsible=icon]:hidden">
                {group.group}
              </div>
            </AccordionTrigger>
            <AccordionContent className="pt-1 pb-0 pl-2">
              <SidebarMenu>
                {group.items.map((item) => (
                  <SidebarMenuItem key={item.label}>
                    <SidebarMenuButton
                      asChild
                      isActive={pathname === item.href}
                      className="justify-start"
                      tooltip={item.label}
                    >
                      <Link href={item.href}>
                        <item.icon className="h-4 w-4" />
                        <span className="group-data-[collapsible=icon]:hidden">
                          {item.label}
                        </span>
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                ))}
              </SidebarMenu>
            </AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
    </SidebarContent>
  );
}
