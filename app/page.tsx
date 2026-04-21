"use client";

import { useState, useRef } from "react";

type Suggestion = { area: string; suggestion: string };

type AnalysisResult = {
  score: number;
  summary: string;
  strengths: string[];
  gaps: string[];
  suggestions: Suggestion[];
};

function ScoreRing({ score }: { score: number }) {
  const radius = 54;
  const circumference = 2 * Math.PI * radius;
  const progress = (score / 100) * circumference;
  const color =
    score >= 70 ? "#10b981" : score >= 40 ? "#f59e0b" : "#ef4444";
  const label =
    score >= 80
      ? "Excellent Match"
      : score >= 60
      ? "Good Match"
      : score >= 40
      ? "Moderate Match"
      : "Low Match";

  return (
    <div className="flex flex-col items-center gap-3">
      <div className="relative w-36 h-36">
        <svg className="w-full h-full -rotate-90" viewBox="0 0 128 128">
          <circle
            cx="64"
            cy="64"
            r={radius}
            fill="none"
            stroke="#1e1e24"
            strokeWidth="10"
          />
          <circle
            cx="64"
            cy="64"
            r={radius}
            fill="none"
            stroke={color}
            strokeWidth="10"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={circumference - progress}
            style={{ transition: "stroke-dashoffset 0.8s ease" }}
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span
            className="text-4xl font-bold tabular-nums"
            style={{ color }}
          >
            {score}
          </span>
          <span className="text-xs text-zinc-500 font-medium">/100</span>
        </div>
      </div>
      <span className="text-sm font-semibold" style={{ color }}>
        {label}
      </span>
    </div>
  );
}

