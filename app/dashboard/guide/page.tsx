"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  AlertTriangle,
  BookOpen,
  Briefcase,
  Building,
  CheckCircle,
  ChevronDown,
  ChevronRight,
  CreditCard,
  Eye,
  FileText,
  Home,
  Lightbulb,
  Scale,
  Shield,
  Users
} from "lucide-react";
import { useState } from "react";

interface GuideSection {
  id: string;
  title: string;
  description: string;
  icon: any;
  color: string;
  content: {
    overview: string;
    redFlags: string[];
    tips: string[];
    keyTerms: { term: string; definition: string }[];
  };
}

const CONTRACT_GUIDES: GuideSection[] = [
  {
    id: "employment",
    title: "Employment Contracts",
    description: "Job agreements, salary terms, and workplace policies",
    icon: Briefcase,
    color: "blue",
    content: {
      overview: "Employment contracts define the relationship between employer and employee, including job responsibilities, compensation, benefits, and termination conditions.",
      redFlags: [
        "Unlimited working hours without overtime compensation",
        "Non-compete clauses lasting more than 2 years",
        "Employer can terminate without notice but employee must give 3+ months",
        "Salary or benefits not clearly specified",
        "Training bond exceeding 2 years or unreasonable amount",
        "Vague job description or responsibilities"
      ],
      tips: [
        "Ensure mutual notice periods for termination",
        "Negotiate reasonable non-compete duration and scope",
        "Clarify overtime policies and compensation",
        "Define clear job responsibilities and reporting structure",
        "Understand probation period terms and evaluation criteria",
        "Review intellectual property ownership clauses"
      ],
      keyTerms: [
        { term: "Probation Period", definition: "Initial employment period where either party can terminate with shorter notice" },
        { term: "Non-Compete Clause", definition: "Restriction preventing employee from working with competitors after leaving" },
        { term: "Severance Pay", definition: "Compensation paid to employee upon termination" },
        { term: "Training Bond", definition: "Agreement to work for specific period or repay training costs" }
      ]
    }
  },
  {
    id: "rental",
    title: "Rental Agreements",
    description: "House rent, lease terms, and tenant rights",
    icon: Home,
    color: "green",
    content: {
      overview: "Rental agreements establish terms between landlord and tenant, covering rent, maintenance, duration, and responsibilities of both parties.",
      redFlags: [
        "Security deposit marked as non-refundable",
        "Rent increase without any limitations or notice period",
        "Tenant responsible for all maintenance and repairs",
        "Landlord can enter property anytime without notice",
        "Automatic renewal without tenant consent",
        "Subletting completely prohibited"
      ],
      tips: [
        "Ensure security deposit is refundable with clear conditions",
        "Negotiate reasonable rent increase limitations (5-10% annually)",
        "Clarify maintenance responsibilities between parties",
        "Establish proper notice period for landlord entry (24-48 hours)",
        "Include inventory list of provided items and their condition",
        "Understand termination notice requirements for both parties"
      ],
      keyTerms: [
        { term: "Security Deposit", definition: "Refundable amount to cover potential damages or unpaid rent" },
        { term: "Lease Term", definition: "Duration of the rental agreement" },
        { term: "Maintenance Clause", definition: "Defines who is responsible for repairs and upkeep" },
        { term: "Subletting", definition: "Tenant renting the property to another person" }
      ]
    }
  },
  {
    id: "service",
    title: "Service Agreements",
    description: "Freelance work, consulting, and service contracts",
    icon: Users,
    color: "orange",
    content: {
      overview: "Service agreements define work to be performed, payment terms, deliverables, and responsibilities between service provider and client.",
      redFlags: [
        "Payment terms vague or 'as mutually agreed'",
        "Unlimited liability for service provider",
        "No clear deliverables or acceptance criteria",
        "Client can terminate anytime without compensation",
        "Intellectual property ownership unclear",
        "No dispute resolution mechanism"
      ],
      tips: [
        "Define specific payment milestones and amounts",
        "Limit liability to reasonable amounts (contract value or insurance coverage)",
        "Clearly specify deliverables and acceptance criteria",
        "Include fair termination clauses with notice periods",
        "Clarify intellectual property ownership upfront",
        "Add force majeure clause for unforeseen circumstances"
      ],
      keyTerms: [
        { term: "Deliverables", definition: "Specific outputs or results to be provided" },
        { term: "Milestone Payments", definition: "Payments tied to completion of specific project phases" },
        { term: "Liability Cap", definition: "Maximum amount service provider is responsible for in damages" },
        { term: "Force Majeure", definition: "Unforeseeable circumstances preventing contract fulfillment" }
      ]
    }
  },
  {
    id: "loan",
    title: "Loan Agreements",
    description: "Personal loans, financing terms, and repayment",
    icon: CreditCard,
    color: "red",
    content: {
      overview: "Loan agreements specify borrowed amount, interest rates, repayment schedule, and consequences of default.",
      redFlags: [
        "Interest rates significantly above market standards (>20% for personal loans)",
        "Compound interest calculated daily or weekly",
        "Excessive late payment penalties (>5% of installment)",
        "Personal guarantees from family members required",
        "Collateral value much higher than loan amount",
        "Prepayment penalties for early repayment"
      ],
      tips: [
        "Compare interest rates with multiple lenders",
        "Understand total cost including all fees and charges",
        "Negotiate reasonable late payment penalties",
        "Avoid personal guarantees from family if possible",
        "Ensure collateral valuation is fair and recent",
        "Check for prepayment options without penalties"
      ],
      keyTerms: [
        { term: "APR", definition: "Annual Percentage Rate including all costs" },
        { term: "Collateral", definition: "Asset pledged as security for the loan" },
        { term: "Default", definition: "Failure to meet loan repayment obligations" },
        { term: "Personal Guarantee", definition: "Individual's promise to repay if borrower defaults" }
      ]
    }
  },
  {
    id: "sale",
    title: "Sale Agreements",
    description: "Property sales, vehicle purchases, and ownership transfer",
    icon: Building,
    color: "purple",
    content: {
      overview: "Sale agreements transfer ownership of property or assets, defining price, conditions, warranties, and completion terms.",
      redFlags: [
        "No warranty or 'as-is' sale without inspection rights",
        "Buyer bears all risks before ownership transfer",
        "Unclear title or ownership documentation",
        "No recourse for hidden defects or problems",
        "Payment required before proper documentation",
        "Excessive penalties for buyer backing out"
      ],
      tips: [
        "Insist on reasonable warranty period for major purchases",
        "Include professional inspection contingencies",
        "Verify clear title and proper documentation",
        "Negotiate fair risk allocation between parties",
        "Use escrow services for large transactions",
        "Include specific remedies for breach of contract"
      ],
      keyTerms: [
        { term: "Title", definition: "Legal ownership rights to property or asset" },
        { term: "Warranty", definition: "Seller's guarantee about condition or quality" },
        { term: "Escrow", definition: "Third party holding funds until conditions are met" },
        { term: "Contingency", definition: "Condition that must be met for sale to proceed" }
      ]
    }
  },
  {
    id: "nda",
    title: "Non-Disclosure Agreements",
    description: "Confidentiality terms and information protection",
    icon: Shield,
    color: "gray",
    content: {
      overview: "NDAs protect confidential information shared between parties, defining what's confidential, duration, and permitted uses.",
      redFlags: [
        "Overly broad definition of confidential information",
        "Unlimited duration of confidentiality",
        "One-sided obligations (only one party bound)",
        "No exceptions for publicly available information",
        "Excessive penalties for breach",
        "Unclear what constitutes confidential information"
      ],
      tips: [
        "Ensure mutual confidentiality obligations",
        "Limit duration to reasonable period (2-5 years)",
        "Include standard exceptions (public info, independently developed)",
        "Define confidential information specifically",
        "Negotiate reasonable remedies for breach",
        "Understand permitted uses of confidential information"
      ],
      keyTerms: [
        { term: "Confidential Information", definition: "Non-public information protected by the agreement" },
        { term: "Mutual NDA", definition: "Both parties share and protect each other's information" },
        { term: "Residual Knowledge", definition: "General knowledge retained after exposure to confidential info" },
        { term: "Injunctive Relief", definition: "Court order to stop breach rather than just monetary damages" }
      ]
    }
  }
];

