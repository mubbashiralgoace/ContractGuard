import { NextRequest, NextResponse } from 'next/server';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { analyzeContractWithAI, extractFileText } from '@/lib/ai/contract-analyzer';
import type {
  ContractInsert,
  RedFlagInsert,
  RecommendationInsert,
  Contract,
} from '@/lib/supabase/types';
import {
  uploadContractFile,
  createContractRecord,
  insertRedFlags,
  insertRecommendations,
  updateContractAnalysis,
} from '@/lib/supabase/queries';

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const file = formData.get('file') as File;
    
    if (!file) {
      return NextResponse.json({ error: 'No file provided' }, { status: 400 });
    }

    // Validate file type
    const allowedTypes = [
      'application/pdf',
      'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'image/jpeg',
      'image/png'
    ];
    
    if (!allowedTypes.includes(file.type)) {
      return NextResponse.json({ 
        error: 'Invalid file type. Please upload PDF, Word document, or image file.' 
      }, { status: 400 });
    }

    // Create Supabase client
    const supabase = await createSupabaseServerClient();

    // Get current authenticated user from Supabase (uses cookies)
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError) {
      console.error('Auth error in analyze-contract route:', authError);
      return NextResponse.json(
        { error: 'Authentication failed while analyzing contract' },
        { status: 401 }
      );
    }

    if (!user) {
      return NextResponse.json(
        { error: 'You must be logged in to analyze a contract.' },
        { status: 401 }
      );
    }

    // Upload file to Supabase Storage
    let publicUrl: string | null = null;
    try {
      const uploadResult = await uploadContractFile(supabase, {
        file,
        userId: user.id,
      });
      publicUrl = uploadResult.publicUrl;
    } catch (uploadError) {
      console.error('File upload error:', uploadError);
      return NextResponse.json(
        { error: 'Failed to upload file to storage', details: String(uploadError) },
        { status: 500 }
      );
    }

    // Create contract record in database
    const contractData: ContractInsert = {
      user_id: user.id,
      file_name: file.name,
      file_type: file.type,
      file_size: file.size,
      file_url: publicUrl,
      status: 'analyzing'
    };

    let contract: Contract;
    try {
      contract = await createContractRecord(supabase, contractData);
    } catch (contractError) {
      console.error('Contract creation error:', contractError);
      return NextResponse.json(
        { error: 'Failed to create contract record', details: String(contractError) },
        { status: 500 }
      );
    }

    // Perform AI-powered contract analysis (AI only - no fallback)
    console.log('Starting AI-only analysis for:', file.name);
    
    try {
      // Extract text content from the uploaded file
      const fileContent = await extractFileText(file);
      console.log('File content extracted, length:', fileContent.length);
      
      // Analyze contract using AI only
      const aiAnalysis = await analyzeContractWithAI(fileContent, file.name);
      console.log('✅ AI analysis completed successfully');
      
      // Insert red flags into database
      if (aiAnalysis.redFlags && aiAnalysis.redFlags.length > 0) {
        const redFlagInserts: RedFlagInsert[] = aiAnalysis.redFlags.map(flag => ({
          contract_id: contract.id,
          category: flag.category,
          severity: flag.severity,
          title: flag.title,
          description: flag.description,
          clause: flag.clause,
          recommendation: flag.recommendation,
          risk_level: flag.riskLevel
        }));

        try {
          await insertRedFlags(supabase, redFlagInserts);
          console.log('Red flags inserted:', redFlagInserts.length);
        } catch (redFlagsError) {
          console.error('Red flags insertion error:', redFlagsError);
        }
      }

      // Insert recommendations into database
      if (aiAnalysis.recommendations && aiAnalysis.recommendations.length > 0) {
        const recommendationInserts: RecommendationInsert[] = aiAnalysis.recommendations.map((rec, index) => ({
          contract_id: contract.id,
          recommendation: rec,
          priority: index + 1
        }));

        try {
          await insertRecommendations(supabase, recommendationInserts);
          console.log('Recommendations inserted:', recommendationInserts.length);
        } catch (recommendationsError) {
          console.error('Recommendations insertion error:', recommendationsError);
        }
      }

      // Update contract with analysis results
      try {
        await updateContractAnalysis(supabase, contract.id, {
          contract_type: aiAnalysis.contractType,
          risk_score: aiAnalysis.riskScore,
          status: 'completed',
          summary: aiAnalysis.summary,
          analyzed_at: new Date().toISOString(),
        });
        console.log('Contract analysis updated successfully');
      } catch (updateError) {
        console.error('Contract update error:', updateError);
      }

      // Return analysis results
      const analysis = {
        id: contract.id,
        fileName: file.name,
        fileType: file.type.includes('pdf') ? 'PDF' : file.type.includes('word') ? 'Word' : 'Image',
        uploadedAt: contract.created_at,
        status: 'completed',
        contractType: aiAnalysis.contractType,
        riskScore: aiAnalysis.riskScore,
        summary: aiAnalysis.summary,
        redFlags: aiAnalysis.redFlags.map((flag, index) => ({
          id: (Date.now() + index).toString(),
          ...flag
        })),
        recommendations: aiAnalysis.recommendations
      };

      return NextResponse.json({ analysis });
      
    } catch (analysisError) {
      console.error('❌ AI analysis failed:', analysisError);
      
      // Update contract status to failed
      try {
        await updateContractAnalysis(supabase, contract.id, {
          status: 'failed',
          error_message: 'AI analysis failed. Please try again later.',
          analyzed_at: new Date().toISOString(),
        });
      } catch (updateError) {
        console.error('Failed to update contract status:', updateError);
      }
      
      // Return error to user
      return NextResponse.json(
        { 
          error: 'AI analysis failed', 
          message: 'Our AI service is currently unavailable. Please try again later.',
          details: String(analysisError)
        },
        { status: 503 } // Service Unavailable
      );
    }
  } catch (error) {
    console.error('Contract analysis error (unhandled):', error);
    return NextResponse.json(
      { error: 'Failed to analyze contract', details: String(error) },
      { status: 500 }
    );
  }
}