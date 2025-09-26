import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Switch, useLocation } from "wouter";
import { 
  Sidebar, 
  SidebarContent, 
  SidebarGroup, 
  SidebarGroupContent, 
  SidebarGroupLabel, 
  SidebarMenu, 
  SidebarMenuButton, 
  SidebarMenuItem, 
  SidebarProvider, 
  SidebarTrigger 
} from "@/components/ui/sidebar";
import { useTheme } from "@/components/theme-provider";
import { 
  LayoutDashboard, 
  Package, 
  FileText, 
  Users, 
  Calculator, 
  Settings, 
  Download, 
  Sun, 
  Moon,
  Menu
} from "lucide-react";
import { Dashboard } from "./dashboard";
import { PartsManagement } from "./parts-management";
import { OrdersManagement } from "./orders-management";
import { UserManagement } from "./user-management";
import { SettingsComponent } from "./settings";
import { useAppStore } from "@/lib/store";

// Navigation items
const navItems = [
  {
    title: "Dashboard",
    url: "/",
    icon: LayoutDashboard,
    component: Dashboard,
  },
  {
    title: "Aufträge",
    url: "/orders",
    icon: FileText,
    component: OrdersManagement,
  },
  {
    title: "Bauteile",
    url: "/parts",
    icon: Package,
    component: PartsManagement,
  },
  {
    title: "Benutzer",
    url: "/users",
    icon: Users,
    component: UserManagement,
  },
  {
    title: "Einstellungen",
    url: "/settings",
    icon: Settings,
    component: SettingsComponent,
  },
];

function AppSidebar() {
  const [location, setLocation] = useLocation();
  const { currentUser } = useAppStore();

  return (
    <Sidebar data-testid="app-sidebar">
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Navigation</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {navItems.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton 
                    asChild
                    isActive={location === item.url}
                    data-testid={`nav-${item.title.toLowerCase().replace(/\s+/g, '-')}`}
                  >
                    <button onClick={() => setLocation(item.url)}>
                      <item.icon className="h-4 w-4" />
                      <span>{item.title}</span>
                    </button>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        {currentUser && (
          <SidebarGroup>
            <SidebarGroupLabel>Benutzer</SidebarGroupLabel>
            <SidebarGroupContent>
              <div className="px-2 py-1 text-sm">
                <div className="font-medium" data-testid="sidebar-user-name">
                  {currentUser.name}
                </div>
                <div className="text-xs text-muted-foreground" data-testid="sidebar-user-role">
                  {currentUser.role}
                </div>
              </div>
            </SidebarGroupContent>
          </SidebarGroup>
        )}
      </SidebarContent>
    </Sidebar>
  );
}

function ThemeToggle() {
  const { theme, setTheme } = useTheme();

  return (
    <Button
      variant="ghost"
      size="icon"
      onClick={() => setTheme(theme === "light" ? "dark" : "light")}
      data-testid="button-theme-toggle"
    >
      <Sun className="h-4 w-4 rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
      <Moon className="absolute h-4 w-4 rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
      <span className="sr-only">Toggle theme</span>
    </Button>
  );
}

function AppContent() {
  const [location] = useLocation();
  
  const currentItem = navItems.find(item => item.url === location) || navItems[0];
  const Component = currentItem.component;

  return <Component />;
}

export function AppShell() {
  const style = {
    "--sidebar-width": "16rem",
    "--sidebar-width-icon": "3rem",
  };

  return (
    <SidebarProvider style={style as React.CSSProperties}>
      <div className="flex h-screen w-full" data-testid="app-shell">
        <AppSidebar />
        <div className="flex flex-col flex-1 overflow-hidden">
          <header className="flex items-center justify-between p-4 border-b bg-background" data-testid="app-header">
            <div className="flex items-center space-x-4">
              <SidebarTrigger data-testid="button-sidebar-toggle">
                <Menu className="h-4 w-4" />
              </SidebarTrigger>
              <h1 className="text-xl font-bold" data-testid="app-title">
                3D Druck Betriebssoftware
              </h1>
            </div>
            <ThemeToggle />
          </header>
          <main className="flex-1 overflow-auto p-6" data-testid="app-main">
            <AppContent />
          </main>
        </div>
      </div>
    </SidebarProvider>
  );
}