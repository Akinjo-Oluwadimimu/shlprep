export interface TableData {
  headers: string[];
  rows: (string | number)[][];
}

export interface Database {
  public: {
    Tables: {
      questions: {
        Row: {
          id: string;
          question_text: string;
          options: string[];
          correct_answer: number;
          explanation: string;
          difficulty: 'easy' | 'medium' | 'hard';
          category: string;
          table_data: TableData | null;
          question_type: 'text' | 'table';
          created_at: string;
        };
        Insert: {
          id?: string;
          question_text: string;
          options: string[];
          correct_answer: number;
          explanation: string;
          difficulty: 'easy' | 'medium' | 'hard';
          category: string;
          table_data?: TableData | null;
          question_type?: 'text' | 'table';
          created_at?: string;
        };
        Update: {
          id?: string;
          question_text?: string;
          options?: string[];
          correct_answer?: number;
          explanation?: string;
          difficulty?: 'easy' | 'medium' | 'hard';
          category?: string;
          table_data?: TableData | null;
          question_type?: 'text' | 'table';
          created_at?: string;
        };
      };
      user_attempts: {
        Row: {
          id: string;
          question_id: string;
          selected_answer: number;
          is_correct: boolean;
          time_taken: number;
          difficulty: 'easy' | 'medium' | 'hard';
          created_at: string;
        };
        Insert: {
          id?: string;
          question_id: string;
          selected_answer: number;
          is_correct: boolean;
          time_taken: number;
          difficulty: 'easy' | 'medium' | 'hard';
          created_at?: string;
        };
        Update: {
          id?: string;
          question_id?: string;
          selected_answer?: number;
          is_correct?: boolean;
          time_taken?: number;
          difficulty?: 'easy' | 'medium' | 'hard';
          created_at?: string;
        };
      };
    };
  };
}

export type Question = Database['public']['Tables']['questions']['Row'];
export type UserAttempt = Database['public']['Tables']['user_attempts']['Row'];
