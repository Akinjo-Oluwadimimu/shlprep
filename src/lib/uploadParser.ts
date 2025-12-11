import { Question, TableData } from './database.types';

interface RawQuestion {
  question_text: string;
  options: string[];
  correct_answer: number;
  explanation: string;
  difficulty: 'easy' | 'medium' | 'hard';
  category: string;
  table_data?: TableData;
  question_type?: 'text' | 'table';
}

export function parseJSON(jsonText: string): RawQuestion[] {
  try {
    const data = JSON.parse(jsonText);
    const questions = Array.isArray(data) ? data : [data];
    return questions.map((q) => validateQuestion(q));
  } catch (error) {
    throw new Error(`Invalid JSON: ${error}`);
  }
}

export function parseCSV(csvText: string): RawQuestion[] {
  const lines = csvText.trim().split('\n');
  if (lines.length < 2) {
    throw new Error('CSV must have at least a header row and one data row');
  }

  const headers = lines[0].split(',').map((h) => h.trim());
  const questions: RawQuestion[] = [];

  for (let i = 1; i < lines.length; i++) {
    const values = parseCSVLine(lines[i]);

    if (values.length === 0 || !values[0]) continue;

    const question: any = {};
    headers.forEach((header, index) => {
      const value = values[index]?.trim() || '';

      if (header === 'options') {
        question[header] = value.split('|').map((o) => o.trim());
      } else if (header === 'correct_answer') {
        question[header] = parseInt(value, 10);
      } else if (header === 'table_data') {
        question[header] = value ? JSON.parse(value) : null;
      } else if (header === 'question_type') {
        question[header] = value || 'text';
      } else {
        question[header] = value;
      }
    });

    questions.push(validateQuestion(question));
  }

  return questions;
}

function parseCSVLine(line: string): string[] {
  const result: string[] = [];
  let current = '';
  let insideQuotes = false;

  for (let i = 0; i < line.length; i++) {
    const char = line[i];

    if (char === '"') {
      insideQuotes = !insideQuotes;
    } else if (char === ',' && !insideQuotes) {
      result.push(current);
      current = '';
    } else {
      current += char;
    }
  }

  result.push(current);
  return result;
}

function validateQuestion(q: any): RawQuestion {
  const required = ['question_text', 'options', 'correct_answer', 'explanation', 'difficulty', 'category'];

  for (const field of required) {
    if (!(field in q) || q[field] === '') {
      throw new Error(`Missing required field: ${field}`);
    }
  }

  if (!Array.isArray(q.options)) {
    throw new Error('options must be an array');
  }

  if (typeof q.correct_answer !== 'number' || q.correct_answer < 0 || q.correct_answer >= q.options.length) {
    throw new Error(`correct_answer must be between 0 and ${q.options.length - 1}`);
  }

  const validDifficulties = ['easy', 'medium', 'hard'];
  if (!validDifficulties.includes(q.difficulty)) {
    throw new Error('difficulty must be easy, medium, or hard');
  }

  return {
    question_text: q.question_text,
    options: q.options,
    correct_answer: q.correct_answer,
    explanation: q.explanation,
    difficulty: q.difficulty,
    category: q.category,
    table_data: q.table_data || undefined,
    question_type: q.question_type || 'text',
  };
}

export function generateSampleJSON(): string {
  return JSON.stringify(
    [
      {
        question_text: 'All managers attend meetings. Sarah attends meetings. What can we conclude?',
        options: ['Sarah is a manager', 'Sarah might be a manager', 'Sarah is not a manager'],
        correct_answer: 1,
        explanation: 'Just because Sarah attends meetings does not mean she is a manager.',
        difficulty: 'easy',
        category: 'Logical Syllogism',
        question_type: 'text',
      },
      {
        question_text: 'Based on the table, what is the profit margin for Product B?',
        options: ['10%', '15%', '20%', '25%'],
        correct_answer: 2,
        explanation: 'Product B revenue is 500 and cost is 400, so profit is 100. Margin = 100/500 = 20%.',
        difficulty: 'medium',
        category: 'Table Analysis',
        question_type: 'table',
        table_data: {
          headers: ['Product', 'Revenue', 'Cost', 'Profit'],
          rows: [
            ['Product A', '1000', '700', '300'],
            ['Product B', '500', '400', '100'],
            ['Product C', '2000', '1200', '800'],
          ],
        },
      },
    ],
    null,
    2
  );
}

export function generateSampleCSV(): string {
  return `question_text,options,correct_answer,explanation,difficulty,category,question_type
"All managers attend meetings. Sarah attends meetings. What can we conclude?","Sarah is a manager|Sarah might be a manager|Sarah is not a manager",1,"Just because Sarah attends meetings does not mean she is a manager.",easy,"Logical Syllogism",text
"Based on the table, what is the profit margin for Product B?","10%|15%|20%|25%",2,"Product B revenue is 500 and cost is 400, margin = 100/500 = 20%.",medium,"Table Analysis",table`;
}
