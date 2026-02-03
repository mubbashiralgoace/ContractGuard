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
import { Skeleton } from "@/components/ui/skeleton";
import {
  FileText,
  AlertTriangle,
  CheckCircle,
  XCircle,
  Eye,
  Download,
  Search,
  Trash2,
  RefreshCw,
  Users,
  Building,
  Home,
  Briefcase,
  CreditCard,
  Handshake,
  Shield,
  BookOpen,
} from "lucide-react";

interface ContractAnalysis {
  id: string;
  fileName: string;
  fileType: string;
  uploadedAt: string;
  status: 'analyzing' | 'completed' | 'failed';
  contractType?: string;
  riskScore?: number;
  redFlags?: RedFlag[];
  summary?: string;
  recommendations?: string[];
  error?: string;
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
    badgeBg: "bg-blue-100",
    badgeText: "text-blue-700",
    badgeBorder: "border-blue-200",
  },
  rental: {
    icon: Home,
    label: "Rental/Lease Agreement",
    badgeBg: "bg-green-100",
    badgeText: "text-green-700",
    badgeBorder: "border-green-200",
  },
  sale: {
    icon: Building,
    label: "Sale Agreement",
    badgeBg: "bg-purple-100",
    badgeText: "text-purple-700",
    badgeBorder: "border-purple-200",
  },
  service: {
    icon: Users,
    label: "Service Agreement",
    badgeBg: "bg-orange-100",
    badgeText: "text-orange-700",
    badgeBorder: "border-orange-200",
  },
  loan: {
    icon: CreditCard,
    label: "Loan Agreement",
    badgeBg: "bg-red-100",
    badgeText: "text-red-700",
    badgeBorder: "border-red-200",
  },
  partnership: {
    icon: Handshake,
    label: "Partnership Agreement",
    badgeBg: "bg-indigo-100",
    badgeText: "text-indigo-700",
    badgeBorder: "border-indigo-200",
  },
  nda: {
    icon: Shield,
    label: "Non-Disclosure Agreement",
    badgeBg: "bg-zinc-100",
    badgeText: "text-zinc-700",
    badgeBorder: "border-zinc-200",
  },
  other: {
    icon: FileText,
    label: "Other Contract",
    badgeBg: "bg-slate-100",
    badgeText: "text-slate-700",
    badgeBorder: "border-slate-200",
  },
} as const;

const SEVERITY_COLORS = {
  low: "bg-yellow-100 text-yellow-800 border-yellow-200",
  medium: "bg-orange-100 text-orange-800 border-orange-200", 
  high: "bg-red-100 text-red-800 border-red-200",
  critical: "bg-red-200 text-red-900 border-red-300",
};

