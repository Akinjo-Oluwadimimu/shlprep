import { useState } from 'react';
import { supabase } from '../lib/supabase';
import { parseJSON, parseCSV, generateSampleJSON, generateSampleCSV } from '../lib/uploadParser';
import { Upload, Download, AlertCircle, CheckCircle2, FileJson, FileText } from 'lucide-react';

export function AdminUpload() {
  const [uploadFormat, setUploadFormat] = useState<'json' | 'csv'>('json');
  const [fileContent, setFileContent] = useState('');
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [progress, setProgress] = useState(0);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      setFileContent(event.target?.result as string);
      setMessage(null);
    };
    reader.readAsText(file);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fileContent.trim()) {
      setMessage({ type: 'error', text: 'Please provide question data' });
      return;
    }

    setUploading(true);
    setProgress(0);
    setMessage(null);

    try {
      const questions = uploadFormat === 'json' ? parseJSON(fileContent) : parseCSV(fileContent);

      if (questions.length === 0) {
        throw new Error('No valid questions found in the provided data');
      }

      for (let i = 0; i < questions.length; i++) {
        const q = questions[i];
        const { error } = await supabase.from('questions').insert({
          question_text: q.question_text,
          options: q.options,
          correct_answer: q.correct_answer,
          explanation: q.explanation,
          difficulty: q.difficulty,
          category: q.category,
          table_data: q.table_data || null,
          question_type: q.question_type || 'text',
        });

        if (error) throw error;
        setProgress(Math.round(((i + 1) / questions.length) * 100));
      }

      setMessage({
        type: 'success',
        text: `Successfully uploaded ${questions.length} question${questions.length !== 1 ? 's' : ''}`,
      });
      setFileContent('');
    } catch (error: any) {
      setMessage({ type: 'error', text: error.message || 'Upload failed' });
    } finally {
      setUploading(false);
      setProgress(0);
    }
  };

  const downloadSample = () => {
    const content = uploadFormat === 'json' ? generateSampleJSON() : generateSampleCSV();
    const extension = uploadFormat === 'json' ? 'json' : 'csv';
    const filename = `sample-questions.${extension}`;

    const element = document.createElement('a');
    element.setAttribute('href', `data:text/plain;charset=utf-8,${encodeURIComponent(content)}`);
    element.setAttribute('download', filename);
    element.style.display = 'none';
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
  };

  return (
    <div className="w-full max-w-4xl mx-auto p-8">
      <div className="bg-white rounded-lg shadow-lg p-8">
        <h2 className="text-3xl font-bold text-slate-900 mb-2">Upload Questions</h2>
        <p className="text-slate-600 mb-8">Bulk upload questions in JSON or CSV format</p>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="flex gap-4 mb-6">
            <button
              type="button"
              onClick={() => setUploadFormat('json')}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-all ${
                uploadFormat === 'json'
                  ? 'bg-blue-100 text-blue-700 border-2 border-blue-600'
                  : 'bg-slate-100 text-slate-700 border-2 border-slate-200'
              }`}
            >
              <FileJson className="w-5 h-5" />
              JSON Format
            </button>
            <button
              type="button"
              onClick={() => setUploadFormat('csv')}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-all ${
                uploadFormat === 'csv'
                  ? 'bg-blue-100 text-blue-700 border-2 border-blue-600'
                  : 'bg-slate-100 text-slate-700 border-2 border-slate-200'
              }`}
            >
              <FileText className="w-5 h-5" />
              CSV Format
            </button>
          </div>

          <div className="bg-slate-50 border-2 border-dashed border-slate-300 rounded-lg p-8 text-center">
            <div className="mb-4">
              <label className="flex flex-col items-center cursor-pointer">
                <Upload className="w-10 h-10 text-slate-400 mb-2" />
                <span className="text-sm font-medium text-slate-700">
                  Click to upload or drag and drop
                </span>
                <span className="text-xs text-slate-500 mt-1">
                  {uploadFormat === 'json' ? '.json files' : '.csv files'}
                </span>
                <input
                  type="file"
                  accept={uploadFormat === 'json' ? '.json' : '.csv'}
                  onChange={handleFileUpload}
                  className="hidden"
                />
              </label>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">
              Or paste content directly
            </label>
            <textarea
              value={fileContent}
              onChange={(e) => {
                setFileContent(e.target.value);
                setMessage(null);
              }}
              placeholder={
                uploadFormat === 'json'
                  ? '[\n  {\n    "question_text": "...",\n    "options": ["...", "..."],\n    "correct_answer": 0,\n    ...\n  }\n]'
                  : 'question_text,options,correct_answer,explanation,difficulty,category\n...'
              }
              className="w-full h-64 p-4 border-2 border-slate-300 rounded-lg font-mono text-sm text-slate-900 placeholder-slate-400 focus:border-blue-500 focus:outline-none"
            />
          </div>

          {message && (
            <div
              className={`p-4 rounded-lg flex items-start gap-3 ${
                message.type === 'success'
                  ? 'bg-green-50 border border-green-200'
                  : 'bg-red-50 border border-red-200'
              }`}
            >
              {message.type === 'success' ? (
                <CheckCircle2 className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
              ) : (
                <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
              )}
              <span className={message.type === 'success' ? 'text-green-700' : 'text-red-700'}>
                {message.text}
              </span>
            </div>
          )}

          {uploading && progress > 0 && (
            <div>
              <div className="flex justify-between items-center mb-2">
                <span className="text-sm font-medium text-slate-700">Uploading...</span>
                <span className="text-sm font-semibold text-blue-600">{progress}%</span>
              </div>
              <div className="h-2 bg-slate-200 rounded-full overflow-hidden">
                <div
                  className="h-full bg-blue-600 transition-all"
                  style={{ width: `${progress}%` }}
                />
              </div>
            </div>
          )}

          <div className="flex gap-3 pt-4">
            <button
              type="submit"
              disabled={uploading || !fileContent.trim()}
              className="flex-1 bg-blue-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-blue-700 disabled:bg-slate-300 disabled:cursor-not-allowed transition-all flex items-center justify-center gap-2"
            >
              <Upload className="w-5 h-5" />
              {uploading ? 'Uploading...' : 'Upload Questions'}
            </button>
            <button
              type="button"
              onClick={downloadSample}
              className="bg-slate-200 text-slate-700 px-6 py-3 rounded-lg font-semibold hover:bg-slate-300 transition-all flex items-center gap-2"
            >
              <Download className="w-5 h-5" />
              Download Sample
            </button>
          </div>
        </form>

        <div className="mt-8 pt-8 border-t border-slate-200">
          <h3 className="font-semibold text-slate-900 mb-4">Format Guide</h3>
          {uploadFormat === 'json' ? (
            <div className="bg-slate-50 rounded-lg p-4 text-sm text-slate-700 font-mono overflow-auto max-h-64">
              <pre>{generateSampleJSON()}</pre>
            </div>
          ) : (
            <div className="bg-slate-50 rounded-lg p-4 text-sm text-slate-700 overflow-auto max-h-64">
              <pre className="font-mono whitespace-pre-wrap break-words">{generateSampleCSV()}</pre>
            </div>
          )}
          {uploadFormat === 'csv' && (
            <div className="mt-4 text-sm text-slate-600">
              <p className="mb-2">CSV Format Notes:</p>
              <ul className="list-disc list-inside space-y-1">
                <li>Separate multiple options with pipe character: option1|option2|option3</li>
                <li>Wrap the entire options column in quotes</li>
                <li>For table data, use JSON format within the cell</li>
                <li>question_type should be either 'text' or 'table'</li>
              </ul>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