export default function Home() {
  const [file, setFile] = useState<File | null>(null);
  const [jobDescription, setJobDescription] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!file) return setError("Please upload a resume PDF");
    if (!jobDescription.trim()) return setError("Please enter a job description");

    setLoading(true);
    setError(null);
    setResult(null);

    const formData = new FormData();
    formData.append("resume", file);
    formData.append("jobDescription", jobDescription);

    try {
      const res = await fetch("/api/analyze", { method: "POST", body: formData });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Analysis failed");
      setResult(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen" style={{ background: "#0c0c0e" }}>
      {/* Header */}
      <header
        className="border-b"
        style={{ borderColor: "#1e1e24", background: "rgba(12,12,14,0.8)", backdropFilter: "blur(12px)", position: "sticky", top: 0, zIndex: 10 }}
      >
        <div className="max-w-5xl mx-auto px-6 py-4 flex items-center justify-between">
          <div>
            <h1 className="text-lg font-semibold tracking-tight" style={{ color: "#f0f0f0" }}>
              Resume<span style={{ color: "#6366f1" }}>Analyzer</span>
            </h1>
            <p className="text-xs mt-0.5" style={{ color: "#555560" }}>
              AI-powered resume scoring
            </p>
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-6 py-10">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">

          {/* ── Left: Form ── */}
          <form onSubmit={handleSubmit} className="space-y-5">

            {/* Upload */}
            <div>
              <label className="block text-sm font-medium mb-2" style={{ color: "#a0a0b0" }}>
                Resume
              </label>
              <div
                onClick={() => fileInputRef.current?.click()}
                className="relative rounded-xl cursor-pointer transition-all duration-200 group"
                style={{
                  border: file ? "1px solid #6366f1" : "1px dashed #2a2a38",
                  background: file ? "rgba(99,102,241,0.05)" : "#111116",
                  padding: "28px 24px",
                }}
                onMouseEnter={e => {
                  if (!file) (e.currentTarget as HTMLDivElement).style.borderColor = "#3a3a50";
                }}
                onMouseLeave={e => {
                  if (!file) (e.currentTarget as HTMLDivElement).style.borderColor = "#2a2a38";
                }}
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".pdf,application/pdf"
                  className="hidden"
                  onChange={e => { setFile(e.target.files?.[0] ?? null); setError(null); }}
                />
                <div className="flex items-center gap-4">
                  <div
                    className="w-10 h-10 rounded-lg flex items-center justify-center shrink-0 text-lg"
                    style={{ background: file ? "rgba(99,102,241,0.15)" : "#1a1a22" }}
                  >
                    {file ? "📄" : "⬆"}
                  </div>
                  <div>
                    {file ? (
                      <>
                        <p className="text-sm font-medium" style={{ color: "#e0e0f0" }}>{file.name}</p>
                        <p className="text-xs mt-0.5" style={{ color: "#555560" }}>
                          {(file.size / 1024).toFixed(1)} KB · click to replace
                        </p>
                      </>
                    ) : (
                      <>
                        <p className="text-sm font-medium" style={{ color: "#c0c0d0" }}>Upload your resume</p>
                        <p className="text-xs mt-0.5" style={{ color: "#555560" }}>PDF files only</p>
                      </>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Job Description */}
            <div>
              <label className="block text-sm font-medium mb-2" style={{ color: "#a0a0b0" }}>
                Job Description
              </label>
              <textarea
                value={jobDescription}
                onChange={e => { setJobDescription(e.target.value); setError(null); }}
                placeholder="Paste the full job description here…"
                rows={13}
                className="w-full rounded-xl px-4 py-3 text-sm resize-none outline-none transition-all duration-200"
                style={{
                  background: "#111116",
                  border: "1px solid #2a2a38",
                  color: "#e0e0f0",
                  caretColor: "#6366f1",
                }}
                onFocus={e => (e.currentTarget.style.borderColor = "#6366f1")}
                onBlur={e => (e.currentTarget.style.borderColor = "#2a2a38")}
              />
            </div>

            {/* Error */}
            {error && (
              <div
                className="rounded-lg px-4 py-3 text-sm"
                style={{ background: "rgba(239,68,68,0.08)", border: "1px solid rgba(239,68,68,0.2)", color: "#f87171" }}
              >
                {error}
              </div>
            )}

            {/* Submit */}
            <button
              type="submit"
              disabled={loading}
              className="w-full h-11 rounded-xl text-sm font-semibold tracking-wide transition-all duration-200"
              style={{
                background: loading ? "#2a2a38" : "linear-gradient(135deg, #6366f1, #8b5cf6)",
                color: loading ? "#555560" : "#fff",
                cursor: loading ? "not-allowed" : "pointer",
                boxShadow: loading ? "none" : "0 0 24px rgba(99,102,241,0.25)",
              }}
            >
              {loading ? (
                <span className="flex items-center justify-center gap-2">
                  <span
                    className="w-4 h-4 rounded-full border-2 animate-spin"
                    style={{ borderColor: "#555560", borderTopColor: "#a0a0b0" }}
                  />
                  Analyzing…
                </span>
              ) : (
                "Analyze Resume"
              )}
            </button>
          </form>

          {/* ── Right: Results ── */}
          <div>
            {!loading && !result && (
              <div
                className="flex flex-col items-center justify-center h-80 rounded-2xl gap-3"
                style={{ border: "1px dashed #1e1e28", background: "#0e0e12" }}
              >
                <div className="text-3xl opacity-30">✦</div>
                <p className="text-sm" style={{ color: "#404050" }}>
                  Results will appear here
                </p>
              </div>
            )}

            {loading && (
              <div
                className="flex flex-col items-center justify-center h-80 rounded-2xl gap-4"
                style={{ border: "1px solid #1e1e28", background: "#0e0e12" }}
              >
                <div
                  className="w-10 h-10 rounded-full border-2 animate-spin"
                  style={{ borderColor: "#2a2a38", borderTopColor: "#6366f1" }}
                />
                <p className="text-sm" style={{ color: "#555560" }}>Analyzing your resume…</p>
              </div>
            )}

            {result && !loading && (
              <div className="space-y-4">

                {/* Score card */}
                <div
                  className="rounded-2xl p-6"
                  style={{ background: "#111116", border: "1px solid #1e1e28" }}
                >
                  <ScoreRing score={result.score} />
                  <p className="text-sm text-center mt-4 leading-relaxed" style={{ color: "#80808e" }}>
                    {result.summary}
                  </p>
                </div>

                {/* Strengths */}
                {result.strengths.length > 0 && (
                  <div
                    className="rounded-2xl p-5"
                    style={{ background: "#111116", border: "1px solid #1e1e28" }}
                  >
                    <h3 className="text-xs font-semibold uppercase tracking-widest mb-4" style={{ color: "#555560" }}>
                      Strengths
                    </h3>
                    <ul className="space-y-2.5">
                      {result.strengths.map((s, i) => (
                        <li key={i} className="flex gap-3 text-sm" style={{ color: "#c0c0d0" }}>
                          <span className="mt-0.5 text-xs shrink-0" style={{ color: "#10b981" }}>✓</span>
                          {s}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* Gaps */}
                {result.gaps.length > 0 && (
                  <div
                    className="rounded-2xl p-5"
                    style={{ background: "#111116", border: "1px solid #1e1e28" }}
                  >
                    <h3 className="text-xs font-semibold uppercase tracking-widest mb-4" style={{ color: "#555560" }}>
                      Gaps
                    </h3>
                    <ul className="space-y-2.5">
                      {result.gaps.map((g, i) => (
                        <li key={i} className="flex gap-3 text-sm" style={{ color: "#c0c0d0" }}>
                          <span className="mt-0.5 text-xs shrink-0" style={{ color: "#ef4444" }}>✗</span>
                          {g}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* Suggestions */}
                {result.suggestions.length > 0 && (
                  <div
                    className="rounded-2xl p-5"
                    style={{ background: "#111116", border: "1px solid #1e1e28" }}
                  >
                    <h3 className="text-xs font-semibold uppercase tracking-widest mb-4" style={{ color: "#555560" }}>
                      Suggestions
                    </h3>
                    <ul className="space-y-4">
                      {result.suggestions.map((s, i) => (
                        <li key={i} className="text-sm leading-relaxed">
                          <div
                            className="inline-block text-xs font-semibold px-2 py-0.5 rounded-md mb-1"
                            style={{ background: "rgba(99,102,241,0.12)", color: "#818cf8" }}
                          >
                            {s.area}
                          </div>
                          <p style={{ color: "#90909e" }}>{s.suggestion}</p>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
