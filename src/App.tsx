import { useEffect, useState } from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { supabase } from "@/lib/supabase";

// Page Imports
import Index from "./pages/Index";
import Dashboard from "./pages/Dashboard"; 
import Team from "./pages/Team";
import Emails from "./pages/Emails";
import Emaildb from "./pages/Emaildb"; 
import BulkSend from "./pages/BulkSend";
import Analytics from "./pages/Analytics";
//comment import Activity from "./pages/Activity";
import EmailListPage from "./pages/EmailList"; // New Page

import NotFound from "./pages/NotFound";
import Login from "./pages/Login";
import ResetPassword from "./pages/ResetPassword";

const queryClient = new QueryClient();

export default function App() {
  const [session, setSession] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Check current session
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setLoading(false);
    });

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
    });

    return () => subscription.unsubscribe();
  }, []);

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center bg-background">
        <div className="flex flex-col items-center gap-2">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent"></div>
          <p className="text-sm font-medium text-muted-foreground">Initializing...</p>
        </div>
      </div>
    );
  }

  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
          <Routes>
            {/* Public Routes */}
            <Route path="/login" element={!session ? <Login /> : <Navigate to="/" />} />
            <Route path="/reset-password" element={<ResetPassword />} />

            {/* Protected Routes */}
            <Route path="/" element={session ? <Index /> : <Navigate to="/login" />} />
            <Route path="/dashboard" element={session ? <Dashboard /> : <Navigate to="/login" />} />
            <Route path="/emails" element={session ? <Emails /> : <Navigate to="/login" />} />
            <Route path="/emaildb" element={session ? <Emaildb /> : <Navigate to="/login" />} />
            <Route path="/bulk-send" element={session ? <BulkSend /> : <Navigate to="/login" />} />
            <Route path="/analytics" element={session ? <Analytics /> : <Navigate to="/login" />} />
           {/* Protected <Route path="/activity" element={session ? <Activity /> : <Navigate to="/login" />} />*/}
            <Route path="/team" element={session ? <Team /> : <Navigate to="/login" />} />
            
            {/* Protected List Route - Corrected to check session */}
            <Route path="/list" element={session ? <EmailListPage /> : <Navigate to="/login" />} />

            {/* 404 Route */}
            <Route path="*" element={<NotFound />} />
          </Routes>
        </BrowserRouter>
      </TooltipProvider>
    </QueryClientProvider>
  );
}