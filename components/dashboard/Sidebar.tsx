"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { 
  LogOut, 
  User, 
  LayoutDashboard, 
  Upload, 
  FileText, 
  AlertTriangle, 
  History,
  Shield,
  BookOpen
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useUserStore } from "@/store/useUserStore";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";
import { useToast } from "@/hooks/use-toast";
import { useState, useEffect } from "react";

const navItems = [
  {
    href: "/dashboard",
    label: "Dashboard",
    icon: LayoutDashboard,
    description: "Overview & Statistics"
  },
  {
    href: "/dashboard/upload",
    label: "Upload Contract",
    icon: Upload,
    description: "Upload new contracts"
  },
  {
    href: "/dashboard/analysis",
    label: "Analysis Results",
    icon: FileText,
    description: "View analyzed contracts"
  },
  {
    href: "/dashboard/red-flags",
    label: "Red Flags",
    icon: AlertTriangle,
    description: "Critical issues found"
  },
  {
    href: "/dashboard/history",
    label: "History",
    icon: History,
    description: "Past analyses"
  },
  {
    href: "/dashboard/guide",
    label: "Contract Guide",
    icon: BookOpen,
    description: "Learn about contracts"
  }
];

export function Sidebar() {
  const pathname = usePathname();
  const { user, clear } = useUserStore();
  const router = useRouter();
  const { toast } = useToast();
  const [mounted, setMounted] = useState(false);

  // Prevent hydration mismatch
  useEffect(() => {
    setMounted(true);
  }, []);

  const handleLogout = async () => {
    try {
      const supabase = createSupabaseBrowserClient();
      await supabase.auth.signOut();
      clear();
      router.push("/auth/signin");
      toast({
        title: "Logged out",
        description: "You have been successfully logged out.",
      });
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : "Failed to log out. Please try again.";
      toast({
        title: "Error",
        description: errorMessage,
        variant: "destructive",
      });
    }
  };

  return (
    <aside className="hidden w-72 flex flex-col h-screen border-r border-slate-200 bg-gradient-to-b from-slate-50 to-white shadow-lg md:flex" style={{ position: 'relative', zIndex: 50 }}>
      <div className="flex h-16 items-center px-6 bg-gradient-to-r from-red-600 to-orange-600 flex-shrink-0">
        <div className="flex items-center gap-2">
          <Shield className="h-6 w-6 text-white" />
          <h1 className="text-xl font-bold text-white tracking-tight">ContractGuard</h1>
        </div>
      </div>

      <ScrollArea className="flex-1 min-h-0">
        <nav className="space-y-2 p-4">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = mounted ? pathname === item.href : false;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`w-full flex items-start justify-start px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200 cursor-pointer hover:scale-[1.02] group ${
                  isActive
                    ? "bg-gradient-to-r from-red-600 to-orange-600 text-white shadow-lg"
                    : "text-slate-700 hover:bg-red-50 hover:text-red-600"
                }`}
              >
                <Icon className="mr-3 h-5 w-5 flex-shrink-0 mt-0.5" />
                <div className="flex-1">
                  <div className="font-semibold">{item.label}</div>
                  <div className={`text-xs mt-0.5 ${
                    isActive ? "text-red-100" : "text-slate-500 group-hover:text-red-500"
                  }`}>
                    {item.description}
                  </div>
                </div>
              </Link>
            );
          })}
        </nav>
      </ScrollArea>

      <div className="border-t border-slate-200 bg-slate-50/50 p-4">
        <div className="mb-3 flex items-center gap-3 rounded-lg bg-white p-3 shadow-sm">
          <Avatar className="ring-2 ring-red-200">
            <AvatarImage src="" alt={user?.email || "User"} />
            <AvatarFallback className="bg-gradient-to-br from-red-500 to-orange-500 text-white">
              <User className="h-4 w-4" />
            </AvatarFallback>
          </Avatar>
          <div className="flex-1 overflow-hidden">
            <p className="truncate text-sm font-semibold text-slate-900">
              {user?.email || "User"}
            </p>
            <p className="truncate text-xs text-slate-500">
              Contract Analyzer
            </p>
          </div>
        </div>
        <Button
          variant="ghost"
          className="w-full justify-start text-slate-700 hover:bg-red-50 hover:text-red-600 transition-colors"
          onClick={handleLogout}
        >
          <LogOut className="mr-2 h-4 w-4" />
          Sign out
        </Button>
      </div>
    </aside>
  );
}

