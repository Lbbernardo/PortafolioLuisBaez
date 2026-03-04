"use client"

import { usePathname } from "next/navigation"
import { SidebarProvider } from "@/components/ui/sidebar"
import { AppSidebar } from "@/components/app-sidebar"

export function LayoutWrapper({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  
  // Routes that should not show the sidebar
  const noSidebarRoutes = ['/auth', '/bber']
  const shouldShowSidebar = !noSidebarRoutes.some(route => pathname.startsWith(route))
  
  if (!shouldShowSidebar) {
    return <>{children}</>
  }
  
  return (
    <SidebarProvider>
      <div className="flex min-h-screen w-full">
        <AppSidebar />
        <main className="flex-1 overflow-auto">{children}</main>
      </div>
    </SidebarProvider>
  )
}
