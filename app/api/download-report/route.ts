import { NextRequest, NextResponse } from 'next/server';
import { createServerClient } from '@supabase/ssr';
import { cookies } from 'next/headers';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const contractId = searchParams.get('contractId');

    if (!contractId) {
      return NextResponse.json(
        { error: 'contractId is required' },
        { status: 400 }
      );
    }

    const cookieStore = await cookies();
    const supabase = createServerClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      {
        cookies: {
          getAll() {
            return cookieStore.getAll();
          },
          setAll(cookiesToSet) {
            try {
              cookiesToSet.forEach(({ name, value, options }) =>
                cookieStore.set(name, value, options)
              );
            } catch {
              // The `setAll` method was called from a Server Component.
              // This can be ignored if you have middleware refreshing
              // user sessions.
            }
          },
        },
      }
    );

    // Get current user
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json(
        { error: 'Authentication required' },
        { status: 401 }
      );
    }

    // Fetch contract data with red flags and recommendations
    const { data: contract, error: contractError } = await supabase
      .from('contracts')
      .select(`
        id,
        file_name,
        file_type,
        created_at,
        contract_type,
        risk_score,
        summary,
        red_flags (
          id,
          title,
          description,
          severity,
          category,
          clause,
          recommendation
        ),
        recommendations (
          recommendation
        )
      `)
      .eq('id', contractId)
      .eq('user_id', user.id)
      .single();

    if (contractError || !contract) {
      return NextResponse.json(
        { error: 'Contract not found' },
        { status: 404 }
      );
    }

    // Generate PDF using jsPDF
    const { jsPDF } = await import('jspdf');

    // Create PDF
    const pdf = new jsPDF({
      orientation: 'portrait',
      unit: 'mm',
      format: 'a4',
    });

    const pageWidth = pdf.internal.pageSize.getWidth();
    const pageHeight = pdf.internal.pageSize.getHeight();
    let yPosition = 25;
    const margin = 20;
    const lineHeight = 6;

    // Helper function to add text with word wrapping
    const addWrappedText = (text: string, x: number, maxWidth: number, fontSize: number, color?: [number, number, number]) => {
      pdf.setFontSize(fontSize);
      if (color) pdf.setTextColor(color[0], color[1], color[2]);
      const lines = pdf.splitTextToSize(text, maxWidth);
      lines.forEach((line: string) => {
        if (yPosition > pageHeight - 25) {
          pdf.addPage();
          addHeader();
          yPosition = 40;
        }
        pdf.text(line, x, yPosition);
        yPosition += lineHeight;
      });
      return lines.length * lineHeight; // Return height used
    };

    // Helper function to add section header
    const addSectionHeader = (title: string, color: [number, number, number] = [51, 65, 85]) => {
      if (yPosition > pageHeight - 35) {
        pdf.addPage();
        addHeader();
        yPosition = 40;
      }
      
      // Add some spacing before section
      yPosition += 10;
      
      // Section background
      pdf.setFillColor(248, 250, 252);
      pdf.rect(margin - 2, yPosition - 6, pageWidth - 2 * margin + 4, 10, 'F');
      
      // Section title
      pdf.setFontSize(12);
      pdf.setFont('helvetica', 'bold');
      pdf.setTextColor(color[0], color[1], color[2]);
      pdf.text(title, margin, yPosition);
      yPosition += 12;
      
      // Reset font
      pdf.setFont('helvetica', 'normal');
    };

    // Helper function to add header on each page
    const addHeader = () => {
      // Header background
      pdf.setFillColor(30, 41, 59);
      pdf.rect(0, 0, pageWidth, 20, 'F');
      
      // Company/App name
      pdf.setFontSize(10);
      pdf.setTextColor(255, 255, 255);
      pdf.setFont('helvetica', 'bold');
      pdf.text('Contract Analyzer Pro', margin, 12);
      
      // Date
      pdf.setFont('helvetica', 'normal');
      pdf.text(new Date().toLocaleDateString(), pageWidth - margin - 25, 12);
    };

    // Add header
    addHeader();

    // Main Title
    yPosition = 30; // Start below header
    pdf.setFontSize(24);
    pdf.setFont('helvetica', 'bold');
    pdf.setTextColor(30, 41, 59);
    pdf.text('CONTRACT ANALYSIS REPORT', margin, yPosition);
    yPosition += 15;

    // Subtitle with contract name
    pdf.setFontSize(12);
    pdf.setFont('helvetica', 'normal');
    pdf.setTextColor(100, 116, 139);
    const truncatedFileName = contract.file_name.length > 50 ? 
      contract.file_name.substring(0, 47) + '...' : contract.file_name;
    pdf.text(truncatedFileName, margin, yPosition);
    yPosition += 10;

    // Divider line
    pdf.setDrawColor(226, 232, 240);
    pdf.setLineWidth(0.5);
    pdf.line(margin, yPosition, pageWidth - margin, yPosition);
    yPosition += 5;

    // Contract Info Section
    addSectionHeader('FILE INFORMATION', [59, 130, 246]);

    const fileType = contract.file_type.includes('pdf') ? 'PDF' : 
                    contract.file_type.includes('word') ? 'Word Document' : 'Image';
    
    // Create info table
    const infoItems = [
      ['File Name:', contract.file_name],
      ['File Type:', fileType],
      ['Contract Type:', contract.contract_type ? contract.contract_type.charAt(0).toUpperCase() + contract.contract_type.slice(1) : 'Other'],
      ['Analysis Date:', new Date(contract.created_at).toLocaleDateString('en-US', { 
        year: 'numeric', 
        month: 'long', 
        day: 'numeric' 
      })]
    ];

    infoItems.forEach(([label, value]) => {
      if (yPosition > pageHeight - 30) {
        pdf.addPage();
        addHeader();
        yPosition = 40;
      }
      
      pdf.setFontSize(10);
      pdf.setFont('helvetica', 'bold');
      pdf.setTextColor(71, 85, 105);
      pdf.text(label, margin + 2, yPosition);
      
      pdf.setFont('helvetica', 'normal');
      pdf.setTextColor(51, 65, 85);
      pdf.text(value, margin + 35, yPosition);
      yPosition += 7;
    });

    // Risk Score Section
    addSectionHeader('RISK ASSESSMENT');

    const getRiskLabel = (score: number) => {
      if (score >= 80) return 'High Risk';
      if (score >= 60) return 'Medium Risk';
      if (score >= 40) return 'Low Risk';
      return 'Minimal Risk';
    };

    const getRiskColor = (score: number): [number, number, number] => {
      if (score >= 70) return [220, 38, 38];
      if (score >= 50) return [234, 88, 12];
      if (score >= 30) return [234, 179, 8];
      return [34, 197, 94];
    };

    // Risk score box
    const riskColor = getRiskColor(contract.risk_score);
    pdf.setFillColor(riskColor[0] - 50, riskColor[1] - 50, riskColor[2] - 50, 0.1);
    pdf.rect(margin, yPosition - 3, 80, 15, 'F');
    
    pdf.setFontSize(16);
    pdf.setFont('helvetica', 'bold');
    pdf.setTextColor(riskColor[0], riskColor[1], riskColor[2]);
    pdf.text(`${contract.risk_score}%`, margin + 5, yPosition + 5);
    
    pdf.setFontSize(10);
    pdf.text(getRiskLabel(contract.risk_score), margin + 5, yPosition + 10);
    yPosition += 20;

    // Summary
    if (contract.summary) {
      addSectionHeader('EXECUTIVE SUMMARY');
      
      pdf.setFontSize(10);
      pdf.setTextColor(51, 65, 85);
      const summaryLines = pdf.splitTextToSize(contract.summary, pageWidth - 2 * margin - 4);
      summaryLines.forEach((line: string) => {
        if (yPosition > pageHeight - 25) {
          pdf.addPage();
          addHeader();
          yPosition = 40;
        }
        pdf.text(line, margin + 2, yPosition);
        yPosition += 6;
      });
      yPosition += 5;
    }

    // Red Flags Section
    addSectionHeader('IDENTIFIED ISSUES & RED FLAGS', [220, 38, 38]);

    if (contract.red_flags && contract.red_flags.length > 0) {
      contract.red_flags.forEach((flag: any, index: number) => {
        // Calculate required space for this flag
        const requiredSpace = 40 + (flag.clause ? 15 : 0) + (flag.recommendation ? 15 : 0);
        
        if (yPosition > pageHeight - requiredSpace) {
          pdf.addPage();
          addHeader();
          yPosition = 40;
        }

        const startY = yPosition;

        // Add background for the entire flag FIRST
        const estimatedHeight = 35 + (flag.clause ? 15 : 0) + (flag.recommendation ? 15 : 0);
        pdf.setFillColor(254, 242, 242);
        pdf.rect(margin - 2, startY - 2, pageWidth - 2 * margin + 4, estimatedHeight, 'F');

        // Flag number and title
        pdf.setFontSize(11);
        pdf.setFont('helvetica', 'bold');
        pdf.setTextColor(220, 38, 38);
        pdf.text(`${index + 1}. ${flag.title}`, margin + 2, yPosition);
        yPosition += 8;
        
        // Severity badge
        const severityColors = {
          critical: [153, 27, 27],
          high: [220, 38, 38],
          medium: [234, 88, 12],
          low: [234, 179, 8]
        };
        const severityColor = severityColors[flag.severity as keyof typeof severityColors] || [220, 38, 38];
        
        pdf.setFillColor(severityColor[0], severityColor[1], severityColor[2]);
        pdf.rect(pageWidth - margin - 30, startY - 1, 28, 8, 'F');
        pdf.setFontSize(8);
        pdf.setTextColor(255, 255, 255);
        pdf.setFont('helvetica', 'bold');
        pdf.text(flag.severity.toUpperCase(), pageWidth - margin - 28, startY + 4);

        // Category
        if (flag.category) {
          pdf.setFont('helvetica', 'bold');
          pdf.setFontSize(9);
          pdf.setTextColor(127, 29, 29);
          pdf.text('Category: ', margin + 4, yPosition);
          pdf.setFont('helvetica', 'normal');
          pdf.text(flag.category, margin + 25, yPosition);
          yPosition += 6;
        }
        
        // Description
        if (flag.description) {
          pdf.setFont('helvetica', 'bold');
          pdf.setFontSize(9);
          pdf.setTextColor(127, 29, 29);
          pdf.text('Issue: ', margin + 4, yPosition);
          pdf.setFont('helvetica', 'normal');
          pdf.setTextColor(127, 29, 29);
          
          const descLines = pdf.splitTextToSize(flag.description, pageWidth - 2 * margin - 20);
          let lineY = yPosition;
          descLines.forEach((line: string, lineIndex: number) => {
            if (lineIndex === 0) {
              pdf.text(line, margin + 15, lineY);
            } else {
              lineY += 5;
              pdf.text(line, margin + 4, lineY);
            }
          });
          yPosition = lineY + 6;
        }
        
        // Problematic clause
        if (flag.clause) {
          pdf.setFont('helvetica', 'bold');
          pdf.setFontSize(9);
          pdf.setTextColor(127, 29, 29);
          pdf.text('Problematic Clause: ', margin + 4, yPosition);
          yPosition += 5;
          
          pdf.setFont('helvetica', 'italic');
          pdf.setTextColor(87, 24, 24);
          const clauseLines = pdf.splitTextToSize(`"${flag.clause}"`, pageWidth - 2 * margin - 8);
          clauseLines.forEach((line: string) => {
            pdf.text(line, margin + 6, yPosition);
            yPosition += 5;
          });
          yPosition += 3;
        }
        
        // Recommendation
        if (flag.recommendation) {
          // Recommendation background
          pdf.setFillColor(240, 253, 244);
          pdf.rect(margin + 2, yPosition - 2, pageWidth - 2 * margin - 4, 12, 'F');
          
          pdf.setFont('helvetica', 'bold');
          pdf.setFontSize(9);
          pdf.setTextColor(34, 197, 94);
          pdf.text('Recommendation: ', margin + 4, yPosition + 2);
          yPosition += 5;
          
          pdf.setFont('helvetica', 'normal');
          pdf.setTextColor(21, 128, 61);
          const recLines = pdf.splitTextToSize(flag.recommendation, pageWidth - 2 * margin - 8);
          recLines.forEach((line: string) => {
            pdf.text(line, margin + 6, yPosition);
            yPosition += 5;
          });
          yPosition += 3;
        }

        yPosition += 8;
      });
    } else {
      // No issues found - background first, then text
      pdf.setFillColor(240, 253, 244);
      pdf.rect(margin - 2, yPosition - 2, pageWidth - 2 * margin + 4, 15, 'F');
      
      pdf.setFontSize(11);
      pdf.setFont('helvetica', 'bold');
      pdf.setTextColor(34, 197, 94);
      pdf.text('✅ No Critical Issues Found', margin + 2, yPosition + 5);
      
      pdf.setFontSize(10);
      pdf.setFont('helvetica', 'normal');
      pdf.text('This contract appears to have fair and reasonable terms.', margin + 2, yPosition + 10);
      yPosition += 20;
    }

    // Recommendations Section
    if (contract.recommendations && contract.recommendations.length > 0) {
      addSectionHeader('PROFESSIONAL RECOMMENDATIONS', [34, 197, 94]);

      contract.recommendations.forEach((rec: any, index: number) => {
        if (yPosition > pageHeight - 30) {
          pdf.addPage();
          addHeader();
          yPosition = 40;
        }

        const startY = yPosition;

        // Add background for recommendation FIRST
        const estimatedHeight = 15;
        pdf.setFillColor(240, 253, 244);
        pdf.rect(margin - 2, startY - 2, pageWidth - 2 * margin + 4, estimatedHeight, 'F');

        // Recommendation number and text
        pdf.setFontSize(10);
        pdf.setFont('helvetica', 'bold');
        pdf.setTextColor(34, 197, 94);
        pdf.text(`${index + 1}. `, margin + 2, yPosition + 2);
        
        pdf.setFont('helvetica', 'normal');
        pdf.setTextColor(21, 128, 61);
        const recLines = pdf.splitTextToSize(rec.recommendation, pageWidth - 2 * margin - 12);
        let lineY = yPosition + 2;
        recLines.forEach((line: string, lineIndex: number) => {
          if (lineIndex === 0) {
            pdf.text(line, margin + 12, lineY);
          } else {
            lineY += 5;
            pdf.text(line, margin + 4, lineY);
          }
        });
        
        yPosition = lineY + 10;
      });
    }

    // Professional Footer
    if (yPosition > pageHeight - 35) {
      pdf.addPage();
      addHeader();
      yPosition = 40;
    }
    
    // Footer divider
    pdf.setDrawColor(226, 232, 240);
    pdf.setLineWidth(0.5);
    pdf.line(margin, pageHeight - 30, pageWidth - margin, pageHeight - 30);
    
    // Footer content
    pdf.setFontSize(8);
    pdf.setTextColor(100, 116, 139);
    pdf.setFont('helvetica', 'normal');
    pdf.text(
      `Report generated on ${new Date().toLocaleDateString('en-US', { 
        year: 'numeric', 
        month: 'long', 
        day: 'numeric' 
      })} at ${new Date().toLocaleTimeString('en-US', { 
        hour: '2-digit', 
        minute: '2-digit' 
      })}`,
      margin,
      pageHeight - 20
    );
    
    pdf.text('Contract Analyzer Pro - Professional Contract Analysis', margin, pageHeight - 15);
    
    // Page numbers
    const pageCount = pdf.internal.pages.length - 1;
    for (let i = 1; i <= pageCount; i++) {
      pdf.setPage(i);
      pdf.setFontSize(8);
      pdf.setTextColor(100, 116, 139);
      pdf.text(`Page ${i} of ${pageCount}`, pageWidth - margin - 20, pageHeight - 15);
    }

    // Generate PDF buffer
    const pdfBuffer = Buffer.from(pdf.output('arraybuffer'));

    // Return PDF as file download
    return new NextResponse(pdfBuffer, {
      status: 200,
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': `attachment; filename="contract-report-${contractId}.pdf"`,
      },
    });
  } catch (error) {
    console.error('PDF generation error:', error);
    return NextResponse.json(
      { error: 'Failed to generate PDF report', details: String(error) },
      { status: 500 }
    );
  }
}