export default function GuidePage() {
  const [selectedGuide, setSelectedGuide] = useState<string | null>(null);
  const [expandedSection, setExpandedSection] = useState<string | null>(null);

  const toggleSection = (section: string) => {
    setExpandedSection(expandedSection === section ? null : section);
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-indigo-900 via-blue-900 to-cyan-800 p-8 text-white shadow-2xl border border-white/10">
        <div className="absolute top-0 right-0 -mt-8 -mr-8 h-40 w-40 rounded-full bg-gradient-to-br from-cyan-400/20 to-blue-600/20 blur-3xl animate-pulse" />
        <div className="absolute bottom-0 left-0 -mb-6 -ml-6 h-32 w-32 rounded-full bg-gradient-to-tr from-blue-400/20 to-indigo-600/20 blur-2xl animate-pulse delay-1000" />
        
        <div className="relative z-10">
          <div className="flex items-center gap-3 mb-4">
            <div className="p-2 rounded-xl bg-gradient-to-r from-blue-500 to-cyan-500 shadow-lg">
              <BookOpen className="h-6 w-6 text-white" />
            </div>
            <div>
              <span className="text-blue-200 text-sm font-medium tracking-wide uppercase">
                Contract Knowledge Center
              </span>
              <div className="flex items-center gap-2 mt-1">
                <div className="h-1 w-8 bg-gradient-to-r from-blue-400 to-cyan-400 rounded-full"></div>
                <div className="h-1 w-4 bg-gradient-to-r from-cyan-400 to-blue-400 rounded-full"></div>
              </div>
            </div>
          </div>
          <h1 className="text-4xl md:text-5xl font-bold mb-4 bg-gradient-to-r from-white via-blue-100 to-cyan-100 bg-clip-text text-transparent">
            Contract Guide & Education
          </h1>
          <p className="text-blue-100 max-w-2xl text-lg leading-relaxed">
            Learn about different contract types, identify red flags, and understand key terms to protect yourself.
          </p>
        </div>
      </div>

      {/* Quick Tips */}
      <div className="grid gap-6 md:grid-cols-3">
        <Card className="border-0 shadow-xl bg-gradient-to-br from-green-50 to-emerald-50 overflow-hidden">
          <CardContent className="p-6">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2 rounded-xl bg-green-100">
                <CheckCircle className="h-6 w-6 text-green-600" />
              </div>
              <h3 className="font-semibold text-green-900">Before Signing</h3>
            </div>
            <ul className="space-y-2 text-sm text-green-800">
              <li>• Read the entire contract carefully</li>
              <li>• Ask questions about unclear terms</li>
              <li>• Get legal advice for complex agreements</li>
              <li>• Never sign under pressure</li>
            </ul>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-xl bg-gradient-to-br from-red-50 to-orange-50 overflow-hidden">
          <CardContent className="p-6">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2 rounded-xl bg-red-100">
                <AlertTriangle className="h-6 w-6 text-red-600" />
              </div>
              <h3 className="font-semibold text-red-900">Red Flag Alerts</h3>
            </div>
            <ul className="space-y-2 text-sm text-red-800">
              <li>• Vague or unclear terms</li>
              <li>• One-sided obligations</li>
              <li>• Excessive penalties or fees</li>
              <li>• Unreasonable restrictions</li>
            </ul>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-xl bg-gradient-to-br from-blue-50 to-indigo-50 overflow-hidden">
          <CardContent className="p-6">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2 rounded-xl bg-blue-100">
                <Scale className="h-6 w-6 text-blue-600" />
              </div>
              <h3 className="font-semibold text-blue-900">Your Rights</h3>
            </div>
            <ul className="space-y-2 text-sm text-blue-800">
              <li>• Right to understand all terms</li>
              <li>• Right to negotiate terms</li>
              <li>• Right to seek legal advice</li>
              <li>• Right to fair treatment</li>
            </ul>
          </CardContent>
        </Card>
      </div>

      {/* Contract Type Guides */}
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h2 className="text-3xl font-bold bg-gradient-to-r from-slate-900 via-blue-900 to-indigo-900 bg-clip-text text-transparent">
            Contract Type Guides
          </h2>
          <Badge className="bg-blue-100 text-blue-800 border-blue-200">
            {CONTRACT_GUIDES.length} Contract Types
          </Badge>
        </div>

        <div className="grid gap-6">
          {CONTRACT_GUIDES.map((guide) => {
            const IconComponent = guide.icon;
            const isSelected = selectedGuide === guide.id;
            
            return (
              <Card
                key={guide.id}
                className="border-0 shadow-xl hover:shadow-2xl transition-all duration-500 overflow-hidden bg-white"
              >
                <CardContent className="p-0">
                  <div 
                    className="p-6 cursor-pointer"
                    onClick={() => setSelectedGuide(isSelected ? null : guide.id)}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-4">
                          <div
                            className={`p-3 rounded-xl ${
                              guide.color === "blue"
                                ? "bg-blue-100"
                                : guide.color === "green"
                                ? "bg-green-100"
                                : guide.color === "orange"
                                ? "bg-orange-100"
                                : guide.color === "red"
                                ? "bg-red-100"
                                : guide.color === "purple"
                                ? "bg-purple-100"
                                : guide.color === "gray"
                                ? "bg-zinc-100"
                                : "bg-slate-100"
                            }`}
                          >
                            <IconComponent
                              className={`h-6 w-6 ${
                                guide.color === "blue"
                                  ? "text-blue-600"
                                  : guide.color === "green"
                                  ? "text-green-600"
                                  : guide.color === "orange"
                                  ? "text-orange-600"
                                  : guide.color === "red"
                                  ? "text-red-600"
                                  : guide.color === "purple"
                                  ? "text-purple-600"
                                  : guide.color === "gray"
                                  ? "text-zinc-600"
                                  : "text-slate-600"
                              }`}
                            />
                          </div>
                        <div>
                          <h3 className="font-semibold text-slate-900 text-lg">{guide.title}</h3>
                          <p className="text-slate-600">{guide.description}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          className={`text-xs font-medium px-4 py-2 rounded-full border bg-white shadow-sm ${
                            guide.color === "blue"
                              ? "text-blue-600 border-blue-200 hover:bg-blue-50"
                              : guide.color === "green"
                              ? "text-green-600 border-green-200 hover:bg-green-50"
                              : guide.color === "orange"
                              ? "text-orange-600 border-orange-200 hover:bg-orange-50"
                              : guide.color === "red"
                              ? "text-red-600 border-red-200 hover:bg-red-50"
                              : guide.color === "purple"
                              ? "text-purple-600 border-purple-200 hover:bg-purple-50"
                              : guide.color === "gray"
                              ? "text-zinc-600 border-zinc-200 hover:bg-zinc-50"
                              : "text-slate-600 border-slate-200 hover:bg-slate-50"
                          }`}
                        >
                          <Eye className="h-4 w-4 mr-1" />
                          Learn More
                        </Button>
                        {isSelected ? (
                          <ChevronDown className="h-5 w-5 text-slate-400" />
                        ) : (
                          <ChevronRight className="h-5 w-5 text-slate-400" />
                        )}
                      </div>
                    </div>
                  </div>

                  {isSelected && (
                    <div className="border-t border-slate-100 bg-slate-50">
                      <div className="p-6 space-y-6">
                        {/* Overview */}
                        <div>
                          <h4 className="font-semibold text-slate-900 mb-3 flex items-center gap-2">
                            <BookOpen className="h-4 w-4 text-blue-600" />
                            Overview
                          </h4>
                          <p className="text-slate-700">{guide.content.overview}</p>
                        </div>

                        {/* Red Flags */}
                        <div>
                          <div 
                            className="flex items-center justify-between cursor-pointer"
                            onClick={() => toggleSection(`${guide.id}-redflags`)}
                          >
                            <h4 className="font-semibold text-slate-900 flex items-center gap-2">
                              <AlertTriangle className="h-4 w-4 text-red-600" />
                              Common Red Flags ({guide.content.redFlags.length})
                            </h4>
                            {expandedSection === `${guide.id}-redflags` ? (
                              <ChevronDown className="h-4 w-4 text-slate-400" />
                            ) : (
                              <ChevronRight className="h-4 w-4 text-slate-400" />
                            )}
                          </div>
                          {expandedSection === `${guide.id}-redflags` && (
                            <div className="mt-3 space-y-2">
                              {guide.content.redFlags.map((flag, index) => (
                                <div key={index} className="flex items-start gap-2 p-3 bg-red-50 rounded-lg">
                                  <AlertTriangle className="h-4 w-4 text-red-600 mt-0.5 flex-shrink-0" />
                                  <span className="text-sm text-red-800">{flag}</span>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>

                        {/* Tips */}
                        <div>
                          <div 
                            className="flex items-center justify-between cursor-pointer"
                            onClick={() => toggleSection(`${guide.id}-tips`)}
                          >
                            <h4 className="font-semibold text-slate-900 flex items-center gap-2">
                              <Lightbulb className="h-4 w-4 text-yellow-600" />
                              Protection Tips ({guide.content.tips.length})
                            </h4>
                            {expandedSection === `${guide.id}-tips` ? (
                              <ChevronDown className="h-4 w-4 text-slate-400" />
                            ) : (
                              <ChevronRight className="h-4 w-4 text-slate-400" />
                            )}
                          </div>
                          {expandedSection === `${guide.id}-tips` && (
                            <div className="mt-3 space-y-2">
                              {guide.content.tips.map((tip, index) => (
                                <div key={index} className="flex items-start gap-2 p-3 bg-green-50 rounded-lg">
                                  <CheckCircle className="h-4 w-4 text-green-600 mt-0.5 flex-shrink-0" />
                                  <span className="text-sm text-green-800">{tip}</span>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>

                        {/* Key Terms */}
                        <div>
                          <div 
                            className="flex items-center justify-between cursor-pointer"
                            onClick={() => toggleSection(`${guide.id}-terms`)}
                          >
                            <h4 className="font-semibold text-slate-900 flex items-center gap-2">
                              <FileText className="h-4 w-4 text-blue-600" />
                              Key Terms ({guide.content.keyTerms.length})
                            </h4>
                            {expandedSection === `${guide.id}-terms` ? (
                              <ChevronDown className="h-4 w-4 text-slate-400" />
                            ) : (
                              <ChevronRight className="h-4 w-4 text-slate-400" />
                            )}
                          </div>
                          {expandedSection === `${guide.id}-terms` && (
                            <div className="mt-3 space-y-3">
                              {guide.content.keyTerms.map((term, index) => (
                                <div key={index} className="p-3 bg-blue-50 rounded-lg">
                                  <h5 className="font-medium text-blue-900 mb-1">{term.term}</h5>
                                  <p className="text-sm text-blue-800">{term.definition}</p>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>

      {/* Additional Resources */}
      <Card className="border-0 shadow-xl bg-gradient-to-br from-slate-50 to-white overflow-hidden">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-gray-900">
            <BookOpen className="h-5 w-5 text-indigo-600" />
            Additional Resources
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-2">
            <div className="p-4 bg-indigo-50 rounded-lg">
              <h4 className="font-semibold text-indigo-900 mb-2">Legal Consultation</h4>
              <p className="text-sm text-indigo-800 mb-3">
                For complex contracts or high-value agreements, consider consulting with a qualified lawyer.
              </p>
              <Button size="sm" className="bg-indigo-600 hover:bg-indigo-700">
                Find Legal Help
              </Button>
            </div>
            <div className="p-4 bg-green-50 rounded-lg">
              <h4 className="font-semibold text-green-900 mb-2">Contract Templates</h4>
              <p className="text-sm text-green-800 mb-3">
                Access standard contract templates and clauses for common agreements.
              </p>
              <Button size="sm" className="bg-green-600 hover:bg-green-700">
                Browse Templates
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}