export default function AnalysisPage() {
  const [isLoading, setIsLoading] = useState(true);
  const [contracts, setContracts] = useState<ContractAnalysis[]>([]);
  const [selectedContract, setSelectedContract] = useState<ContractAnalysis | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [isDownloading, setIsDownloading] = useState(false);

  // Fetch contracts from API
  useEffect(() => {
    const fetchContracts = async () => {
      try {
        const response = await fetch('/api/contracts');
        if (!response.ok) {
          throw new Error('Failed to fetch contracts');
        }
        const data = await response.json();
        
        // Transform API data to match component interface
        const transformedContracts: ContractAnalysis[] = data.contracts.map((contract: any) => ({
          id: contract.id,
          fileName: contract.file_name,
          fileType: contract.file_type.includes('pdf') ? 'PDF' : 
                   contract.file_type.includes('word') ? 'Word' : 'Image',
          uploadedAt: contract.created_at,
          status: contract.status,
          contractType: contract.contract_type,
          riskScore: contract.risk_score,
          summary: contract.summary,
          error: contract.error_message,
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
        
        setContracts(transformedContracts);
      } catch (error) {
        console.error('Error fetching contracts:', error);
        // Keep empty array on error
        setContracts([]);
      } finally {
        setIsLoading(false);
      }
    };

    fetchContracts();
  }, []);

  // Poll for updates on analyzing contracts
  useEffect(() => {
    const analyzingContracts = contracts.filter(contract => contract.status === 'analyzing');
    
    if (analyzingContracts.length === 0) {
      return; // No need to poll if no contracts are analyzing
    }

    const pollInterval = setInterval(async () => {
      try {
        const response = await fetch('/api/contracts');
        if (!response.ok) {
          throw new Error('Failed to fetch contracts');
        }
        const data = await response.json();
        
        // Transform API data to match component interface
        const transformedContracts: ContractAnalysis[] = data.contracts.map((contract: any) => ({
          id: contract.id,
          fileName: contract.file_name,
          fileType: contract.file_type.includes('pdf') ? 'PDF' : 
                   contract.file_type.includes('word') ? 'Word' : 'Image',
          uploadedAt: contract.created_at,
          status: contract.status,
          contractType: contract.contract_type,
          riskScore: contract.risk_score,
          summary: contract.summary,
          error: contract.error_message,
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
        
        setContracts(transformedContracts);
      } catch (error) {
        console.error('Error polling contracts:', error);
      }
    }, 3000); // Poll every 3 seconds

    return () => clearInterval(pollInterval);
  }, [contracts]); // Re-run when contracts change

  const deleteContract = async (id: string) => {
    try {
      const response = await fetch(`/api/contracts/${id}`, {
        method: 'DELETE',
      });
      
      if (!response.ok) {
        throw new Error('Failed to delete contract');
      }
      
      // Remove from local state
      setContracts(prev => prev.filter(contract => contract.id !== id));
      if (selectedContract?.id === id) {
        setSelectedContract(null);
      }
    } catch (error) {
      console.error('Error deleting contract:', error);
      // You might want to show a toast notification here
    }
  };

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

  const viewContractFile = (contract: ContractAnalysis) => {
    if (contract.fileType === 'PDF') {
      // For PDF files, open in a new window/tab
      const fileName = contract.fileName;
      // You can construct the URL based on your storage setup
      const fileUrl = `/dashboard/analysis`;
      window.open(fileUrl, '_blank');
    } else {
      // For images or other types, open viewer
      alert(`View ${contract.fileType} files feature coming soon`);
    }
  };

  const filteredContracts = contracts.filter(contract =>
    contract.fileName.toLowerCase().includes(searchQuery.toLowerCase()) ||
    (contract.contractType && CONTRACT_TYPES[contract.contractType as keyof typeof CONTRACT_TYPES]?.label.toLowerCase().includes(searchQuery.toLowerCase()))
  );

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

  const getRiskColor = (score: number) => {
    if (score >= 80) return "text-red-600";
    if (score >= 60) return "text-orange-600";
    if (score >= 40) return "text-yellow-600";
    return "text-green-600";
  };

  const getRiskLabel = (score: number) => {
    if (score >= 80) return "High Risk";
    if (score >= 60) return "Medium Risk";
    if (score >= 40) return "Low Risk";
    return "Minimal Risk";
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
          </div>

          {/* Search and Filter Skeleton */}
          <div className="flex flex-col sm:flex-row gap-6 items-start sm:items-center justify-between">
            <div className="flex-1">
              <Skeleton className="h-8 w-48 mb-2 rounded-lg" />
              <Skeleton className="h-5 w-72 rounded-lg" />
            </div>
            <Skeleton className="h-12 w-80 rounded-2xl flex-shrink-0" />
          </div>

          {/* Contracts List Skeleton */}
          <div className="grid gap-6">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm hover:shadow-md transition-shadow">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-start gap-4 flex-1">
                    <Skeleton className="h-12 w-12 rounded-xl flex-shrink-0" />
                    <div className="flex-1 w-full">
                      <Skeleton className="h-5 w-48 mb-3 rounded-lg" />
                      <div className="flex gap-2 mb-3">
                        <Skeleton className="h-6 w-16 rounded-full" />
                        <Skeleton className="h-6 w-32 rounded-full" />
                        <Skeleton className="h-6 w-20 rounded-full" />
                      </div>
                      <Skeleton className="h-4 w-full max-w-xl rounded-lg" />
                    </div>
                  </div>
                  <div className="text-right flex-shrink-0">
                    <Skeleton className="h-8 w-16 mb-2 rounded-lg ml-auto" />
                    <Skeleton className="h-4 w-20 rounded-lg ml-auto" />
                  </div>
                </div>

                <div className="space-y-3">
                  {Array.from({ length: 2 }).map((_, j) => (
                    <div key={j} className="flex items-start gap-3 p-3 bg-slate-50 rounded-lg">
                      <Skeleton className="h-4 w-4 rounded flex-shrink-0 mt-1" />
                      <div className="flex-1 w-full">
                        <div className="flex items-center gap-2 mb-1">
                          <Skeleton className="h-4 w-40 rounded-lg" />
                          <Skeleton className="h-5 w-20 rounded-full" />
                        </div>
                        <Skeleton className="h-3 w-full max-w-md rounded-lg" />
                      </div>
                    </div>
                  ))}
                </div>

                <div className="flex gap-2 mt-4 pt-4 border-t border-slate-100">
                  <Skeleton className="h-8 w-28 rounded-lg" />
                  <Skeleton className="h-8 w-8 rounded-lg" />
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <>
      {/* Header */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-green-900 via-emerald-900 to-teal-800 p-8 text-white shadow-2xl border border-white/10">
        <div className="absolute top-0 right-0 -mt-8 -mr-8 h-40 w-40 rounded-full bg-gradient-to-br from-teal-400/20 to-green-600/20 blur-3xl animate-pulse" />
        <div className="absolute bottom-0 left-0 -mb-6 -ml-6 h-32 w-32 rounded-full bg-gradient-to-tr from-emerald-400/20 to-green-600/20 blur-2xl animate-pulse delay-1000" />
        
        <div className="relative z-10">
          <div className="flex items-center gap-3 mb-4">
            <div className="p-2 rounded-xl bg-gradient-to-r from-green-500 to-emerald-500 shadow-lg">
              <FileText className="h-6 w-6 text-white" />
            </div>
            <div>
              <span className="text-green-200 text-sm font-medium tracking-wide uppercase">
                Contract Analysis Results
              </span>
              <div className="flex items-center gap-2 mt-1">
                <div className="h-1 w-8 bg-gradient-to-r from-green-400 to-emerald-400 rounded-full"></div>
                <div className="h-1 w-4 bg-gradient-to-r from-teal-400 to-green-400 rounded-full"></div>
              </div>
            </div>
          </div>
          <h1 className="text-4xl md:text-5xl font-bold mb-4 bg-gradient-to-r from-white via-green-100 to-emerald-100 bg-clip-text text-transparent">
            Your Contract Analysis
          </h1>
          <p className="text-green-100 max-w-2xl text-lg leading-relaxed">
            Review detailed analysis results, red flags, and recommendations for all your contracts.
          </p>
        </div>
      </div>

      {/* Search and Filter */}
      <div className="flex flex-col sm:flex-row gap-6 items-start sm:items-center justify-between">
        <div className="space-y-2">
          <h2 className="text-3xl font-bold bg-gradient-to-r from-slate-900 via-green-900 to-emerald-900 bg-clip-text text-transparent">
            Analysis Results
          </h2>
          <p className="text-slate-600 text-lg">Review your contract analysis and red flags</p>
        </div>
        <div className="flex gap-3 w-full sm:w-auto">
          <div className="relative flex-1 sm:flex-none">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-600 pointer-events-none z-10" />
            <Input
              placeholder="Search contracts..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-12 w-full sm:w-80 h-12 rounded-2xl border-2 border-slate-200 bg-white/80 backdrop-blur-sm shadow-lg text-slate-900 placeholder:text-slate-500"
            />
          </div>
        </div>
      </div>

      {/* Contracts List */}
      {filteredContracts.length === 0 ? (
        <Card className="border-0 shadow-2xl bg-gradient-to-br from-slate-50 to-white overflow-hidden">
          <CardContent className="flex flex-col items-center justify-center py-20">
            <div className="relative mb-8">
              <div className="h-24 w-24 rounded-full bg-gradient-to-br from-green-100 to-emerald-100 flex items-center justify-center animate-pulse">
                <FileText className="h-12 w-12 text-green-600" />
              </div>
              <div className="absolute -top-2 -right-2 h-8 w-8 rounded-full bg-gradient-to-r from-green-400 to-emerald-500 flex items-center justify-center">
                <AlertTriangle className="h-4 w-4 text-white" />
              </div>
            </div>
            <h3 className="text-2xl font-bold text-slate-700 mb-3">No contracts found</h3>
            <p className="text-slate-500 text-center max-w-md text-lg leading-relaxed mb-6">
              {searchQuery 
                ? "No contracts match your search criteria"
                : "Upload your first contract to get started with AI-powered analysis"
              }
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-6">
          {filteredContracts.map((contract) => (
            <Card key={contract.id} className="group border-0 shadow-xl hover:shadow-2xl transition-all duration-500 overflow-hidden bg-white">
              <CardContent className="p-6">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-start gap-4 flex-1">
                    <div className="p-3 rounded-xl bg-gradient-to-br from-slate-100 to-slate-200">
                      <FileText className="h-6 w-6 text-slate-600" />
                    </div>
                    <div className="flex-1">
                      <h3 className="font-semibold text-slate-900 mb-1">{contract.fileName}</h3>
                      <div className="flex items-center gap-3 mb-2">
                        <Badge variant="secondary" className="text-xs">
                          {contract.fileType}
                        </Badge>
                        {contract.contractType && (
                          <Badge
                            variant="outline"
                            className={`text-xs ${
                              CONTRACT_TYPES[contract.contractType as keyof typeof CONTRACT_TYPES]
                                ?.badgeBorder
                            } ${
                              CONTRACT_TYPES[contract.contractType as keyof typeof CONTRACT_TYPES]
                                ?.badgeText
                            }`}
                          >
                            {
                              CONTRACT_TYPES[contract.contractType as keyof typeof CONTRACT_TYPES]
                                ?.label
                            }
                          </Badge>
                        )}
                        <span className="text-xs text-slate-500">{formatDate(contract.uploadedAt)}</span>
                      </div>
                      {contract.summary && contract.status === 'completed' && (
                        <p className="text-sm text-slate-600 line-clamp-2">{contract.summary}</p>
                      )}
                      {contract.status === 'analyzing' && (
                        <div className="space-y-2">
                          <Skeleton className="h-4 w-full rounded-lg" />
                          <Skeleton className="h-4 w-3/4 rounded-lg" />
                        </div>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    {contract.status === 'analyzing' && (
                      <div className="flex items-center gap-2 text-blue-600">
                        <RefreshCw className="h-4 w-4 animate-spin" />
                        <span className="text-sm font-medium">Analyzing...</span>
                      </div>
                    )}
                    {contract.status === 'completed' && contract.riskScore && (
                      <div className="text-right">
                        <div className={`text-2xl font-bold ${getRiskColor(contract.riskScore)}`}>
                          {contract.riskScore}%
                        </div>
                        <div className="text-xs text-slate-500">{getRiskLabel(contract.riskScore)}</div>
                      </div>
                    )}
                    {contract.status === 'failed' && (
                      <div className="flex items-center gap-2 text-red-600">
                        <XCircle className="h-4 w-4" />
                        <span className="text-sm font-medium">Failed</span>
                      </div>
                    )}
                  </div>
                </div>

                {contract.status === 'analyzing' && (
                  <div className="space-y-3">
                    <div className="flex items-center gap-3">
                      <RefreshCw className="h-4 w-4 animate-spin text-blue-600" />
                      <span className="text-sm font-medium text-blue-600">AI Analysis in Progress...</span>
                    </div>
                    <Progress value={65} className="h-2" />
                    <p className="text-sm text-slate-600">Scanning contract for red flags, risks, and legal issues...</p>
                    
                    {/* Skeleton for red flags while analyzing */}
                    <div className="space-y-2 mt-4">
                      <Skeleton className="h-4 w-48 rounded-lg" />
                      <div className="space-y-2">
                        {Array.from({ length: 2 }).map((_, i) => (
                          <div key={i} className="flex items-start gap-3 p-3 bg-slate-50 rounded-lg">
                            <Skeleton className="h-4 w-4 rounded flex-shrink-0 mt-1" />
                            <div className="flex-1 w-full">
                              <div className="flex items-center gap-2 mb-1">
                                <Skeleton className="h-4 w-32 rounded-lg" />
                                <Skeleton className="h-5 w-16 rounded-full" />
                              </div>
                              <Skeleton className="h-3 w-full max-w-sm rounded-lg" />
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                {contract.status === 'completed' && contract.redFlags && (
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <h4 className="font-semibold text-slate-900 flex items-center gap-2">
                        <AlertTriangle className="h-4 w-4 text-red-600" />
                        Red Flags Found ({contract.redFlags.length})
                      </h4>
                      <div className="flex gap-2">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => setSelectedContract(contract)}
                          className=" bg-green-600 cursor-pointer"
                        >
                          <Eye className="h-4 w-4 mr-1" />
                          View Details
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          className="text-red-500 border-red-200 bg-red-50 cursor-pointer"
                          onClick={() => deleteContract(contract.id)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                    <div className="grid gap-2">
                      {contract.redFlags.slice(0, 2).map((flag) => (
                        <div key={flag.id} className="flex items-start gap-3 p-3 bg-slate-50 rounded-lg">
                          <AlertTriangle className={`h-4 w-4 mt-0.5 ${
                            flag.severity === 'critical' ? 'text-red-600' :
                            flag.severity === 'high' ? 'text-orange-600' :
                            flag.severity === 'medium' ? 'text-yellow-600' : 'text-blue-600'
                          }`} />
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-1">
                              <h5 className="font-medium text-slate-900 text-sm">{flag.title}</h5>
                              <Badge className={`text-xs ${SEVERITY_COLORS[flag.severity]}`}>
                                {flag.severity.toUpperCase()}
                              </Badge>
                            </div>
                            <p className="text-xs text-slate-600 line-clamp-2">{flag.description}</p>
                          </div>
                        </div>
                      ))}
                      {contract.redFlags.length > 2 && (
                        <p className="text-sm text-slate-500 text-center py-2">
                          +{contract.redFlags.length - 2} more red flags found
                        </p>
                      )}
                    </div>
                  </div>
                )}

                {contract.status === 'failed' && (
                  <div className="p-4 bg-red-50 rounded-lg border border-red-200">
                    <div className="flex items-center gap-2 mb-2">
                      <XCircle className="h-4 w-4 text-red-600" />
                      <h4 className="font-medium text-red-900">Analysis Failed</h4>
                    </div>
                    <p className="text-sm text-red-700">{contract.error || "Unable to process this contract"}</p>
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Contract Details Dialog - polished full-screen style */}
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
                    <p className="text-sm text-slate-100">{selectedContract.fileType}</p>
                  </div>
                  <div>
                    <h4 className="text-xs font-semibold text-slate-400 mb-1 uppercase tracking-wide">
                      Uploaded
                    </h4>
                    <p className="text-sm text-slate-100">
                      {formatDate(selectedContract.uploadedAt)}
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
                        {getRiskLabel(selectedContract.riskScore)}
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
                            <div className="bg-slate-900/80 p-3 rounded-lg mb-2 border border-slate-800">
                              <h5 className="text-[11px] font-semibold text-slate-400 mb-1 uppercase tracking-wide">
                                Problematic Clause
                              </h5>
                              <p className="text-xs text-slate-100 italic">
                                "{flag.clause}"
                              </p>
                            </div>
                            <div className="bg-emerald-900/40 p-3 rounded-lg border border-emerald-700/60">
                              <h5 className="text-[11px] font-semibold text-emerald-300 mb-1 uppercase tracking-wide">
                                Recommendation
                              </h5>
                              <p className="text-xs text-emerald-50">
                                {flag.recommendation}
                              </p>
                            </div>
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
                    onClick={() => viewContractFile(selectedContract)}
                    variant="outline"
                    className="flex-1 border-2 border-slate-600 text-slate-100 hover:bg-slate-800 hover:border-slate-500 font-medium py-5 rounded-lg transition-all duration-200"
                  >
                    <FileText className="h-4 w-4 mr-2" />
                    View Contract
                  </Button>
                  <Button
                    variant="destructive"
                    className="flex-1 bg-gradient-to-r from-red-600 to-red-700 hover:from-red-700 hover:to-red-800 font-medium shadow-lg hover:shadow-red-500/50 transition-all duration-200 py-5 rounded-lg"
                    onClick={() => {
                      deleteContract(selectedContract.id);
                      setSelectedContract(null);
                    }}
                  >
                    <Trash2 className="h-4 w-4 mr-2" />
                    Delete
                  </Button>
                </div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
        </>
      )}
    </div>
  );
}