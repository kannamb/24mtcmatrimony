import { Switch, Route, useLocation, Redirect } from "wouter";
import { Heart } from "lucide-react";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider, useAuth } from "@/lib/auth";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/app-sidebar";
import { AdminSidebar } from "@/components/admin-sidebar";

// Pages
import Landing from "@/pages/landing";
import Login from "@/pages/login";
import Register from "@/pages/register";
import CreateProfile from "@/pages/create-profile";
import Home from "@/pages/home";
import SearchPage from "@/pages/search";
import ProfileView from "@/pages/profile-view";
import Matches from "@/pages/matches";
import Chat from "@/pages/chat";
import Favourites from "@/pages/favourites";
import Settings from "@/pages/settings";
import Plans from "@/pages/plans";
import AdminLogin from "@/pages/admin/admin-login";
import AdminDashboard from "@/pages/admin/dashboard";
import AdminUsers from "@/pages/admin/users";
import AdminReports from "@/pages/admin/reports";
import AdminNotifications from "@/pages/admin/notifications";
import AdminSettings from "@/pages/admin/settings";
import PrivacyPolicy from "@/pages/privacy-policy";
import TermsOfService from "@/pages/terms-of-service";
import ShippingPolicy from "@/pages/shipping-policy";
import ContactUs from "@/pages/contact";
import CancellationRefunds from "@/pages/cancellation-refunds";
import NotFound from "@/pages/not-found";
// User app layout with sidebar
function UserLayout({ children }: { children: React.ReactNode }) {
  const sidebarStyle = {
    "--sidebar-width": "17rem",
    "--sidebar-width-icon": "3.5rem",
  };

  return (
    <SidebarProvider style={sidebarStyle as React.CSSProperties}>
      <div className="flex h-screen w-full overflow-hidden">
        <AppSidebar />
        <div className="flex flex-col flex-1 min-w-0 overflow-hidden">
          <header className="flex items-center gap-2 px-3 py-2 border-b border-border bg-background/80 backdrop-blur-sm flex-shrink-0">
            <SidebarTrigger data-testid="button-sidebar-toggle" />
            <div className="flex items-center gap-1.5">
              <img src="/logo.png" alt="Logo" className="h-5 w-5 object-contain" />
              <span className="text-sm font-semibold" style={{ color: "hsl(43, 85%, 55%)" }}>24 Manai TC Matrimony</span>
            </div>
          </header>
          <main className="flex-1 overflow-hidden flex flex-col">
            {children}
          </main>
        </div>
      </div>
    </SidebarProvider>
  );
}

// Admin layout with sidebar
function AdminLayout({ children }: { children: React.ReactNode }) {
  const sidebarStyle = {
    "--sidebar-width": "16rem",
    "--sidebar-width-icon": "3.5rem",
  };

  return (
    <SidebarProvider style={sidebarStyle as React.CSSProperties}>
      <div className="flex h-screen w-full overflow-hidden">
        <AdminSidebar />
        <div className="flex flex-col flex-1 min-w-0 overflow-hidden">
          <header className="flex items-center gap-2 px-3 py-2 border-b border-border bg-background/80 flex-shrink-0">
            <SidebarTrigger data-testid="button-admin-sidebar-toggle" />
            <span className="text-sm font-semibold text-foreground">Admin Panel</span>
          </header>
          <main className="flex-1 overflow-hidden flex flex-col">
            {children}
          </main>
        </div>
      </div>
    </SidebarProvider>
  );
}

function ProtectedUserRoute({ component: Component }: { component: React.ComponentType }) {
  const { user, isLoading } = useAuth();
  const [location] = useLocation();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-primary flex items-center justify-center">
            <Heart className="w-5 h-5 text-primary-foreground fill-current" />
          </div>
          <p className="text-sm text-muted-foreground">Loading...</p>
        </div>
      </div>
    );
  }

  if (!user) return <Redirect to="/login" />;
  if (user.role === "admin") return <Redirect to="/admin/dashboard" />;

  return (
    <UserLayout>
      <Component />
    </UserLayout>
  );
}

function ProtectedAdminRoute({ component: Component }: { component: React.ComponentType }) {
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <p className="text-muted-foreground text-sm">Loading...</p>
      </div>
    );
  }

  if (!user || user.role !== "admin") return <Redirect to="/admin/login" />;

  return (
    <AdminLayout>
      <Component />
    </AdminLayout>
  );
}

function Router() {
  return (
    <Switch>
      {/* Public routes */}
      <Route path="/" component={Landing} />
      <Route path="/login" component={Login} />
      <Route path="/register" component={Register} />
      <Route path="/privacy" component={PrivacyPolicy} />
      <Route path="/terms" component={TermsOfService} />
      <Route path="/shipping-policy" component={ShippingPolicy} />
      <Route path="/contact" component={ContactUs} />
      <Route path="/cancellation-refunds" component={CancellationRefunds} />
      <Route path="/admin/login" component={AdminLogin} />

      {/* User routes (protected) */}
      <Route path="/create-profile">
        {() => <ProtectedUserRoute component={CreateProfile} />}
      </Route>
      <Route path="/home">
        {() => <ProtectedUserRoute component={Home} />}
      </Route>
      <Route path="/search">
        {() => <ProtectedUserRoute component={SearchPage} />}
      </Route>
      <Route path="/profile/:id">
        {() => <ProtectedUserRoute component={ProfileView} />}
      </Route>
      <Route path="/matches">
        {() => <ProtectedUserRoute component={Matches} />}
      </Route>
      <Route path="/chat">
        {() => <ProtectedUserRoute component={Chat} />}
      </Route>
      <Route path="/favourites">
        {() => <ProtectedUserRoute component={Favourites} />}
      </Route>
      <Route path="/settings">
        {() => <ProtectedUserRoute component={Settings} />}
      </Route>
      <Route path="/plans">
        {() => <ProtectedUserRoute component={Plans} />}
      </Route>

      {/* Admin routes (protected) */}
      <Route path="/admin/dashboard">
        {() => <ProtectedAdminRoute component={AdminDashboard} />}
      </Route>
      <Route path="/admin/users">
        {() => <ProtectedAdminRoute component={AdminUsers} />}
      </Route>
      <Route path="/admin/reports">
        {() => <ProtectedAdminRoute component={AdminReports} />}
      </Route>
      <Route path="/admin/notifications">
        {() => <ProtectedAdminRoute component={AdminNotifications} />}
      </Route>
      <Route path="/admin/settings">
        {() => <ProtectedAdminRoute component={AdminSettings} />}
      </Route>

      {/* 404 */}
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <AuthProvider>
          <Toaster />
          <Router />
        </AuthProvider>
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
