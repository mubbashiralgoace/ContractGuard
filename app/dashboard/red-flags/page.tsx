"use client";

import { useState, useEffect } from "react";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  AlertTriangle,
  Search,
  Filter,
  FileText,
  Users,
  Building,
  Home,
  Briefcase,
  CreditCard,
  Handshake,
  Shield,
  TrendingUp,
  AlertCircle,
  XCircle,
  Eye,
} from "lucide-react";

interface RedFlag {
  id: string;
  contractId: string;
  contractName: string;
  contractType: string;
  category: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  title: string;
  description: string;
  clause: string;
  recommendation: string;
  riskLevel: string;
  foundAt: string;
}

const CONTRACT_TYPES = {
  employment: {
    icon: Briefcase,
    label: "Employment Contract",
    iconColor: "text-blue-600",
  },
  rental: {
    icon: Home,
    label: "Rental/Lease Agreement",
    iconColor: "text-green-600",
  },
  sale: {
    icon: Building,
    label: "Sale Agreement",
    iconColor: "text-purple-600",
  },
  service: {
    icon: Users,
    label: "Service Agreement",
    iconColor: "text-orange-600",
  },
  loan: {
    icon: CreditCard,
    label: "Loan Agreement",
    iconColor: "text-red-600",
  },
  partnership: {
    icon: Handshake,
    label: "Partnership Agreement",
    iconColor: "text-indigo-600",
  },
  nda: {
    icon: Shield,
    label: "Non-Disclosure Agreement",
    iconColor: "text-zinc-600",
  },
  other: {
    icon: FileText,
    label: "Other Contract",
    iconColor: "text-slate-600",
  },
} as const;

const SEVERITY_COLORS = {
  low: "bg-yellow-100 text-yellow-800 border-yellow-200",
  medium: "bg-orange-100 text-orange-800 border-orange-200", 
  high: "bg-red-100 text-red-800 border-red-200",
  critical: "bg-red-200 text-red-900 border-red-300",
};

const SEVERITY_ICONS = {
  low: AlertCircle,
  medium: AlertTriangle,
  high: XCircle,
  critical: XCircle,
};

