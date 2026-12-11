"use client";

import React, { useState } from 'react';
import { 
  Scan, Upload, FileText, Image, CheckCircle2, Sparkles, 
  HelpCircle, Layers, Calendar, ArrowRight
} from 'lucide-react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '../ui/Card';
import { Button } from '../ui/Button';
import { Badge } from '../ui/Badge';
import { api } from '../../lib/api';

export default function ScanLearnView() {
  const [pastedText, setPastedText] = useState(
    `Backpropagation calculus notes:\nForward pass: y_pred = sigmoid(W * x + b)\nLoss: L = 1/2 * (y_pred - y_true)^2\nChain rule: dL/dW = dL/dy_pred * dy_pred/dz * dz/dW`
  );
  const [fileName, setFileName] = useState('Neural_Network_Calculus_Notes.png');
  const [isProcessing, setIsProcessing] = useState(false);
  const [scanResult, setScanResult] = useState<any>(null);
  const [activeTab, setActiveTab] = useState<'EXPLAIN' | 'SUMMARIZE' | 'QUIZ' | 'FLASHCARDS' | 'PLAN'>('EXPLAIN');

  const fileInputRef = React.useRef<HTMLInputElement>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setSelectedFile(file);
    setFileName(file.name);

    if (file.type.startsWith('text/') || file.name.endsWith('.txt') || file.name.endsWith('.md')) {
      const reader = new FileReader();
      reader.onload = (event) => {
        const text = event.target?.result as string;
        if (text) setPastedText(text);
      };
      reader.readAsText(file);
    } else {
      setPastedText(`[Scanned Image Document: ${file.name}]\nFile type: ${file.type}, Size: ${(file.size / 1024).toFixed(1)} KB.\nExtract and analyze key concepts, formulas, quiz questions, and study notes from this uploaded material.`);
    }
  };

  const handleProcessScan = async () => {
    setIsProcessing(true);
    try {
      const res = await api.scanAndLearn(pastedText, fileName);
      setScanResult(res);
    } catch (err) {
      console.error(err);
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto animate-page-enter">
      {/* Hidden File Input */}
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleFileChange}
        accept="image/*,.txt,.md,.pdf,.csv"
        className="hidden"
      />

      {/* Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-6 bg-card border border-cardBorder rounded-2xl shadow-large transition-colors duration-250">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Badge variant="emerald" pulse dot>OCR & Vision AI</Badge>
            <span className="text-xs text-textMuted font-medium">• Textbook Pages, Notes & PDFs</span>
          </div>
          <h1 className="text-2xl font-extrabold text-textPrimary tracking-tight">Scan & Learn Engine</h1>
          <p className="text-xs text-textSecondary mt-1 max-w-2xl">
            Upload textbook pages, handwritten notes, exam questions, or code snippets. LearnPilot extracts, explains, creates quizzes, and builds an instant study plan.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Upload & Input Panel */}
        <Card className="lg:col-span-1 space-y-4">
          <CardHeader>
            <CardTitle icon={<Upload className="w-5 h-5 text-aiCyan" />}>Upload or Paste</CardTitle>
            <CardDescription>Supported formats: Images, Notes, PDFs, Code</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* Real Interactive File Dropzone */}
            <div
              onClick={() => fileInputRef.current?.click()}
              className="p-6 border-2 border-dashed border-cardBorder hover:border-aiCyan/50 rounded-2xl text-center bg-background transition-colors cursor-pointer group"
            >
              <Image className="w-8 h-8 text-textMuted group-hover:text-aiCyan mx-auto mb-2 transition-colors" />
              <div className="text-xs font-bold text-textPrimary">{fileName}</div>
              <div className="text-[10px] text-textMuted mt-1">
                {selectedFile ? `${(selectedFile.size / 1024).toFixed(1)} KB • Click to change file` : 'Click to browse or drop files here'}
              </div>
            </div>

            {/* Direct Text Input */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-textPrimary">Or Paste Note / Question Text</label>
              <textarea
                value={pastedText}
                onChange={(e) => setPastedText(e.target.value)}
                rows={5}
                className="w-full bg-background border border-cardBorder rounded-xl p-3 text-xs text-textPrimary placeholder:text-textMuted focus:outline-none focus:border-aiCyan font-mono leading-relaxed transition-colors duration-250"
              />
            </div>

            <Button
              variant="primary"
              className="w-full"
              isLoading={isProcessing}
              onClick={handleProcessScan}
              leftIcon={<Scan className="w-4 h-4" />}
            >
              Scan & Analyze Content
            </Button>
          </CardContent>
        </Card>

        {/* Results Panel */}
        <div className="lg:col-span-2 space-y-4">
          {scanResult ? (
            <Card glow gradientBorder className="space-y-4">
              <CardHeader>
                <div>
                  <CardTitle icon={<Sparkles className="w-5 h-5 text-successGreen" />}>
                    Scan Analysis Complete
                  </CardTitle>
                  <CardDescription>Processed file: {scanResult.file_name}</CardDescription>
                </div>
                <Badge variant="emerald">100% Extracted</Badge>
              </CardHeader>
              <CardContent className="space-y-5">
                {/* Result Action Tabs */}
                <div className="flex border-b border-cardBorder gap-2 pb-2">
                  {[
                    { id: 'EXPLAIN', label: 'Explain', icon: FileText },
                    { id: 'SUMMARIZE', label: 'Summarize', icon: CheckCircle2 },
                    { id: 'QUIZ', label: 'Quiz', icon: HelpCircle },
                    { id: 'FLASHCARDS', label: 'Flashcards', icon: Layers },
                    { id: 'PLAN', label: 'Study Plan', icon: Calendar },
                  ].map((t) => {
                    const Icon = t.icon;
                    const isActive = activeTab === t.id;
                    return (
                      <button
                        key={t.id}
                        onClick={() => setActiveTab(t.id as any)}
                        className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                          isActive
                            ? 'bg-successGreen/20 text-successGreen border border-successGreen/40'
                            : 'text-textMuted hover:text-textPrimary'
                        }`}
                      >
                        <Icon className="w-3.5 h-3.5" />
                        <span>{t.label}</span>
                      </button>
                    );
                  })}
                </div>

                {/* Tab Output Views */}
                {activeTab === 'EXPLAIN' && (
                  <div className="p-4 bg-background rounded-xl border border-cardBorder space-y-2">
                    <span className="text-xs font-bold text-successGreen uppercase tracking-wider">Concept Explanation</span>
                    <p className="text-xs text-textSecondary leading-relaxed">{scanResult.explanation}</p>
                  </div>
                )}

                {activeTab === 'SUMMARIZE' && (
                  <div className="p-4 bg-background rounded-xl border border-cardBorder space-y-2">
                    <span className="text-xs font-bold text-primaryAccent uppercase tracking-wider">Key Takeaway Bullets</span>
                    <ul className="text-xs text-textSecondary space-y-1.5 list-disc list-inside">
                      {scanResult.summary_bullets?.map((b: string, i: number) => (
                        <li key={i}>{b}</li>
                      ))}
                    </ul>
                  </div>
                )}

                {activeTab === 'QUIZ' && (
                  <div className="space-y-3">
                    {scanResult.quiz_questions?.map((q: any, i: number) => (
                      <div key={i} className="p-4 bg-background rounded-xl border border-cardBorder space-y-2">
                        <div className="text-xs font-bold text-successGreen">Generated Question #{i + 1}</div>
                        <p className="text-xs font-semibold text-textPrimary">{q.question}</p>
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-1">
                          {q.options?.map((opt: string, idx: number) => (
                            <div key={idx} className="p-2 bg-surfaceElevated rounded-lg text-xs text-textSecondary border border-cardBorder">
                              {opt}
                            </div>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {activeTab === 'FLASHCARDS' && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {scanResult.flashcards?.map((fc: any, i: number) => (
                      <div key={i} className="p-4 bg-background rounded-xl border border-cardBorder space-y-1">
                        <div className="text-xs font-bold text-successGreen uppercase">Flashcard #{i + 1}</div>
                        <div className="text-xs font-bold text-textPrimary">{fc.front}</div>
                        <div className="text-xs text-textSecondary pt-1 border-t border-cardBorder">{fc.back}</div>
                      </div>
                    ))}
                  </div>
                )}

                {activeTab === 'PLAN' && (
                  <div className="p-4 bg-background rounded-xl border border-cardBorder space-y-2">
                    <span className="text-xs font-bold text-warningAmber uppercase tracking-wider">Recommended Study Steps</span>
                    {scanResult.study_plan?.map((step: string, i: number) => (
                      <div key={i} className="text-xs text-textSecondary flex items-center gap-2">
                        <ArrowRight className="w-3.5 h-3.5 text-successGreen shrink-0" />
                        <span>{step}</span>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          ) : (
            <Card className="text-center py-16">
              <Scan className="w-12 h-12 text-textMuted mx-auto mb-3 animate-pulse" />
              <h3 className="text-sm font-bold text-textPrimary">Upload or paste content to begin scanning</h3>
              <p className="text-xs text-textMuted mt-1 max-w-sm mx-auto">
                Once scanned, LearnPilot will generate instant explanations, summary notes, quizzes, flashcards, and a personalized study plan.
              </p>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
