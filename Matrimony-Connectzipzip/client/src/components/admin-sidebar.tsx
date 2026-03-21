import { useLocation } from "wouter";
import {
  Sidebar, SidebarContent, SidebarHeader, SidebarFooter,
  SidebarMenu, SidebarMenuItem, SidebarMenuButton,
  SidebarGroup, SidebarGroupContent, SidebarGroupLabel,
} from "@/components/ui/sidebar";
import { LayoutDashboard, Users, Flag, Bell, LogOut, Settings } from "lucide-react";
import { useAuth } from "@/lib/auth";
import logoPath from "@assets/24_Manai_Telugu_Chettiar_Matrimony_logos_1773042667859.png";

const adminNavItems = [
  { href: "/admin/dashboard", icon: LayoutDashboard, label: "Dashboard" },
  { href: "/admin/users", icon: Users, label: "Users" },
  { href: "/admin/reports", icon: Flag, label: "Reports" },
  { href: "/admin/notifications", icon: Bell, label: "Notifications" },
  { href: "/admin/settings", icon: Settings, label: "Settings" },
];

export function AdminSidebar() {
  const [location, navigate] = useLocation();
  const { logout } = useAuth();

  const handleLogout = async () => {
    await logout();
    navigate("/admin/login");
  };

  return (
    <Sidebar>
      <SidebarHeader className="p-4 border-b" style={{ borderColor: "hsl(0, 45%, 14%)" }}>
        <div className="flex items-center gap-2.5">
          <img src={logoPath} alt="Logo" className="h-8 w-8 object-contain flex-shrink-0" />
          <div>
            <span className="font-bold text-xs block" style={{ color: "hsl(43, 85%, 55%)" }}>Admin Panel</span>
            <p className="text-xs leading-tight" style={{ color: "hsl(43, 50%, 45%)" }}>24 Manai TC Matrimony</p>
          </div>
        </div>
      </SidebarHeader>

      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel style={{ color: "hsl(43, 50%, 45%)" }}>Administration</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {adminNavItems.map(item => {
                const isActive = location === item.href || location.startsWith(item.href + "/");
                return (
                  <SidebarMenuItem key={item.href}>
                    <SidebarMenuButton
                      asChild
                      isActive={isActive}
                      data-testid={`admin-nav-${item.label.toLowerCase()}`}
                    >
                      <button onClick={() => navigate(item.href)} className="flex items-center gap-2 w-full">
                        <item.icon className="w-4 h-4" />
                        <span>{item.label}</span>
                      </button>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                );
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter className="p-3 border-t" style={{ borderColor: "hsl(0, 45%, 14%)" }}>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton asChild>
              <button onClick={handleLogout} className="flex items-center gap-2 w-full text-destructive" data-testid="button-admin-logout">
                <LogOut className="w-4 h-4" />
                <span>Log Out</span>
              </button>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
    </Sidebar>
  );
}
