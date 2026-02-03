import { NextRequest, NextResponse } from 'next/server';
import { createSupabaseServerClient } from '@/lib/supabase/server';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const supabase = await createSupabaseServerClient();

    // Get current authenticated user
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError) {
      console.error('Auth error in contracts/[id] GET:', authError);
      return NextResponse.json(
        { error: 'Authentication failed while fetching contract' },
        { status: 401 }
      );
    }

    if (!user) {
      return NextResponse.json(
        { error: 'You must be logged in to view this contract.' },
        { status: 401 }
      );
    }

    const { data: contract, error } = await supabase
      .from('contracts')
      .select(
        `
        *,
        red_flags (
          id,
          category,
          severity,
          title,
          description,
          clause,
          recommendation,
          risk_level,
          created_at
        ),
        recommendations (
          id,
          recommendation,
          priority,
          created_at
        )
      `
      )
      .eq('id', id)
      .eq('user_id', user.id)
      .single();

    if (error) {
      console.error('Error fetching contract:', error);
      return NextResponse.json({ error: 'Contract not found' }, { status: 404 });
    }

    return NextResponse.json({ contract });
  } catch (error) {
    console.error('Contract API error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const supabase = await createSupabaseServerClient();

    // Get current authenticated user
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError) {
      console.error('Auth error in contracts/[id] DELETE:', authError);
      return NextResponse.json(
        { error: 'Authentication failed while deleting contract' },
        { status: 401 }
      );
    }

    if (!user) {
      return NextResponse.json(
        { error: 'You must be logged in to delete this contract.' },
        { status: 401 }
      );
    }

    // Delete the contract (cascading deletes will handle red_flags and recommendations)
    const { error } = await supabase
      .from('contracts')
      .delete()
      .eq('id', id)
      .eq('user_id', user.id);

    if (error) {
      console.error('Error deleting contract:', error);
      return NextResponse.json({ error: 'Failed to delete contract' }, { status: 500 });
    }

    return NextResponse.json({ message: 'Contract deleted successfully' });
  } catch (error) {
    console.error('Contract delete API error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}