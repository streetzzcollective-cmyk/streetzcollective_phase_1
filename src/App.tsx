import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Index from "./pages/Index";
import NotFound from "./pages/NotFound";
import StreetzWear from "./pages/StreetzWear";
import DezStreetz from "./pages/DezStreetz";
import JanaiLynn from "./pages/JanaiLynn";
import StrzWear from "./pages/StrzWear";
import HardwareDivision from "./pages/HardwareDivision";
import StreetzMedia from "./pages/StreetzMedia";
import FutureExpansions from "./pages/FutureExpansions";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Index />} />
          <Route path="/streetz-wear" element={<StreetzWear />} />
          <Route path="/dez-streetz" element={<DezStreetz />} />
          <Route path="/janai-lynn" element={<JanaiLynn />} />
          <Route path="/strz-wear" element={<StrzWear />} />
          <Route path="/hardware-division" element={<HardwareDivision />} />
          <Route path="/streetz-media" element={<StreetzMedia />} />
          <Route path="/future-expansions" element={<FutureExpansions />} />
          {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
