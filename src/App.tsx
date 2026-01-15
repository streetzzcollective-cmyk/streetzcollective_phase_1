import { useEffect } from "react";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { useAuthStore } from "@/store/authStore";
import { useCartStore } from "@/store/cartStore";
import { useWishlistStore } from "@/store/wishlistStore";
import Index from "./pages/Index";
import NotFound from "./pages/NotFound";
import StreetzWear from "./pages/StreetzWear";
import DezStreetz from "./pages/DezStreetz";
import JanaiLynn from "./pages/JanaiLynn";
import StrzWear from "./pages/StrzWear";
import MyHood from "./pages/MyHood";
import Profile from "./pages/Profile";
import HardwareDivision from "./pages/HardwareDivision";
import StreetzMedia from "./pages/StreetzMedia";
import FutureExpansions from "./pages/FutureExpansions";
import AdminLayout from "./pages/admin/AdminLayout";
import AdminDashboard from "./pages/admin/Dashboard";
import AdminProducts from "./pages/admin/Products";
import AdminOrders from "./pages/admin/Orders";
import AdminCustomers from "./pages/admin/Customers";
import AdminInventory from "./pages/admin/Inventory";
import AdminShipping from "./pages/admin/Shipping";
import AdminSupport from "./pages/admin/Support";
import AdminAnalytics from "./pages/admin/Analytics";
import Checkout from "./pages/Checkout";
import OrderTracking from "./pages/OrderTracking";
import UserProfile from "./pages/UserProfile";

const queryClient = new QueryClient();

function AppInitializer({ children }: { children: React.ReactNode }) {
  const initializeAuth = useAuthStore((state) => state.initialize);
  const loadCart = useCartStore((state) => state.loadCart);
  const loadWishlist = useWishlistStore((state) => state.loadWishlist);

  useEffect(() => {
    initializeAuth();
    loadCart();
    loadWishlist();
  }, [initializeAuth, loadCart, loadWishlist]);

  return <>{children}</>;
}

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <AppInitializer>
          <Routes>
            <Route path="/" element={<Index />} />
            <Route path="/streetz-wear" element={<StreetzWear />} />
            <Route path="/dez-streetz" element={<DezStreetz />} />
            <Route path="/janai-lynn" element={<JanaiLynn />} />
            <Route path="/strz-wear" element={<StrzWear />} />
            <Route path="/my-hood" element={<MyHood />} />
            <Route path="/profile" element={<Profile />} />
            <Route path="/hardware-division" element={<HardwareDivision />} />
            <Route path="/streetz-media" element={<StreetzMedia />} />
            <Route path="/future-expansions" element={<FutureExpansions />} />
            
            {/* Checkout & Orders */}
            <Route path="/checkout" element={<Checkout />} />
            <Route path="/order-tracking/:orderId" element={<OrderTracking />} />
            <Route path="/user/profile" element={<UserProfile />} />
            
            {/* Admin Routes */}
            <Route path="/admin" element={<AdminLayout />}>
              <Route index element={<AdminDashboard />} />
              <Route path="products" element={<AdminProducts />} />
              <Route path="orders" element={<AdminOrders />} />
              <Route path="customers" element={<AdminCustomers />} />
              <Route path="inventory" element={<AdminInventory />} />
              <Route path="shipping" element={<AdminShipping />} />
              <Route path="support" element={<AdminSupport />} />
              <Route path="analytics" element={<AdminAnalytics />} />
            </Route>
            
            {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
            <Route path="*" element={<NotFound />} />
          </Routes>
        </AppInitializer>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