export default function RedFlagsPage() {
  const [isLoading, setIsLoading] = useState(true);
  const [redFlags, setRedFlags] = useState<RedFlag[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedSeverity, setSelectedSeverity] = useState<string>("all");
  const [selectedCategory, setSelectedCategory] = useState<string>("all");

  useEffect(() => {
    let mounted = true;
    async function loadRedFlags() {
      try {
        const res = await fetch('/api/red-flags');
        if (!res.ok) return;
        const json = await res.json();
        if (!mounted) return;
        setRedFlags(json.redFlags || []);
      } catch (err) {
        console.error('Failed to load red flags', err);
      } finally {
        setIsLoading(false);
      }
    }

    loadRedFlags();
    return () => { mounted = false; };
  }, []);

  const filteredRedFlags = redFlags.filter(flag => {
    const matchesSearch = flag.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         flag.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         flag.contractName.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesSeverity = selectedSeverity === "all" || flag.severity === selectedSeverity;
    const matchesCategory = selectedCategory === "all" || flag.category === selectedCategory;
    
    return matchesSearch && matchesSeverity && matchesCategory;
  });

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffTime = Math.abs(now.getTime() - date.getTime());
    const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays === 0) return "Today";
    if (diffDays === 1) return "Yesterday";
    if (diffDays < 7) return `${diffDays} days ago`;
    
    return date.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
    });
  };

  const getSeverityStats = () => {
    const stats = {
      critical: redFlags.filter(f => f.severity === 'critical').length,
      high: redFlags.filter(f => f.severity === 'high').length,
      medium: redFlags.filter(f => f.severity === 'medium').length,
      low: redFlags.filter(f => f.severity === 'low').length,
    };
    return stats;
  };

  const getCategoryStats = () => {
    const categories = [...new Set(redFlags.map(f => f.category))];
    return categories.map(category => ({
      name: category,
      count: redFlags.filter(f => f.category === category).length
    })).sort((a, b) => b.count - a.count);
  };

  const severityStats = getSeverityStats();
  const categoryStats = getCategoryStats();

  return (
    <div className="space-y-8">
      {isLoading ? (
        <div className="space-y-8">
          {/* Header Skeleton */}
          <div className="rounded-3xl bg-gradient-to-br from-slate-100 to-slate-50 p-8 border border-slate-200 shadow-sm">
            <div className="flex items-start justify-between mb-6">
              <div className="flex-1">
                <Skeleton className="h-6 w-48 mb-4 rounded-lg" />
                <Skeleton className="h-12 w-full max-w-2xl mb-4 rounded-xl" />
                <Skeleton className="h-5 w-full max-w-3xl rounded-lg" />
              </div>
              <Skeleton className="h-12 w-12 rounded-full flex-shrink-0 ml-4" />
            </div>
          </div>

          {/* Stats Cards Skeleton */}
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="rounded-2xl bg-white border border-slate-200 p-6 shadow-sm">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex-1">
                    <Skeleton className="h-4 w-32 mb-3 rounded-lg" />
                    <Skeleton className="h-10 w-20 rounded-lg" />
                  </div>
                  <Skeleton className="h-12 w-12 rounded-2xl flex-shrink-0" />
                </div>
                <Skeleton className="h-6 w-full rounded-full" />
              </div>
            ))}
          </div>

          {/* Search and Filter Skeleton */}
          <div className="flex flex-col sm:flex-row gap-6 items-start sm:items-center justify-between">
            <div className="flex-1">
              <Skeleton className="h-8 w-40 mb-2 rounded-lg" />
              <Skeleton className="h-5 w-64 rounded-lg" />
            </div>
            <Skeleton className="h-12 w-80 rounded-2xl flex-shrink-0" />
          </div>

          {/* Red Flags List Skeleton */}
          <div className="space-y-4">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm hover:shadow-md transition-shadow">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex-1 w-full">
                    <div className="flex items-center gap-3 mb-3">
                      <Skeleton className="h-5 w-40 rounded-lg" />
                      <Skeleton className="h-6 w-20 rounded-full" />
                      <Skeleton className="h-6 w-24 rounded-full" />
                    </div>
                    <Skeleton className="h-4 w-full max-w-2xl mb-2 rounded-lg" />
                    <Skeleton className="h-4 w-full max-w-xl rounded-lg" />
                  </div>
                  <Skeleton className="h-8 w-20 rounded-lg flex-shrink-0 ml-4" />
                </div>
                <div className="flex gap-2 pt-4 border-t border-slate-100">
                  <Skeleton className="h-8 w-24 rounded-lg" />
                  <Skeleton className="h-8 w-24 rounded-lg" />
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <>
      {/* Header */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-red-900 via-orange-900 to-yellow-800 p-8 text-white shadow-2xl border border-white/10">
        <div className="absolute top-0 right-0 -mt-8 -mr-8 h-40 w-40 rounded-full bg-gradient-to-br from-yellow-400/20 to-red-600/20 blur-3xl animate-pulse" />
        <div className="absolute bottom-0 left-0 -mb-6 -ml-6 h-32 w-32 rounded-full bg-gradient-to-tr from-orange-400/20 to-red-600/20 blur-2xl animate-pulse delay-1000" />
        
        <div className="relative z-10">
          <div className="flex items-center gap-3 mb-4">
            <div className="p-2 rounded-xl bg-gradient-to-r from-red-500 to-orange-500 shadow-lg">
              <AlertTriangle className="h-6 w-6 text-white" />
            </div>
            <div>
              <span className="text-red-200 text-sm font-medium tracking-wide uppercase">
                Contract Red Flags Analysis
              </span>
              <div className="flex items-center gap-2 mt-1">
                <div className="h-1 w-8 bg-gradient-to-r from-red-400 to-orange-400 rounded-full"></div>
                <div className="h-1 w-4 bg-gradient-to-r from-yellow-400 to-red-400 rounded-full"></div>
              </div>
            </div>
          </div>
          <h1 className="text-4xl md:text-5xl font-bold mb-4 bg-gradient-to-r from-white via-red-100 to-orange-100 bg-clip-text text-transparent">
            Critical Issues & Red Flags
          </h1>
          <p className="text-red-100 max-w-2xl text-lg leading-relaxed">
            Review all identified red flags across your contracts. Take action on critical issues to protect your interests.
          </p>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        <Card className="border-0 shadow-xl bg-gradient-to-br from-red-50 to-red-100 overflow-hidden">
          <CardHeader className="flex flex-row items-center justify-between pb-3">
            <CardTitle className="text-sm font-semibold text-red-700">
              Critical Issues
            </CardTitle>
            <div className="h-12 w-12 rounded-2xl bg-gradient-to-br from-red-500 to-red-600 flex items-center justify-center shadow-lg">
              <XCircle className="h-6 w-6 text-white" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-4xl font-bold text-red-900 mb-2">
              {severityStats.critical}
            </div>
            <div className="flex items-center gap-2">
              <div className="flex items-center gap-1 text-xs text-red-700 bg-red-200 px-2 py-1 rounded-full">
                <AlertTriangle className="h-3 w-3" />
                <span>Immediate attention</span>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-xl bg-gradient-to-br from-orange-50 to-orange-100 overflow-hidden">
          <CardHeader className="flex flex-row items-center justify-between pb-3">
            <CardTitle className="text-sm font-semibold text-orange-700">
              High Risk
            </CardTitle>
            <div className="h-12 w-12 rounded-2xl bg-gradient-to-br from-orange-500 to-orange-600 flex items-center justify-center shadow-lg">
              <AlertTriangle className="h-6 w-6 text-white" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-4xl font-bold text-orange-900 mb-2">
              {severityStats.high}
            </div>
            <div className="flex items-center gap-2">
              <div className="flex items-center gap-1 text-xs text-orange-700 bg-orange-200 px-2 py-1 rounded-full">
                <AlertCircle className="h-3 w-3" />
                <span>Review required</span>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-xl bg-gradient-to-br from-yellow-50 to-yellow-100 overflow-hidden">
          <CardHeader className="flex flex-row items-center justify-between pb-3">
            <CardTitle className="text-sm font-semibold text-yellow-700">
              Medium Risk
            </CardTitle>
            <div className="h-12 w-12 rounded-2xl bg-gradient-to-br from-yellow-500 to-yellow-600 flex items-center justify-center shadow-lg">
              <AlertCircle className="h-6 w-6 text-white" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-4xl font-bold text-yellow-900 mb-2">
              {severityStats.medium}
            </div>
            <div className="flex items-center gap-2">
              <div className="flex items-center gap-1 text-xs text-yellow-700 bg-yellow-200 px-2 py-1 rounded-full">
                <TrendingUp className="h-3 w-3" />
                <span>Monitor closely</span>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-xl bg-gradient-to-br from-blue-50 to-blue-100 overflow-hidden">
          <CardHeader className="flex flex-row items-center justify-between pb-3">
            <CardTitle className="text-sm font-semibold text-blue-700">
              Total Red Flags
            </CardTitle>
            <div className="h-12 w-12 rounded-2xl bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center shadow-lg">
              <FileText className="h-6 w-6 text-white" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-4xl font-bold text-blue-900 mb-2">
              {redFlags.length}
            </div>
            <div className="flex items-center gap-2">
              <div className="flex items-center gap-1 text-xs text-blue-700 bg-blue-200 px-2 py-1 rounded-full">
                <Shield className="h-3 w-3" />
                <span>Issues found</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filters and Search */}
      <div className="flex flex-col lg:flex-row gap-6 items-start lg:items-center justify-between">
        <div className="space-y-2">
          <h2 className="text-3xl font-bold bg-gradient-to-r from-slate-900 via-red-900 to-orange-900 bg-clip-text text-transparent">
            All Red Flags
          </h2>
          <p className="text-slate-600 text-lg">Review and address critical contract issues</p>
        </div>
        <div className="flex flex-col sm:flex-row gap-3 w-full lg:w-auto">
          <div className="relative flex-1 sm:flex-none">
            <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 h-5 w-5 text-slate-400" />
            <Input
              placeholder="Search red flags..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-12 w-full sm:w-80 h-12 rounded-2xl border-2 border-slate-200 focus:border-red-400 bg-white/80 backdrop-blur-sm shadow-lg text-slate-900"
            />
          </div>
          <select
            value={selectedSeverity}
            onChange={(e) => setSelectedSeverity(e.target.value)}
            className="h-12 px-4 rounded-2xl border-2 border-slate-200 focus:border-red-400 bg-white/80 backdrop-blur-sm shadow-lg text-slate-900"
          >
            <option value="all">All Severities</option>
            <option value="critical">Critical</option>
            <option value="high">High</option>
            <option value="medium">Medium</option>
            <option value="low">Low</option>
          </select>
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="h-12 px-4 rounded-2xl border-2 border-slate-200 focus:border-red-400 bg-white/80 backdrop-blur-sm shadow-lg text-slate-900"
          >
            <option value="all">All Categories</option>
            {categoryStats.map(cat => (
              <option key={cat.name} value={cat.name}>{cat.name}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Red Flags List */}
      {filteredRedFlags.length === 0 ? (
        <Card className="border-0 shadow-2xl bg-gradient-to-br from-slate-50 to-white overflow-hidden">
          <CardContent className="flex flex-col items-center justify-center py-20">
            <div className="relative mb-8">
              <div className="h-24 w-24 rounded-full bg-gradient-to-br from-green-100 to-emerald-100 flex items-center justify-center animate-pulse">
                <Shield className="h-12 w-12 text-green-600" />
              </div>
            </div>
            <h3 className="text-2xl font-bold text-slate-700 mb-3">No red flags found</h3>
            <p className="text-slate-500 text-center max-w-md text-lg leading-relaxed">
              {searchQuery || selectedSeverity !== "all" || selectedCategory !== "all"
                ? "No red flags match your current filters"
                : "Great! No critical issues have been identified in your contracts"
              }
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-6">
          {filteredRedFlags.map((flag) => {
            const SeverityIcon = SEVERITY_ICONS[flag.severity];
            const contractType =
              CONTRACT_TYPES[flag.contractType as keyof typeof CONTRACT_TYPES] ||
              CONTRACT_TYPES.other;
            const ContractIcon = contractType.icon || FileText;
            
            return (
              <Card key={flag.id} className={`group border-0 shadow-xl hover:shadow-2xl transition-all duration-500 overflow-hidden bg-white border-l-4 ${
                flag.severity === 'critical' ? 'border-l-red-500' :
                flag.severity === 'high' ? 'border-l-orange-500' :
                flag.severity === 'medium' ? 'border-l-yellow-500' : 'border-l-blue-500'
              }`}>
                <CardContent className="p-6">
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-start gap-4 flex-1">
                      <div className={`p-3 rounded-xl ${
                        flag.severity === 'critical' ? 'bg-red-100' :
                        flag.severity === 'high' ? 'bg-orange-100' :
                        flag.severity === 'medium' ? 'bg-yellow-100' : 'bg-blue-100'
                      }`}>
                        <SeverityIcon className={`h-6 w-6 ${
                          flag.severity === 'critical' ? 'text-red-600' :
                          flag.severity === 'high' ? 'text-orange-600' :
                          flag.severity === 'medium' ? 'text-yellow-600' : 'text-blue-600'
                        }`} />
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          <h3 className="font-semibold text-slate-900">{flag.title}</h3>
                          <Badge className={`text-xs ${SEVERITY_COLORS[flag.severity]}`}>
                            {flag.riskLevel}
                          </Badge>
                        </div>
                        <p className="text-sm text-slate-600 mb-3">{flag.description}</p>
                        <div className="flex items-center gap-3 mb-3">
                          <div className="flex items-center gap-2">
                            <ContractIcon className={`h-4 w-4 ${contractType.iconColor}`} />
                            <span className="text-sm font-medium text-slate-700">
                              {flag.contractName}
                            </span>
                          </div>
                          <Badge variant="outline" className="text-xs text-slate-700">
                            {flag.category}
                          </Badge>
                          <span className="text-xs text-slate-500">{formatDate(flag.foundAt)}</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Problematic Clause */}
                  <div className="bg-slate-50 p-4 rounded-lg mb-4">
                    <h4 className="text-xs font-medium text-slate-600 mb-2">Problematic Clause:</h4>
                    <p className="text-sm text-slate-800 italic">"{flag.clause}"</p>
                  </div>

                  {/* Recommendation */}
                  <div className="bg-green-50 p-4 rounded-lg mb-4">
                    <h4 className="text-xs font-medium text-green-700 mb-2">Recommendation:</h4>
                    <p className="text-sm text-green-800">{flag.recommendation}</p>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
        </>
      )}
    </div>
  );
}