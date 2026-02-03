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
import { Progress } from "@/components/ui/progress";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import {
  History,
  Search,
  Calendar,
  FileText,
  AlertTriangle,
  CheckCircle,
  TrendingUp,
  Clock,
  Download,
  Eye,
  Users,
  Building,
  Home,
  Briefcase,
  CreditCard,
  Handshake,
  Shield,
  Trash2,
} from "lucide-react";

interface HistoryEntry {
  id: string;
  fileName: string;
  contractType: string;
  riskScore: number;
  redFlagsCount: number;
  status: 'completed' | 'failed';
  analyzedAt: string;
  summary: string;
  fileType?: string;
  redFlags?: RedFlag[];
  recommendations?: string[];
}

interface RedFlag {
  id: string;
  category: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  title: string;
  description: string;
  clause: string;
  recommendation: string;
  riskLevel: string;
}

const CONTRACT_TYPES = {
  employment: {
    icon: Briefcase,
    label: "Employment Contract",
    iconBg: "bg-blue-100",
    iconColor: "text-blue-600",
    badgeBorder: "border-blue-200",
    badgeText: "text-blue-700",
    badgeBg: "bg-blue-100",
  },
  rental: {
    icon: Home,
    label: "Rental/Lease Agreement",
    iconBg: "bg-green-100",
    iconColor: "text-green-600",
    badgeBorder: "border-green-200",
    badgeText: "text-green-700",
    badgeBg: "bg-green-100",
  },
  sale: {
    icon: Building,
    label: "Sale Agreement",
    iconBg: "bg-purple-100",
    iconColor: "text-purple-600",
    badgeBorder: "border-purple-200",
    badgeText: "text-purple-700",
    badgeBg: "bg-purple-100",
  },
  service: {
    icon: Users,
    label: "Service Agreement",
    iconBg: "bg-orange-100",
    iconColor: "text-orange-600",
    badgeBorder: "border-orange-200",
    badgeText: "text-orange-700",
    badgeBg: "bg-orange-100",
  },
  loan: {
    icon: CreditCard,
    label: "Loan Agreement",
    iconBg: "bg-red-100",
    iconColor: "text-red-600",
    badgeBorder: "border-red-200",
    badgeText: "text-red-700",
    badgeBg: "bg-red-100",
  },
  partnership: {
    icon: Handshake,
    label: "Partnership Agreement",
    iconBg: "bg-indigo-100",
    iconColor: "text-indigo-600",
    badgeBorder: "border-indigo-200",
    badgeText: "text-indigo-700",
    badgeBg: "bg-indigo-100",
  },
  nda: {
    icon: Shield,
    label: "Non-Disclosure Agreement",
    iconBg: "bg-zinc-100",
    iconColor: "text-zinc-600",
    badgeBorder: "border-zinc-200",
    badgeText: "text-zinc-700",
    badgeBg: "bg-zinc-100",
  },
  other: {
    icon: FileText,
    label: "Other Contract",
    iconBg: "bg-slate-100",
    iconColor: "text-slate-600",
    badgeBorder: "border-slate-200",
    badgeText: "text-slate-700",
    badgeBg: "bg-slate-100",
  },
} as const;

const SEVERITY_COLORS = {
  low: "bg-yellow-100 text-yellow-800 border-yellow-200",
  medium: "bg-orange-100 text-orange-800 border-orange-200", 
  high: "bg-red-100 text-red-800 border-red-200",
  critical: "bg-red-200 text-red-900 border-red-300",
};

