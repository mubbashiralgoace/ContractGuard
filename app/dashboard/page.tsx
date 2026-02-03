"use client";

import { useState, useEffect } from "react";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  FileCheck,
  AlertTriangle,
  TrendingUp,
  Clock,
  Shield,
  Zap,
  Scale,
  FileText,
  CheckCircle,
  Users,
  Building,
  Home,
  Briefcase,
  CreditCard,
  Handshake,
  BookOpen,
} from "lucide-react";

interface ContractStats {
  totalAnalyzed: number;
  redFlagsFound: number;
  averageRiskScore: number;
  thisMonth: number;
  contractTypes: {
    employment: number;
    rental: number;
    sale: number;
    service: number;
    loan: number;
    partnership: number;
    nda: number;
    other: number;
  };
  recentActivity: {
    id: string;
    fileName: string;
    riskScore: number;
    redFlags: number;
    analyzedAt: string;
    contractType: string;
  }[];
  riskDistribution: {
    low: number;
    medium: number;
    high: number;
    critical: number;
  };
}

const CONTRACT_TYPE_STYLES = {
  employment: {
    icon: Briefcase,
    label: "Employment",
    iconBg: "bg-blue-100",
    iconColor: "text-blue-600",
    barBg: "bg-blue-200",
    barFill: "bg-blue-600",
  },
  rental: {
    icon: Home,
    label: "Rental",
    iconBg: "bg-green-100",
    iconColor: "text-green-600",
    barBg: "bg-green-200",
    barFill: "bg-green-600",
  },
  sale: {
    icon: Building,
    label: "Sale",
    iconBg: "bg-purple-100",
    iconColor: "text-purple-600",
    barBg: "bg-purple-200",
    barFill: "bg-purple-600",
  },
  service: {
    icon: Users,
    label: "Service",
    iconBg: "bg-orange-100",
    iconColor: "text-orange-600",
    barBg: "bg-orange-200",
    barFill: "bg-orange-600",
  },
  loan: {
    icon: CreditCard,
    label: "Loan",
    iconBg: "bg-red-100",
    iconColor: "text-red-600",
    barBg: "bg-red-200",
    barFill: "bg-red-600",
  },
  partnership: {
    icon: Handshake,
    label: "Partnership",
    iconBg: "bg-indigo-100",
    iconColor: "text-indigo-600",
    barBg: "bg-indigo-200",
    barFill: "bg-indigo-600",
  },
  nda: {
    icon: Shield,
    label: "NDA",
    iconBg: "bg-zinc-100",
    iconColor: "text-zinc-600",
    barBg: "bg-zinc-200",
    barFill: "bg-zinc-600",
  },
  other: {
    icon: FileText,
    label: "Other",
    iconBg: "bg-slate-100",
    iconColor: "text-slate-600",
    barBg: "bg-slate-200",
    barFill: "bg-slate-600",
  },
} as const;

