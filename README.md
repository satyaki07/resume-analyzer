# Resume Analyzer

An AI-powered web app that scores your resume against any job description. Upload a PDF resume, paste a job description, and instantly get a match score, strengths, skill gaps, and actionable suggestions — powered by Google Gemini.

![Next.js](https://img.shields.io/badge/Next.js-16-black?style=flat-square)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?style=flat-square)
![Gemini](https://img.shields.io/badge/Google_Gemini-AI-4285F4?style=flat-square)

---

## Features

- **Match Score** — 0–100 score displayed as an animated circular ring
- **Strengths** — highlights resume points that align with the job requirements
- **Gaps** — identifies missing skills or experience
- **Suggestions** — specific, actionable improvements per area
- **PDF Parsing** — extracts text from uploaded PDF resumes automatically
- **Structured AI Output** — Gemini returns consistent JSON via response schema
- **Dark UI** — sleek dark-themed interface built with Tailwind CSS

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Framework | [Next.js 16](https://nextjs.org/) (App Router) |
| Styling | [Tailwind CSS v4](https://tailwindcss.com/) |
| AI Model | [Google Gemini 2.5 Flash](https://ai.google.dev/) |
| PDF Parsing | [pdf-parse](https://www.npmjs.com/package/pdf-parse) |
| Language | TypeScript |

---

## Getting Started

### Prerequisites

- Node.js 18+
- A free [Google Gemini API key](https://aistudio.google.com/apikey)

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/YOUR_USERNAME/resume-analyzer.git
   cd resume-analyzer
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**

   Create a `.env.local` file in the root of the project:
   ```env
   GEMINI_API_KEY=your_api_key_here
   ```

   Get a free API key at [aistudio.google.com/apikey](https://aistudio.google.com/apikey).

4. **Start the development server**
   ```bash
   npm run dev
   ```

5. Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## Usage

1. Click the upload area and select your resume as a **PDF file**
2. Paste the full **job description** into the text area
3. Click **Analyze Resume**
4. View your results:
   - Circular score ring (green = strong match, amber = moderate, red = low)
   - Summary of overall fit
   - Strengths aligned with the role
   - Gaps and missing qualifications
   - Specific improvement suggestions per area

---

## Project Structure

```
resume-analyzer/
├── app/
│   ├── api/
│   │   └── analyze/
│   │       └── route.ts      # POST handler — PDF parsing + Gemini call
│   ├── globals.css            # Dark theme base styles
│   ├── layout.tsx             # Root layout with fonts and metadata
│   └── page.tsx               # Main UI — form and results
├── public/                    # Static assets
├── .env.local                 # API key (not committed)
├── next.config.ts             # Next.js config (serverExternalPackages)
└── package.json
```

---

## Environment Variables

| Variable | Description |
|----------|-------------|
| `GEMINI_API_KEY` | Your Google Gemini API key from [AI Studio](https://aistudio.google.com/apikey) |

---

## License

MIT