export default function HistoryPage() {
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedPeriod, setSelectedPeriod] = useState<string>("all");
  const [selectedContract, setSelectedContract] = useState<HistoryEntry | null>(null);
  const [isDownloading, setIsDownloading] = useState(false);

  const downloadReport = async (contractId: string) => {
    try {
      setIsDownloading(true);
      const response = await fetch(`/api/download-report?contractId=${contractId}`);
      
      if (!response.ok) {
        throw new Error('Failed to download report');
      }
      
      // Get the PDF blob
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      
      // Create a temporary anchor element and trigger download
      const link = document.createElement('a');
      link.href = url;
      link.download = `contract-report-${contractId}.pdf`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Error downloading report:', error);
      alert('Failed to download report. Please try again.');
    } finally {
      setIsDownloading(false);
    }
  };

  // Fetch history from API
  useEffect(() => {
    const fetchHistory = async () => {
      try {
        const response = await fetch('/api/contracts?limit=50');
        if (!response.ok) {
          throw new Error('Failed to fetch history');
        }
        const data = await response.json();
        
        // Transform API data to match component interface
        const transformedHistory: HistoryEntry[] = data.contracts
          .filter((contract: any) => contract.status === 'completed')
          .map((contract: any) => ({
            id: contract.id,
            fileName: contract.file_name,
            contractType: contract.contract_type || 'other',
            riskScore: contract.risk_score || 0,
            redFlagsCount: contract.red_flags?.length || 0,
            status: contract.status,
            analyzedAt: contract.analyzed_at || contract.created_at,
            summary: contract.summary || 'Analysis completed',
            fileType: contract.file_type?.includes('pdf') ? 'PDF' : 
                     contract.file_type?.includes('word') ? 'Word' : 'Image',
            redFlags: contract.red_flags?.map((flag: any) => ({
              id: flag.id,
              category: flag.category,
              severity: flag.severity,
              title: flag.title,
              description: flag.description || '',
              clause: flag.clause || '',
              recommendation: flag.recommendation || '',
              riskLevel: flag.risk_level || flag.severity.toUpperCase()
            })) || [],
            recommendations: contract.recommendations?.map((rec: any) => rec.recommendation) || []
          }));
        
        setHistory(transformedHistory);
      } catch (error) {
        console.error('Error fetching history:', error);
        // Keep empty array on error
        setHistory([]);
      }
    };

    fetchHistory();
  }, []);

  const filteredHistory = history.filter(entry => {
    const matchesSearch = entry.fileName.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         entry.summary.toLowerCase().includes(searchQuery.toLowerCase());
    
    const entryDate = new Date(entry.analyzedAt);
    const now = new Date();
    const daysDiff = Math.floor((now.getTime() - entryDate.getTime()) / (1000 * 60 * 60 * 24));
    
    let matchesPeriod = true;
    if (selectedPeriod === "today") matchesPeriod = daysDiff === 0;
    else if (selectedPeriod === "week") matchesPeriod = daysDiff <= 7;
    else if (selectedPeriod === "month") matchesPeriod = daysDiff <= 30;
    else if (selectedPeriod === "quarter") matchesPeriod = daysDiff <= 90;
    
    return matchesSearch && matchesPeriod;
  });

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit"
    });
  };

  const getRiskColor = (score: number) => {
    if (score >= 80) return "text-red-600";
    if (score >= 60) return "text-orange-600";
    if (score >= 40) return "text-yellow-600";
    return "text-green-600";
  };

  const getRiskBadgeColor = (score: number) => {
    if (score >= 80) return "bg-red-100 text-red-800 border-red-200";
    if (score >= 60) return "bg-orange-100 text-orange-800 border-orange-200";
    if (score >= 40) return "bg-yellow-100 text-yellow-800 border-yellow-200";
    return "bg-green-100 text-green-800 border-green-200";
  };

  const getStats = () => {
    const total = history.length;
    const totalRisk = history.reduce((sum, h) => sum + h.riskScore, 0);
    const avgRisk = total > 0 ? Math.round(totalRisk / total) : 0;
    const totalRedFlags = history.reduce((sum, h) => sum + h.redFlagsCount, 0);
    const thisMonth = history.filter(h => {
      const date = new Date(h.analyzedAt);
      const now = new Date();
      return date.getMonth() === now.getMonth() && date.getFullYear() === now.getFullYear();
    }).length;
    
    return { total, avgRisk, totalRedFlags, thisMonth };
  };

  const stats = getStats();

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-purple-900 via-indigo-900 to-blue-800 p-8 text-white shadow-2xl border border-white/10">
        <div className="absolute top-0 right-0 -mt-8 -mr-8 h-40 w-40 rounded-full bg-gradient-to-br from-blue-400/20 to-purple-600/20 blur-3xl animate-pulse" />
        <div className="absolute bottom-0 left-0 -mb-6 -ml-6 h-32 w-32 rounded-full bg-gradient-to-tr from-indigo-400/20 to-purple-600/20 blur-2xl animate-pulse delay-1000" />
        
        <div className="relative z-10">
          <div className="flex items-center gap-3 mb-4">
            <div className="p-2 rounded-xl bg-gradient-to-r from-purple-500 to-indigo-500 shadow-lg">
              <History className="h-6 w-6 text-white" />
            </div>
            <div>
              <span className="text-purple-200 text-sm font-medium tracking-wide uppercase">
                Contract Analysis History
              </span>
              <div className="flex items-center gap-2 mt-1">
                <div className="h-1 w-8 bg-gradient-to-r from-purple-400 to-indigo-400 rounded-full"></div>
                <div className="h-1 w-4 bg-gradient-to-r from-blue-400 to-purple-400 rounded-full"></div>
              </div>
            </div>
          </div>
          <h1 className="text-4xl md:text-5xl font-bold mb-4 bg-gradient-to-r from-white via-purple-100 to-indigo-100 bg-clip-text text-transparent">
            Analysis History & Trends
          </h1>
          <p className="text-purple-100 max-w-2xl text-lg leading-relaxed">
            Track your contract analysis history, monitor trends, and review past assessments.
          </p>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        <Card className="border-0 shadow-xl bg-gradient-to-br from-blue-50 to-indigo-50 overflow-hidden">
          <CardHeader className="flex flex-row items-center justify-between pb-3">
            <CardTitle className="text-sm font-semibold text-blue-700">
              Total Analyzed
            </CardTitle>
            <div className="h-12 w-12 rounded-2xl bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center shadow-lg">
              <FileText className="h-6 w-6 text-white" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-4xl font-bold text-blue-900 mb-2">
              {stats.total}
            </div>
            <div className="flex items-center gap-2">
              <div className="flex items-center gap-1 text-xs text-blue-700 bg-blue-200 px-2 py-1 rounded-full">
                <CheckCircle className="h-3 w-3" />
                <span>Contracts</span>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-xl bg-gradient-to-br from-green-50 to-emerald-50 overflow-hidden">
          <CardHeader className="flex flex-row items-center justify-between pb-3">
            <CardTitle className="text-sm font-semibold text-green-700">
              Average Risk
            </CardTitle>
            <div className="h-12 w-12 rounded-2xl bg-gradient-to-br from-green-500 to-emerald-600 flex items-center justify-center shadow-lg">
              <TrendingUp className="h-6 w-6 text-white" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-4xl font-bold text-green-900 mb-2">
              {stats.avgRisk}%
            </div>
            <div className="flex items-center gap-2">
              <div className="flex items-center gap-1 text-xs text-green-700 bg-green-200 px-2 py-1 rounded-full">
                <TrendingUp className="h-3 w-3" />
                <span>Risk score</span>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-xl bg-gradient-to-br from-red-50 to-orange-50 overflow-hidden">
          <CardHeader className="flex flex-row items-center justify-between pb-3">
            <CardTitle className="text-sm font-semibold text-red-700">
              Red Flags Found
            </CardTitle>
            <div className="h-12 w-12 rounded-2xl bg-gradient-to-br from-red-500 to-orange-600 flex items-center justify-center shadow-lg">
              <AlertTriangle className="h-6 w-6 text-white" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-4xl font-bold text-red-900 mb-2">
              {stats.totalRedFlags}
            </div>
            <div className="flex items-center gap-2">
              <div className="flex items-center gap-1 text-xs text-red-700 bg-red-200 px-2 py-1 rounded-full">
                <AlertTriangle className="h-3 w-3" />
                <span>Total issues</span>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-xl bg-gradient-to-br from-purple-50 to-indigo-50 overflow-hidden">
          <CardHeader className="flex flex-row items-center justify-between pb-3">
            <CardTitle className="text-sm font-semibold text-purple-700">
              This Month
            </CardTitle>
            <div className="h-12 w-12 rounded-2xl bg-gradient-to-br from-purple-500 to-indigo-600 flex items-center justify-center shadow-lg">
              <Clock className="h-6 w-6 text-white" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-4xl font-bold text-purple-900 mb-2">
              {stats.thisMonth}
            </div>
            <div className="flex items-center gap-2">
              <div className="flex items-center gap-1 text-xs text-purple-700 bg-purple-200 px-2 py-1 rounded-full">
                <Calendar className="h-3 w-3" />
                <span>Recent activity</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filters and Search */}
      <div className="flex flex-col lg:flex-row gap-6 items-start lg:items-center justify-between">
        <div className="space-y-2">
          <h2 className="text-3xl font-bold bg-gradient-to-r from-slate-900 via-purple-900 to-indigo-900 bg-clip-text text-transparent">
            Analysis History
          </h2>
          <p className="text-slate-600 text-lg">Review your past contract analyses and trends</p>
        </div>
        <div className="flex flex-col sm:flex-row gap-3 w-full lg:w-auto">
          <div className="relative flex-1 sm:flex-none">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-600 pointer-events-none z-10" />
            <Input
              placeholder="Search history..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-12 w-full sm:w-80 h-12 rounded-2xl border-2 border-slate-200 focus:border-purple-400 bg-white/80 backdrop-blur-sm shadow-lg text-slate-900"
            />
          </div>
          <select
            value={selectedPeriod}
            onChange={(e) => setSelectedPeriod(e.target.value)}
            className="h-12 px-4 rounded-2xl border-2 border-slate-200 focus:border-purple-400 bg-white/80 backdrop-blur-sm shadow-lg text-slate-900"
          >
            <option value="all">All Time</option>
            <option value="today">Today</option>
            <option value="week">This Week</option>
            <option value="month">This Month</option>
            <option value="quarter">Last 3 Months</option>
          </select>
        </div>
      </div>

      {/* History List */}
      {filteredHistory.length === 0 ? (
        <Card className="border-0 shadow-2xl bg-gradient-to-br from-slate-50 to-white overflow-hidden">
          <CardContent className="flex flex-col items-center justify-center py-20">
            <div className="relative mb-8">
              <div className="h-24 w-24 rounded-full bg-gradient-to-br from-purple-100 to-indigo-100 flex items-center justify-center animate-pulse">
                <History className="h-12 w-12 text-purple-600" />
              </div>
            </div>
            <h3 className="text-2xl font-bold text-slate-700 mb-3">No history found</h3>
            <p className="text-slate-500 text-center max-w-md text-lg leading-relaxed">
              {searchQuery || selectedPeriod !== "all"
                ? "No contracts match your current filters"
                : "Start analyzing contracts to build your history"
              }
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-6">
          {filteredHistory.map((entry) => {
            const contractType =
              CONTRACT_TYPES[entry.contractType as keyof typeof CONTRACT_TYPES] ||
              CONTRACT_TYPES.other;
            const ContractIcon = contractType.icon || FileText;
            
            return (
              <Card key={entry.id} className="group border-0 shadow-xl hover:shadow-2xl transition-all duration-500 overflow-hidden bg-white">
                <CardContent className="p-6">
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-start gap-4 flex-1">
                      <div className={`p-3 rounded-xl ${contractType.iconBg}`}>
                        <ContractIcon className={`h-6 w-6 ${contractType.iconColor}`} />
                      </div>
                      <div className="flex-1">
                        <h3 className="font-semibold text-slate-900 mb-1">{entry.fileName}</h3>
                        <div className="flex items-center gap-3 mb-2">
                          <Badge
                            variant="outline"
                            className={`text-xs ${contractType.badgeBorder} ${contractType.badgeText}`}
                          >
                            {contractType.label}
                          </Badge>
                          <span className="text-xs text-slate-500">{formatDate(entry.analyzedAt)}</span>
                        </div>
                        <p className="text-sm text-slate-600 line-clamp-2">{entry.summary}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                      <div className="text-right">
                        <div className={`text-2xl font-bold ${getRiskColor(entry.riskScore)}`}>
                          {entry.riskScore}%
                        </div>
                        <div className="text-xs text-slate-500">Risk Score</div>
                      </div>
                      {entry.redFlagsCount > 0 && (
                        <div className="text-center">
                          <div className="text-xl font-bold text-red-600">
                            {entry.redFlagsCount}
                          </div>
                          <div className="text-xs text-slate-500">Red Flags</div>
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-4 border-t border-slate-100">
                    <div className="flex items-center gap-2">
                      <Badge className={`text-xs ${getRiskBadgeColor(entry.riskScore)}`}>
                        {entry.riskScore >= 80 ? 'High Risk' :
                         entry.riskScore >= 60 ? 'Medium Risk' :
                         entry.riskScore >= 40 ? 'Low Risk' : 'Minimal Risk'}
                      </Badge>
                      {entry.status === 'completed' && (
                        <Badge className="text-xs bg-green-100 text-green-800 border-green-200">
                          <CheckCircle className="h-3 w-3 mr-1" />
                          Completed
                        </Badge>
                      )}
                    </div>
                    <div className="flex gap-2 cursor-pointer">
                      <Button
                        size="sm"
                        variant="outline"
                        className="text-white bg-green-600 cursor-pointer"
                        onClick={() => setSelectedContract(entry)}
                      >
                        <Eye className="h-4 w-4 mr-1" />
                        View Details
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        className="text-green-600 bg-green-50 cursor-pointer"
                        onClick={() => downloadReport(entry.id)}
                        disabled={isDownloading}
                      >
                        <Download className="h-4 w-4 mr-1" />
                        {isDownloading ? 'Downloading...' : 'Download Report'}
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      {/* Contract Details Dialog - Same as analysis page */}
      <Dialog open={!!selectedContract} onOpenChange={() => setSelectedContract(null)}>
        <DialogContent className="max-w-5xl w-full border border-emerald-600/30 bg-gradient-to-b from-slate-950/98 to-slate-900/95 text-slate-50 backdrop-blur-xl shadow-2xl shadow-emerald-500/20">
          <DialogHeader className="pb-6 border-b border-emerald-600/20 bg-gradient-to-r from-emerald-900/40 to-transparent p-6 -m-6 mb-0">
            <DialogTitle className="flex items-center gap-3 text-2xl font-bold text-slate-50">
              <div className="p-2 rounded-lg bg-gradient-to-r from-emerald-500 to-green-500 shadow-lg">
                <FileText className="h-5 w-5 text-white" />
              </div>
              Contract Analysis Details
            </DialogTitle>
          </DialogHeader>
          {selectedContract && (
            <div className="grid gap-6 md:grid-cols-3 pt-2 px-6 pb-6 max-h-[65vh] overflow-y-auto">
              {/* Contract Info / left column */}
              <div className="space-y-4 pr-0 md:pr-4 border-b md:border-b-0 md:border-r border-emerald-600/20 pb-6 md:pb-0">
                <div>
                  <h4 className="text-xs font-semibold text-emerald-400 mb-2 uppercase tracking-widest">
                    📄 File Name
                  </h4>
                  <p className="text-sm text-slate-100 p-4 rounded-xl bg-gradient-to-br from-slate-800/60 to-slate-900/60 border border-emerald-600/20 font-medium">
                    {selectedContract.fileName}
                  </p>
                </div>
                <div className="grid gap-3 md:grid-cols-2">
                  <div>
                    <h4 className="text-xs font-semibold text-slate-400 mb-1 uppercase tracking-wide">
                      Type
                    </h4>
                    <p className="text-sm text-slate-100">{selectedContract.fileType || 'Document'}</p>
                  </div>
                  <div>
                    <h4 className="text-xs font-semibold text-slate-400 mb-1 uppercase tracking-wide">
                      Analyzed
                    </h4>
                    <p className="text-sm text-slate-100">
                      {formatDate(selectedContract.analyzedAt)}
                    </p>
                  </div>
                </div>
                {selectedContract.contractType && (
                  <div>
                    <h4 className="text-xs font-semibold text-slate-400 mb-1 uppercase tracking-wide">
                      Contract Type
                    </h4>
                    <Badge
                      className={`${
                        CONTRACT_TYPES[selectedContract.contractType as keyof typeof CONTRACT_TYPES]
                          ?.badgeBg
                      } ${
                        CONTRACT_TYPES[selectedContract.contractType as keyof typeof CONTRACT_TYPES]
                          ?.badgeText
                      } ${
                        CONTRACT_TYPES[selectedContract.contractType as keyof typeof CONTRACT_TYPES]
                          ?.badgeBorder
                      }`}
                    >
                      {
                        CONTRACT_TYPES[selectedContract.contractType as keyof typeof CONTRACT_TYPES]
                          ?.label
                      }
                    </Badge>
                  </div>
                )}
                {typeof selectedContract.riskScore === 'number' && (
                  <div className="p-4 rounded-xl bg-gradient-to-br from-slate-800/60 to-slate-900/60 border border-emerald-600/20">
                    <h4 className="text-xs font-semibold text-emerald-400 mb-3 uppercase tracking-widest">
                      ⚠️ Risk Score
                    </h4>
                    <div className="flex items-end gap-3 mb-3">
                      <div className={`text-4xl font-extrabold ${getRiskColor(selectedContract.riskScore)}`}>
                        {selectedContract.riskScore}%
                      </div>
                      <span className={`text-xs font-semibold uppercase tracking-wide py-1 px-3 rounded-lg ${
                        selectedContract.riskScore >= 70 ? 'bg-red-500/30 text-red-200' :
                        selectedContract.riskScore >= 50 ? 'bg-orange-500/30 text-orange-200' :
                        selectedContract.riskScore >= 30 ? 'bg-yellow-500/30 text-yellow-200' :
                        'bg-green-500/30 text-green-200'
                      }`}>
                        {selectedContract.riskScore >= 80 ? 'High Risk' :
                         selectedContract.riskScore >= 60 ? 'Medium Risk' :
                         selectedContract.riskScore >= 40 ? 'Low Risk' : 'Minimal Risk'}
                      </span>
                    </div>
                    <Progress
                      value={selectedContract.riskScore}
                      className="mt-1 h-3 bg-slate-800 rounded-full"
                    />
                  </div>
                )}
                {selectedContract.summary && (
                  <div>
                    <h4 className="text-xs font-semibold text-emerald-400 mb-2 uppercase tracking-widest">
                      📋 Summary
                    </h4>
                    <p className="text-sm text-slate-100 p-4 rounded-xl bg-gradient-to-br from-slate-800/60 to-slate-900/60 border border-emerald-600/20 leading-relaxed">
                      {selectedContract.summary}
                    </p>
                  </div>
                )}
              </div>

              {/* Red Flags & Recommendations / right column */}
              <div className="md:col-span-2 flex flex-col gap-6">
                {/* Red flags */}
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="font-bold text-slate-50 flex items-center gap-3 text-lg">
                      <div className="p-2 rounded-lg bg-red-500/30 border border-red-500/50">
                        <AlertTriangle className="h-5 w-5 text-red-400" />
                      </div>
                      Red Flags & Issues
                      <span className="text-sm font-bold text-red-400 bg-red-500/20 px-3 py-1 rounded-lg border border-red-500/30">
                        {selectedContract.redFlags?.length || 0}
                      </span>
                    </h3>
                  </div>
                  {selectedContract.redFlags && selectedContract.redFlags.length > 0 ? (
                    <div className="space-y-3">
                      {selectedContract.redFlags.map((flag) => (
                        <Card
                          key={flag.id}
                          className="border border-slate-800 bg-slate-900/60"
                        >
                          <CardContent className="p-4">
                            <div className="flex items-start justify-between mb-2">
                              <div className="flex items-center gap-2">
                                <h4 className="font-semibold text-slate-100 text-sm">
                                  {flag.title}
                                </h4>
                                <Badge className={`text-[10px] px-2 ${SEVERITY_COLORS[flag.severity]}`}>
                                  {flag.riskLevel}
                                </Badge>
                              </div>
                              <Badge
                                variant="outline"
                                className="text-[10px] border-slate-700 text-slate-300"
                              >
                                {flag.category}
                              </Badge>
                            </div>
                            <p className="text-xs text-slate-300 mb-3 leading-relaxed">
                              {flag.description}
                            </p>
                            {flag.clause && (
                              <div className="bg-slate-900/80 p-3 rounded-lg mb-2 border border-slate-800">
                                <h5 className="text-[11px] font-semibold text-slate-400 mb-1 uppercase tracking-wide">
                                  Problematic Clause
                                </h5>
                                <p className="text-xs text-slate-100 italic">
                                  "{flag.clause}"
                                </p>
                              </div>
                            )}
                            {flag.recommendation && (
                              <div className="bg-emerald-900/40 p-3 rounded-lg border border-emerald-700/60">
                                <h5 className="text-[11px] font-semibold text-emerald-300 mb-1 uppercase tracking-wide">
                                  Recommendation
                                </h5>
                                <p className="text-xs text-emerald-50">
                                  {flag.recommendation}
                                </p>
                              </div>
                            )}
                          </CardContent>
                        </Card>
                      ))}
                    </div>
                  ) : (
                    <div className="py-10 flex flex-col items-center justify-center bg-slate-900/60 rounded-xl border border-slate-800">
                      <CheckCircle className="h-10 w-10 text-emerald-400 mb-2" />
                      <h4 className="font-semibold text-slate-50 mb-1">
                        No Red Flags Found
                      </h4>
                      <p className="text-xs text-slate-400">
                        This contract appears to have fair terms.
                      </p>
                    </div>
                  )}
                </div>

                {/* Recommendations */}
                {selectedContract.recommendations && selectedContract.recommendations.length > 0 && (
                  <div>
                    <h3 className="font-semibold text-slate-100 flex items-center gap-2 mb-3 text-sm">
                      <CheckCircle className="h-4 w-4 text-emerald-400" />
                      Recommendations
                    </h3>
                    <div className="space-y-2">
                      {selectedContract.recommendations.map((rec, index) => (
                        <div
                          key={index}
                          className="flex items-start gap-2 p-3 rounded-lg bg-emerald-900/40 border border-emerald-700/60"
                        >
                          <CheckCircle className="h-4 w-4 text-emerald-300 mt-0.5 flex-shrink-0" />
                          <p className="text-xs sm:text-sm text-emerald-50">
                            {rec}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Action Buttons */}
                <div className="flex flex-col sm:flex-row gap-3 pt-6 border-t border-slate-800 mt-auto">
                  <Button 
                    onClick={() => downloadReport(selectedContract.id)}
                    disabled={isDownloading}
                    className="flex-1 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white font-medium shadow-lg hover:shadow-blue-500/50 transition-all duration-200 py-5 rounded-lg"
                  >
                    <Download className="h-4 w-4 mr-2" />
                    {isDownloading ? 'Generating PDF...' : 'Download Report'}
                  </Button>
                  <Button
                    variant="outline"
                    className="flex-1 border-2 border-slate-600 text-slate-100 hover:bg-slate-800 hover:border-slate-500 font-medium py-5 rounded-lg transition-all duration-200"
                    onClick={() => setSelectedContract(null)}
                  >
                    <Eye className="h-4 w-4 mr-2" />
                    Close Details
                  </Button>
                </div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}