export default function DashboardPage() {
  const [isLoading, setIsLoading] = useState(true);
  const [stats, setStats] = useState<ContractStats>({
    totalAnalyzed: 0,
    redFlagsFound: 0,
    averageRiskScore: 0,
    thisMonth: 0,
    contractTypes: {
      employment: 0,
      rental: 0,
      sale: 0,
      service: 0,
      loan: 0,
      partnership: 0,
      nda: 0,
      other: 0,
    },
    recentActivity: [],
    riskDistribution: {
      low: 0,
      medium: 0,
      high: 0,
      critical: 0,
    },
  });

  // Load stats from API
  useEffect(() => {
    const fetchStats = async () => {
      try {
        const response = await fetch('/api/dashboard/stats');
        if (!response.ok) {
          throw new Error('Failed to fetch stats');
        }
        const data = await response.json();
        
        // Transform API data to match component interface
        const transformedStats: ContractStats = {
          totalAnalyzed: data.stats.totalContracts,
          redFlagsFound: data.stats.totalRedFlags,
          averageRiskScore: data.stats.avgRiskScore,
          thisMonth: data.stats.recentActivity,
          contractTypes: {
            employment: data.stats.contractsByType.employment || 0,
            rental: data.stats.contractsByType.rental || 0,
            sale: data.stats.contractsByType.sale || 0,
            service: data.stats.contractsByType.service || 0,
            loan: data.stats.contractsByType.loan || 0,
            partnership: data.stats.contractsByType.partnership || 0,
            nda: data.stats.contractsByType.nda || 0,
            other: data.stats.contractsByType.other || 0,
          },
          recentActivity: [], // Will be populated by separate API call
          riskDistribution: {
            low: data.stats.redFlagsBySeverity.low,
            medium: data.stats.redFlagsBySeverity.medium,
            high: data.stats.redFlagsBySeverity.high,
            critical: data.stats.redFlagsBySeverity.critical,
          },
        };
        
        setStats(transformedStats);
        
        // Fetch recent contracts for activity feed
        const contractsResponse = await fetch('/api/contracts?limit=4');
        if (contractsResponse.ok) {
          const contractsData = await contractsResponse.json();
          const recentActivity = contractsData.contracts.map((contract: any) => ({
            id: contract.id,
            fileName: contract.file_name,
            riskScore: contract.risk_score || 0,
            redFlags: contract.red_flags?.length || 0,
            analyzedAt: contract.analyzed_at || contract.created_at,
            contractType: contract.contract_type || 'other'
          }));
          
          setStats(prev => ({ ...prev, recentActivity }));
        }
      } catch (error) {
        console.error('Error fetching dashboard stats:', error);
        // Keep default empty stats on error
      } finally {
        setIsLoading(false);
      }
    };

    fetchStats();
  }, []);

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

  const getRiskBadgeColor = (score: number) => {
    if (score >= 80) return "bg-red-100 text-red-800 border-red-200";
    if (score >= 60) return "bg-orange-100 text-orange-800 border-orange-200";
    if (score >= 40) return "bg-yellow-100 text-yellow-800 border-yellow-200";
    return "bg-green-100 text-green-800 border-green-200";
  };

  return (
    <div className="space-y-8">
      {isLoading ? (
        <div className="space-y-8">
          {/* Header Skeleton */}
          <div className="rounded-3xl bg-gradient-to-br from-slate-100 to-slate-50 p-8 border border-slate-200 shadow-sm">
            <div className="flex items-start justify-between mb-6">
              <div className="flex-1">
                <Skeleton className="h-6 w-40 mb-4 rounded-lg" />
                <Skeleton className="h-12 w-full max-w-2xl mb-4 rounded-xl" />
                <Skeleton className="h-5 w-full max-w-3xl rounded-lg" />
              </div>
              <Skeleton className="h-12 w-12 rounded-full flex-shrink-0 ml-4" />
            </div>
            <div className="flex gap-6 flex-wrap">
              {Array.from({ length: 3 }).map((_, i) => (
                <div key={i} className="flex items-center gap-2">
                  <Skeleton className="h-2 w-2 rounded-full" />
                  <Skeleton className="h-4 w-24 rounded-lg" />
                </div>
              ))}
            </div>
          </div>

          {/* Stats Cards Skeleton */}
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm hover:shadow-md transition-shadow">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex-1">
                    <Skeleton className="h-4 w-32 mb-3 rounded-lg" />
                    <Skeleton className="h-10 w-20 rounded-lg" />
                  </div>
                  <Skeleton className="h-12 w-12 rounded-2xl flex-shrink-0" />
                </div>
                <Skeleton className="h-3 w-40 rounded-lg" />
              </div>
            ))}
          </div>

          {/* Contract Types & Recent Activity Skeleton */}
          <div className="grid gap-8 lg:grid-cols-2">
            {Array.from({ length: 2 }).map((_, i) => (
              <div key={i} className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
                <div className="flex items-center gap-3 mb-6">
                  <Skeleton className="h-6 w-6 rounded-lg flex-shrink-0" />
                  <Skeleton className="h-5 w-48 rounded-lg" />
                </div>
                <div className="space-y-4">
                  {Array.from({ length: 4 }).map((_, j) => (
                    <div key={j} className="flex items-center justify-between p-3 bg-slate-50 rounded-xl">
                      <div className="flex items-center gap-3 flex-1">
                        <Skeleton className="h-10 w-10 rounded-lg flex-shrink-0" />
                        <div className="flex-1 min-w-0">
                          <Skeleton className="h-4 w-full max-w-xs mb-2 rounded-lg" />
                          <Skeleton className="h-3 w-full max-w-24 rounded-lg" />
                        </div>
                      </div>
                      <Skeleton className="h-6 w-20 rounded-full flex-shrink-0" />
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>

          {/* Risk Distribution Skeleton */}
          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
            <div className="flex items-center gap-3 mb-6">
              <Skeleton className="h-6 w-6 rounded-lg flex-shrink-0" />
              <Skeleton className="h-5 w-48 rounded-lg" />
            </div>
            <div className="grid gap-4 md:grid-cols-4">
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="p-6 bg-gradient-to-br from-slate-50 to-white rounded-2xl border border-slate-200 text-center">
                  <Skeleton className="h-12 w-16 mx-auto mb-3 rounded-xl" />
                  <Skeleton className="h-5 w-24 mx-auto mb-2 rounded-lg" />
                  <Skeleton className="h-3 w-28 mx-auto rounded-lg" />
                </div>
              ))}
            </div>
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
              <Shield className="h-6 w-6 text-white" />
            </div>
            <div>
              <span className="text-red-200 text-sm font-medium tracking-wide uppercase">
                Contract Analysis Dashboard
              </span>
              <div className="flex items-center gap-2 mt-1">
                <div className="h-1 w-8 bg-gradient-to-r from-red-400 to-orange-400 rounded-full"></div>
                <div className="h-1 w-4 bg-gradient-to-r from-yellow-400 to-red-400 rounded-full"></div>
              </div>
            </div>
          </div>
          <h1 className="text-4xl md:text-5xl font-bold mb-4 bg-gradient-to-r from-white via-red-100 to-orange-100 bg-clip-text text-transparent">
            Your Contract Protection Overview
          </h1>
          <p className="text-red-100 max-w-2xl text-lg leading-relaxed">
            Monitor your contract analysis activity, track red flags, and stay protected from unfair terms.
          </p>
          <div className="flex items-center gap-4 mt-6">
            <div className="flex items-center gap-2 text-sm text-red-200">
              <div className="h-2 w-2 bg-green-400 rounded-full animate-pulse"></div>
              <span>AI Analysis Active</span>
            </div>
            <div className="flex items-center gap-2 text-sm text-red-200">
              <Zap className="h-4 w-4 text-yellow-400" />
              <span>Real-time Protection</span>
            </div>
            <div className="flex items-center gap-2 text-sm text-red-200">
              <Scale className="h-4 w-4 text-orange-400" />
              <span>Legal Compliance</span>
            </div>
          </div>
        </div>
      </div>

      {/* Main Stats Cards */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        <Card className="group border-0 shadow-xl hover:shadow-2xl transition-all duration-500 bg-gradient-to-br from-blue-50 to-indigo-50 hover:from-blue-100 hover:to-indigo-100 overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-blue-600/5 to-indigo-600/5 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
          <CardHeader className="flex flex-row items-center justify-between pb-3 relative z-10">
            <CardTitle className="text-sm font-semibold text-slate-700 group-hover:text-blue-700 transition-colors">
              Contracts Analyzed
            </CardTitle>
            <div className="h-12 w-12 rounded-2xl bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform duration-300">
              <FileCheck className="h-6 w-6 text-white" />
            </div>
          </CardHeader>
          <CardContent className="relative z-10">
            <div className="text-4xl font-bold text-slate-900 mb-2 group-hover:text-blue-900 transition-colors">
              {stats.totalAnalyzed}
            </div>
            <div className="flex items-center gap-2">
              <div className="flex items-center gap-1 text-xs text-emerald-600 bg-emerald-50 px-2 py-1 rounded-full">
                <CheckCircle className="h-3 w-3" />
                <span>Total analyzed</span>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="group border-0 shadow-xl hover:shadow-2xl transition-all duration-500 bg-gradient-to-br from-red-50 to-orange-50 hover:from-red-100 hover:to-orange-100 overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-red-600/5 to-orange-600/5 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
          <CardHeader className="flex flex-row items-center justify-between pb-3 relative z-10">
            <CardTitle className="text-sm font-semibold text-slate-700 group-hover:text-red-700 transition-colors">
              Red Flags Found
            </CardTitle>
            <div className="h-12 w-12 rounded-2xl bg-gradient-to-br from-red-500 to-orange-600 flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform duration-300">
              <AlertTriangle className="h-6 w-6 text-white" />
            </div>
          </CardHeader>
          <CardContent className="relative z-10">
            <div className="text-4xl font-bold text-slate-900 mb-2 group-hover:text-red-900 transition-colors">
              {stats.redFlagsFound}
            </div>
            <div className="flex items-center gap-2">
              <div className="flex items-center gap-1 text-xs text-red-600 bg-red-50 px-2 py-1 rounded-full">
                <AlertTriangle className="h-3 w-3" />
                <span>Issues identified</span>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="group border-0 shadow-xl hover:shadow-2xl transition-all duration-500 bg-gradient-to-br from-green-50 to-emerald-50 hover:from-green-100 hover:to-emerald-100 overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-green-600/5 to-emerald-600/5 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
          <CardHeader className="flex flex-row items-center justify-between pb-3 relative z-10">
            <CardTitle className="text-sm font-semibold text-slate-700 group-hover:text-green-700 transition-colors">
              Average Risk Score
            </CardTitle>
            <div className="h-12 w-12 rounded-2xl bg-gradient-to-br from-green-500 to-emerald-600 flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform duration-300">
              <TrendingUp className="h-6 w-6 text-white" />
            </div>
          </CardHeader>
          <CardContent className="relative z-10">
            <div className="text-4xl font-bold text-slate-900 mb-2 group-hover:text-green-900 transition-colors">
              {stats.averageRiskScore}%
            </div>
            <div className="flex items-center gap-2">
              <div className="flex items-center gap-1 text-xs text-green-600 bg-green-50 px-2 py-1 rounded-full">
                <Shield className="h-3 w-3" />
                <span>Risk assessment</span>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="group border-0 shadow-xl hover:shadow-2xl transition-all duration-500 bg-gradient-to-br from-purple-50 to-indigo-50 hover:from-purple-100 hover:to-indigo-100 overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-purple-600/5 to-indigo-600/5 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
          <CardHeader className="flex flex-row items-center justify-between pb-3 relative z-10">
            <CardTitle className="text-sm font-semibold text-slate-700 group-hover:text-purple-700 transition-colors">
              This Month
            </CardTitle>
            <div className="h-12 w-12 rounded-2xl bg-gradient-to-br from-purple-500 to-indigo-600 flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform duration-300">
              <Clock className="h-6 w-6 text-white" />
            </div>
          </CardHeader>
          <CardContent className="relative z-10">
            <div className="text-4xl font-bold text-slate-900 mb-2 group-hover:text-purple-900 transition-colors">
              {stats.thisMonth}
            </div>
            <div className="flex items-center gap-2">
              <div className="flex items-center gap-1 text-xs text-purple-600 bg-purple-50 px-2 py-1 rounded-full">
                <FileText className="h-3 w-3" />
                <span>Analyzed this month</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Contract Types & Recent Activity */}
      <div className="grid gap-8 lg:grid-cols-2">
        {/* Contract Types Distribution */}
        <Card className="border-0 shadow-xl bg-white">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-gray-600">
              <BookOpen className="h-5 w-5 text-blue-600" />
              Contract Types Analyzed
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {Object.entries(stats.contractTypes).map(([type, count]) => {
                const typeInfo = CONTRACT_TYPE_STYLES[type as keyof typeof CONTRACT_TYPE_STYLES];
                const IconComponent = typeInfo.icon;
                const percentage = stats.totalAnalyzed > 0 ? Math.round((count / stats.totalAnalyzed) * 100) : 0;
                
                return (
                  <div key={type} className="flex items-center justify-between p-3 bg-slate-50 rounded-lg">
                    <div className="flex items-center gap-3">
                      <div className={`p-2 rounded-lg ${typeInfo.iconBg}`}>
                        <IconComponent className={`h-4 w-4 ${typeInfo.iconColor}`} />
                      </div>
                      <div>
                        <div className="font-medium text-slate-900">{typeInfo.label}</div>
                        <div className="text-sm text-slate-500">{count} contracts</div>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="font-bold text-slate-900">{percentage}%</div>
                      <div className={`w-16 h-2 ${typeInfo.barBg} rounded-full overflow-hidden`}>
                        <div
                          className={`h-full ${typeInfo.barFill} transition-all duration-500`}
                          style={{ width: `${percentage}%` }}
                        />
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>

        {/* Recent Activity */}
        <Card className="border-0 shadow-xl bg-white">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-gray-600">
              <Clock className="h-5 w-5 text-green-600" />
              Recent Analysis
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {stats.recentActivity.length > 0 ? (
                stats.recentActivity.map((activity) => {
                  const typeInfo =
                    CONTRACT_TYPE_STYLES[activity.contractType as keyof typeof CONTRACT_TYPE_STYLES] ||
                    CONTRACT_TYPE_STYLES.other;
                  const IconComponent = typeInfo.icon;
                  
                  return (
                    <div key={activity.id} className="flex items-center justify-between p-3 bg-slate-50 rounded-lg hover:bg-slate-100 transition-colors">
                      <div className="flex items-center gap-3 flex-1">
                        <div className={`p-2 rounded-lg ${typeInfo.iconBg}`}>
                          <IconComponent className={`h-4 w-4 ${typeInfo.iconColor}`} />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="font-medium text-slate-900 truncate">{activity.fileName}</div>
                          <div className="text-sm text-slate-500">{formatDate(activity.analyzedAt)}</div>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge className={`text-xs ${getRiskBadgeColor(activity.riskScore)}`}>
                          {activity.riskScore}% Risk
                        </Badge>
                        {activity.redFlags > 0 && (
                          <Badge className="text-xs bg-red-100 text-red-800 border-red-200">
                            {activity.redFlags} Red Flags
                          </Badge>
                        )}
                      </div>
                    </div>
                  );
                })
              ) : (
                <div className="text-center py-8 text-slate-500">
                  <Clock className="h-8 w-8 mx-auto mb-2 text-slate-400" />
                  <p className="text-sm">No recent analysis yet</p>
                  <p className="text-xs text-slate-400 mt-1">Upload contracts to see activity here</p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Risk Distribution */}
      <Card className="border-0 shadow-xl bg-white">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-gray-600">
            <TrendingUp className="h-5 w-5 text-purple-600" />
            Risk Distribution
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-4">
            <div className="text-center p-4 bg-green-50 rounded-xl">
              <div className="text-3xl font-bold text-green-600 mb-2">{stats.riskDistribution.low}</div>
              <div className="text-sm font-medium text-green-700">Low Risk</div>
              <div className="text-xs text-green-600">0-39% Risk Score</div>
            </div>
            <div className="text-center p-4 bg-yellow-50 rounded-xl">
              <div className="text-3xl font-bold text-yellow-600 mb-2">{stats.riskDistribution.medium}</div>
              <div className="text-sm font-medium text-yellow-700">Medium Risk</div>
              <div className="text-xs text-yellow-600">40-59% Risk Score</div>
            </div>
            <div className="text-center p-4 bg-orange-50 rounded-xl">
              <div className="text-3xl font-bold text-orange-600 mb-2">{stats.riskDistribution.high}</div>
              <div className="text-sm font-medium text-orange-700">High Risk</div>
              <div className="text-xs text-orange-600">60-79% Risk Score</div>
            </div>
            <div className="text-center p-4 bg-red-50 rounded-xl">
              <div className="text-3xl font-bold text-red-600 mb-2">{stats.riskDistribution.critical}</div>
              <div className="text-sm font-medium text-red-700">Critical Risk</div>
              <div className="text-xs text-red-600">80-100% Risk Score</div>
            </div>
          </div>
        </CardContent>
      </Card>
        </>
      )}
    </div>
  );
}