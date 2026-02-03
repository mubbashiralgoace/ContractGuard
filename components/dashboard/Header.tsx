"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useRouter } from "next/navigation";
import { 
  Menu, 
  LogOut, 
  User, 
  LayoutDashboard, 
  Upload, 
  FileText, 
  AlertTriangle, 
  History,
  BookOpen,
  Shield
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useUserStore } from "@/store/useUserStore";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { useToast } from "@/hooks/use-toast";

const pageTitles: Record<string, string> = {
  "/dashboard": "Dashboard",
  "/dashboard/upload": "Upload Contract",
  "/dashboard/analysis": "Analysis Results",
  "/dashboard/red-flags": "Red Flags",
  "/dashboard/history": "History",
  "/dashboard/guide": "Contract Guide",
};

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

export function Header() {
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const { user, clear } = useUserStore();
  const { toast } = useToast();

  // Prevent hydration mismatch by only showing dynamic content after mount
  useEffect(() => {
    setMounted(true);
  }, []);

  const title = mounted ? (pageTitles[pathname] || "Dashboard") : "Dashboard";

  const handleLogout = async () => {
    try {
      const supabase = createSupabaseBrowserClient();
      await supabase.auth.signOut();
      clear();
      setOpen(false);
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
    <header className="flex h-16 items-center justify-between border-b border-slate-200 bg-white shadow-sm px-4 sm:px-6 flex-shrink-0 w-full relative z-40">
      {/* Mobile Menu Button */}
      <div className="flex items-center gap-3 flex-1">
        <Sheet open={open} onOpenChange={setOpen}>
          <SheetTrigger asChild>
            <Button
              variant="ghost"
              size="icon"
              className="md:hidden hover:bg-slate-100 cursor-pointer"
            >
              <Menu className="h-6 w-6 text-slate-700" />
              <span className="sr-only">Open menu</span>
            </Button>
          </SheetTrigger>
          <SheetContent side="left" className="w-72 p-0 z-50 bg-gradient-to-b from-slate-50 to-white">
            <SheetHeader className="h-16 flex items-center justify-center bg-gradient-to-r from-red-600 to-orange-600 px-6">
              <SheetTitle className="text-xl font-bold text-white tracking-tight flex items-center gap-2">
                <Shield className="h-5 w-5" />
                ContractGuard
              </SheetTitle>
            </SheetHeader>
            
            <ScrollArea className="flex-1 h-[calc(100vh-8rem)]">
              <nav className="space-y-2 p-4 bg-gradient-to-b from-slate-50 to-white">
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
                      onClick={() => setOpen(false)}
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

            {/* User Section in Mobile Sheet */}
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
          </SheetContent>
        </Sheet>

        {/* Page Title */}
        <h1 className="text-xl sm:text-2xl font-bold bg-gradient-to-r from-red-600 to-orange-600 bg-clip-text text-transparent hidden sm:block">
          {title}
        </h1>
      </div>

      {/* Mobile Logo (visible only on mobile when sidebar is hidden) */}
      <div className="md:hidden">
        <span className="text-lg font-bold bg-gradient-to-r from-red-600 to-orange-600 bg-clip-text text-transparent flex items-center gap-2">
          <Shield className="h-4 w-4" />
          ContractGuard
        </span>
      </div>
    </header>
  );
}

