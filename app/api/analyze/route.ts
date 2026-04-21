import { NextRequest, NextResponse } from "next/server";
import { GoogleGenerativeAI, SchemaType, type Schema } from "@google/generative-ai";

export const runtime = "nodejs";

type PdfParseResult = { text: string };
// eslint-disable-next-line @typescript-eslint/no-require-imports
const pdf = require("pdf-parse") as (buffer: Buffer) => Promise<PdfParseResult>;

const responseSchema: Schema = {
  type: SchemaType.OBJECT,
  properties: {
    score: {
      type: SchemaType.NUMBER,
      description: "Overall match score from 0 to 100",
    },
    summary: {
      type: SchemaType.STRING,
      description: "2-3 sentence summary of how well the resume fits the role",
    },
    strengths: {
      type: SchemaType.ARRAY,
      items: { type: SchemaType.STRING },
      description: "Resume strengths that match the job requirements",
    },
    gaps: {
      type: SchemaType.ARRAY,
      items: { type: SchemaType.STRING },
      description: "Missing skills or experience relative to the job",
    },
    suggestions: {
      type: SchemaType.ARRAY,
      items: {
        type: SchemaType.OBJECT,
        properties: {
          area: { type: SchemaType.STRING },
          suggestion: { type: SchemaType.STRING },
        },
        required: ["area", "suggestion"],
      },
      description: "Specific actionable improvements",
    },
  },
  required: ["score", "summary", "strengths", "gaps", "suggestions"],
};

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const file = formData.get("resume") as File | null;
    const jobDescription = formData.get("jobDescription") as string | null;

    if (!file || !jobDescription?.trim()) {
      return NextResponse.json(
        { error: "Missing resume or job description" },
        { status: 400 }
      );
    }

    const isPdf =
      file.type === "application/pdf" ||
      file.type === "application/octet-stream" ||
      file.name.toLowerCase().endsWith(".pdf");

    if (!isPdf) {
      return NextResponse.json(
        { error: "Resume must be a PDF file" },
        { status: 400 }
      );
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    const pdfData = await pdf(buffer);
    const resumeText = pdfData.text.trim();

    if (!resumeText) {
      return NextResponse.json(
        {
          error:
            "Could not extract text from PDF. Make sure it is not image-only.",
        },
        { status: 400 }
      );
    }

    const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!);

    const model = genAI.getGenerativeModel({
      model: "gemini-2.5-flash",
      systemInstruction:
        "You are an expert resume reviewer and career coach. Analyze resumes against job descriptions and provide detailed, actionable feedback.",
      generationConfig: {
        responseMimeType: "application/json",
        responseSchema,
      },
    });

    const prompt = `Analyze this resume against the job description below.

## Job Description
${jobDescription}

## Resume
${resumeText}`;

    const result = await model.generateContent(prompt);
    const parsed = JSON.parse(result.response.text());

    return NextResponse.json(parsed);
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    console.error("Analysis error:", message);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
