export interface Database {
  public: {
    Tables: {
      contracts: {
        Row: {
          id: string;
          user_id: string;
          file_name: string;
          file_type: string;
          file_size: number | null;
          file_url: string | null;
          contract_type: string | null;
          risk_score: number | null;
          status: 'analyzing' | 'completed' | 'failed';
          summary: string | null;
          error_message: string | null;
          analyzed_at: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          file_name: string;
          file_type: string;
          file_size?: number | null;
          file_url?: string | null;
          contract_type?: string | null;
          risk_score?: number | null;
          status?: 'analyzing' | 'completed' | 'failed';
          summary?: string | null;
          error_message?: string | null;
          analyzed_at?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          file_name?: string;
          file_type?: string;
          file_size?: number | null;
          file_url?: string | null;
          contract_type?: string | null;
          risk_score?: number | null;
          status?: 'analyzing' | 'completed' | 'failed';
          summary?: string | null;
          error_message?: string | null;
          analyzed_at?: string | null;
          created_at?: string;
          updated_at?: string;
        };
      };
      red_flags: {
        Row: {
          id: string;
          contract_id: string;
          category: string;
          severity: 'low' | 'medium' | 'high' | 'critical';
          title: string;
          description: string | null;
          clause: string | null;
          recommendation: string | null;
          risk_level: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          contract_id: string;
          category: string;
          severity: 'low' | 'medium' | 'high' | 'critical';
          title: string;
          description?: string | null;
          clause?: string | null;
          recommendation?: string | null;
          risk_level?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          contract_id?: string;
          category?: string;
          severity?: 'low' | 'medium' | 'high' | 'critical';
          title?: string;
          description?: string | null;
          clause?: string | null;
          recommendation?: string | null;
          risk_level?: string | null;
          created_at?: string;
        };
      };
      recommendations: {
        Row: {
          id: string;
          contract_id: string;
          recommendation: string;
          priority: number;
          created_at: string;
        };
        Insert: {
          id?: string;
          contract_id: string;
          recommendation: string;
          priority?: number;
          created_at?: string;
        };
        Update: {
          id?: string;
          contract_id?: string;
          recommendation?: string;
          priority?: number;
          created_at?: string;
        };
      };
    };
  };
}

export type Contract = Database['public']['Tables']['contracts']['Row'];
export type RedFlag = Database['public']['Tables']['red_flags']['Row'];
export type Recommendation = Database['public']['Tables']['recommendations']['Row'];

export type ContractInsert = Database['public']['Tables']['contracts']['Insert'];
export type RedFlagInsert = Database['public']['Tables']['red_flags']['Insert'];
export type RecommendationInsert = Database['public']['Tables']['recommendations']['Insert'];

export type ContractUpdate = Database['public']['Tables']['contracts']['Update'];
export type RedFlagUpdate = Database['public']['Tables']['red_flags']['Update'];
export type RecommendationUpdate = Database['public']['Tables']['recommendations']['Update'];