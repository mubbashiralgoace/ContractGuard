"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import {
  Upload,
  FileText,
  Shield,
  Zap,
  BookOpen,
  Users,
  Building,
  Home,
  Briefcase,
  CreditCard,
  Handshake,
  CheckCircle,
  AlertTriangle,
  RefreshCw,
} from "lucide-react";

const CONTRACT_TYPES = {
  employment: { icon: Briefcase, label: "Employment Contract", color: "blue" },
  rental: { icon: Home, label: "Rental/Lease Agreement", color: "green" },
  sale: { icon: Building, label: "Sale Agreement", color: "purple" },
  service: { icon: Users, label: "Service Agreement", color: "orange" },
  loan: { icon: CreditCard, label: "Loan Agreement", color: "red" },
  partnership: { icon: Handshake, label: "Partnership Agreement", color: "indigo" },
  nda: { icon: Shield, label: "Non-Disclosure Agreement", color: "gray" },
  other: { icon: FileText, label: "Other Contract", color: "slate" },
};

interface UploadStatus {
  status: 'idle' | 'uploading' | 'analyzing' | 'completed' | 'error';
  progress: number;
  fileName?: string;
  error?: string;
  analysisId?: string;
}

export default function UploadPage() {
  const [dragActive, setDragActive] = useState(false);
  const [uploadStatus, setUploadStatus] = useState<UploadStatus>({ status: 'idle', progress: 0 });
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const router = useRouter();

  const handleFileSelection = (files: FileList | null) => {
    if (!files || files.length === 0) return;
    const file = files[0];
    setSelectedFile(file);
  };

  const handleFileUpload = async (files: FileList | File[] | null) => {
    if (!files || files.length === 0) return;

    const file = Array.isArray(files) ? files[0] : files[0];
    
    // Validate file type
    const allowedTypes = ['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', 'image/jpeg', 'image/png'];
    if (!allowedTypes.includes(file.type)) {
      setUploadStatus({
        status: 'error',
        progress: 0,
        error: 'Please upload a PDF, Word document, or image file'
      });
      return;
    }

    // Start upload process
    setUploadStatus({
      status: 'uploading',
      progress: 10,
      fileName: file.name
    });

    try {
      // Simulate upload progress
      const uploadInterval = setInterval(() => {
        setUploadStatus(prev => ({
          ...prev,
          progress: Math.min(prev.progress + 10, 50)
        }));
      }, 200);

      // Create FormData for file upload
      const formData = new FormData();
      formData.append('file', file);

      const response = await fetch('/api/analyze-contract', {
        method: 'POST',
        body: formData,
      });

      clearInterval(uploadInterval);

      if (!response.ok) {
        throw new Error('Failed to analyze contract');
      }

      // Start analysis phase
      setUploadStatus({
        status: 'analyzing',
        progress: 60,
        fileName: file.name
      });

      const data = await response.json();
      
      // Simulate realistic analysis progress
      const analysisInterval = setInterval(() => {
        setUploadStatus(prev => ({
          ...prev,
          progress: Math.min(prev.progress + 3, 95)
        }));
      }, 500);

      // Wait for analysis to complete (realistic timing for AI processing)
      setTimeout(() => {
        clearInterval(analysisInterval);
        setUploadStatus({
          status: 'completed',
          progress: 100,
          fileName: file.name,
          analysisId: data.analysis.id
        });
      }, 3000);

    } catch (error) {
      console.error('Error analyzing contract:', error);
      setUploadStatus({
        status: 'error',
        progress: 0,
        fileName: file.name,
        error: error instanceof Error ? error.message : 'Analysis failed'
      });
    }
  };

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFileSelection(e.dataTransfer.files);
    }
  };

  const resetUpload = () => {
    setUploadStatus({ status: 'idle', progress: 0 });
    setSelectedFile(null);
  };

  const viewResults = () => {
    router.push('/dashboard/analysis');
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="relative overflow-hidden rounded-3xl bg-white border border-slate-200 shadow-lg px-8 py-6">
        <div className="absolute inset-y-0 right-0 w-1/3 bg-gradient-to-l from-indigo-100 via-blue-50 to-transparent pointer-events-none" />
        <div className="relative z-10 flex flex-col md:flex-row md:items-center md:justify-between gap-6">
          <div>
            <div className="flex items-center gap-3 mb-3">
              <div className="p-2 rounded-xl bg-blue-600 text-white shadow-md">
                <Upload className="h-5 w-5" />
              </div>
              <div>
                <span className="text-xs font-semibold tracking-wide uppercase text-slate-500">
                  Contract Upload
                </span>
                <div className="mt-1 h-1 w-10 rounded-full bg-gradient-to-r from-blue-500 to-indigo-500" />
              </div>
            </div>
            <h1 className="text-3xl md:text-4xl font-semibold text-slate-900 mb-2">
              Upload Your Contract
            </h1>
            <p className="text-slate-600 max-w-2xl text-base leading-relaxed">
              Drag and drop your contract or choose a file. We&apos;ll securely analyze it and highlight
              potential risks, red flags, and key terms for you.
            </p>
          </div>
          <div className="hidden md:flex flex-col items-end gap-3 text-right">
            <p className="text-xs font-medium text-slate-500 uppercase tracking-wide">
              Supported formats
            </p>
            <div className="flex flex-wrap justify-end gap-2">
              <span className="px-3 py-1 rounded-full bg-slate-100 text-xs text-slate-700">
                PDF
              </span>
              <span className="px-3 py-1 rounded-full bg-slate-100 text-xs text-slate-700">
                Word (.doc, .docx)
              </span>
              <span className="px-3 py-1 rounded-full bg-slate-100 text-xs text-slate-700">
                Images (JPG, PNG)
              </span>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto">
        {uploadStatus.status === 'idle' && (
          <Card className="border-0 shadow-2xl bg-gradient-to-br from-white to-slate-50/50 backdrop-blur-sm overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-br from-blue-500/5 to-indigo-500/5" />
            <CardHeader className="relative z-10 pb-6">
              <div className="flex items-center gap-3 mb-2">
                <div className="p-2 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 shadow-lg">
                  <Upload className="h-5 w-5 text-white" />
                </div>
                <div>
                  <CardTitle className="text-xl font-bold text-slate-900">Upload Contract Document</CardTitle>
                  <CardDescription className="text-slate-600">
                    Supports PDF, Word documents, and images for instant analysis
                  </CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-6 relative z-10">
              {/* File Upload Area */}
              <div
                className={`relative border-2 border-dashed rounded-2xl p-12 text-center transition-all duration-300 ${
                  dragActive 
                    ? 'border-blue-400 bg-blue-50' 
                    : 'border-slate-300 hover:border-blue-400 hover:bg-blue-50/50'
                }`}
                onDragEnter={handleDrag}
                onDragLeave={handleDrag}
                onDragOver={handleDrag}
                onDrop={handleDrop}
              >
                <div className="space-y-4">
                  <div className="mx-auto w-16 h-16 bg-gradient-to-br from-blue-100 to-indigo-100 rounded-2xl flex items-center justify-center">
                    <Upload className="h-8 w-8 text-blue-600" />
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-slate-900 mb-2">
                      {selectedFile ? 'File Selected - Ready to Upload' : 'Drop your contract here or click to browse'}
                    </h3>
                    <p className="text-slate-600 mb-4">
                      Supports PDF, Word documents, and images (JPG, PNG)
                    </p>
                    <input
                      type="file"
                      accept=".pdf,.doc,.docx,.jpg,.jpeg,.png"
                      onChange={(e) => handleFileSelection(e.target.files)}
                      className="hidden"
                      id="file-upload"
                    />
                    <Button 
                      type="button"
                      onClick={() => document.getElementById('file-upload')?.click()}
                      className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white px-8 py-3 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300"
                    >
                      <Upload className="h-4 w-4 mr-2" />
                      Choose File
                    </Button>
                    {selectedFile && (
                      <div className="mt-4 p-3 bg-green-50 border border-green-200 rounded-lg">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <FileText className="h-4 w-4 text-green-600" />
                            <span className="text-sm font-medium text-green-800">
                              Selected: {selectedFile.name}
                            </span>
                            <span className="text-xs text-green-600">
                              ({(selectedFile.size / 1024 / 1024).toFixed(2)} MB)
                            </span>
                          </div>
                          <Button
                            onClick={() => handleFileUpload(selectedFile ? [selectedFile] as any : null)}
                            className="bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 text-white px-4 py-2 rounded-lg text-sm"
                          >
                            Upload & Analyze
                          </Button>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Supported Contract Types */}
              <div className="bg-slate-50 rounded-2xl p-6">
                <h4 className="font-semibold text-slate-900 mb-4 flex items-center gap-2">
                  <BookOpen className="h-5 w-5 text-blue-600" />
                  Supported Contract Types
                </h4>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                  {Object.entries(CONTRACT_TYPES).map(([key, type]) => {
                    const IconComponent = type.icon;
                    return (
                      <div key={key} className="flex items-center gap-2 p-3 bg-white rounded-lg shadow-sm">
                        <IconComponent className={`h-4 w-4 text-${type.color}-600`} />
                        <span className="text-sm font-medium text-slate-700">{type.label}</span>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Features */}
              <div className="grid md:grid-cols-3 gap-4">
                <div className="text-center p-4">
                  <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center mx-auto mb-3">
                    <Zap className="h-6 w-6 text-blue-600" />
                  </div>
                  <h4 className="font-semibold text-slate-900 mb-2">Instant Analysis</h4>
                  <p className="text-sm text-slate-600">Get results in seconds with AI-powered scanning</p>
                </div>
                <div className="text-center p-4">
                  <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center mx-auto mb-3">
                    <Shield className="h-6 w-6 text-green-600" />
                  </div>
                  <h4 className="font-semibold text-slate-900 mb-2">Privacy Protected</h4>
                  <p className="text-sm text-slate-600">Your documents are processed securely and privately</p>
                </div>
                <div className="text-center p-4">
                  <div className="w-12 h-12 bg-purple-100 rounded-xl flex items-center justify-center mx-auto mb-3">
                    <BookOpen className="h-6 w-6 text-purple-600" />
                  </div>
                  <h4 className="font-semibold text-slate-900 mb-2">Plain English</h4>
                  <p className="text-sm text-slate-600">Complex legal terms explained in simple language</p>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Upload Progress */}
        {(uploadStatus.status === 'uploading' || uploadStatus.status === 'analyzing') && (
          <Card className="border-0 shadow-2xl bg-white">
            <CardContent className="p-8">
              <div className="text-center space-y-6">
                <div className="w-16 h-16 bg-gradient-to-br from-blue-100 to-indigo-100 rounded-2xl flex items-center justify-center mx-auto">
                  <RefreshCw className="h-8 w-8 text-blue-600 animate-spin" />
                </div>
                <div>
                  <h3 className="text-xl font-semibold text-slate-900 mb-2">
                    {uploadStatus.status === 'uploading' ? 'Uploading Contract...' : 'Analyzing Contract...'}
                  </h3>
                  <p className="text-slate-600 mb-4">
                    {uploadStatus.fileName}
                  </p>
                  <Progress value={uploadStatus.progress} className="w-full max-w-md mx-auto" />
                  <p className="text-sm text-slate-500 mt-2">
                    {uploadStatus.status === 'uploading' 
                      ? 'Uploading your document securely...' 
                      : uploadStatus.progress < 70 
                        ? 'AI is extracting text from your document...'
                        : uploadStatus.progress < 85
                          ? 'AI is analyzing contract terms and clauses...'
                          : 'AI is identifying red flags and generating recommendations...'
                    }
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Success State */}
        {uploadStatus.status === 'completed' && (
          <Card className="border-0 shadow-2xl bg-white">
            <CardContent className="p-8">
              <div className="text-center space-y-6">
                <div className="w-16 h-16 bg-gradient-to-br from-green-100 to-emerald-100 rounded-2xl flex items-center justify-center mx-auto">
                  <CheckCircle className="h-8 w-8 text-green-600" />
                </div>
                <div>
                  <h3 className="text-xl font-semibold text-slate-900 mb-2">
                    Analysis Complete!
                  </h3>
                  <p className="text-slate-600 mb-6">
                    Your contract "{uploadStatus.fileName}" has been successfully analyzed.
                  </p>
                  <div className="flex gap-4 justify-center">
                    <Button 
                      onClick={viewResults}
                      className="bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 text-white px-6 py-2 rounded-xl"
                    >
                      View Analysis Results
                    </Button>
                    <Button 
                      onClick={resetUpload}
                      variant="outline"
                      className="px-6 py-2 rounded-xl"
                    >
                      Upload Another Contract
                    </Button>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Error State */}
        {uploadStatus.status === 'error' && (
          <Card className="border-0 shadow-2xl bg-white">
            <CardContent className="p-8">
              <div className="text-center space-y-6">
                <div className="w-16 h-16 bg-gradient-to-br from-red-100 to-orange-100 rounded-2xl flex items-center justify-center mx-auto">
                  <AlertTriangle className="h-8 w-8 text-red-600" />
                </div>
                <div>
                  <h3 className="text-xl font-semibold text-slate-900 mb-2">
                    Upload Failed
                  </h3>
                  <p className="text-red-600 mb-6">
                    {uploadStatus.error}
                  </p>
                  <Button 
                    onClick={resetUpload}
                    className="bg-gradient-to-r from-red-600 to-orange-600 hover:from-red-700 hover:to-orange-700 text-white px-6 py-2 rounded-xl"
                  >
                    Try Again
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}