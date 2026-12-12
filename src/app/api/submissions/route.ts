import { NextResponse } from "next/server";
import { z } from "zod";
import { fetchLiveSubmissions, insertLiveSubmission } from "@/lib/submissions-store";
import { getIntegrationEnvStatus, getSupabaseKeyRole } from "@/lib/supabase-admin";

const CreateSubmissionSchema = z.object({
  creatorHandle: z.string().trim().min(2).max(80),
  socialHandle: z.string().trim().max(80).default(""),
  clientName: z.string().trim().min(2).max(120),
  briefRef: z.string().trim().max(120).default("Intake Form"),
  clipTitle: z.string().trim().min(2).max(160),
  videoUrl: z
    .string()
    .trim()
    .url("Enter a valid https:// video link (Google Drive, TikTok, Loom, or R2)."),
  durationSeconds: z.coerce.number().int().min(3).max(600).default(30),
  transcriptSnippet: z.string().trim().min(4).max(2000),
});

export async function GET() {
  const env = getIntegrationEnvStatus();
  const { connected, clips, error } = await fetchLiveSubmissions();
  return NextResponse.json({
    ok: !error,
    supabaseConfigured: env.supabaseConfigured,
    keyRole: getSupabaseKeyRole(),
    connected,
    count: clips.length,
    submissions: clips,
    error,
  });
}

export async function POST(req: Request) {
  try {
    const json = await req.json();
    const parsed = CreateSubmissionSchema.safeParse(json);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Please check the submission fields.", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const result = await insertLiveSubmission(parsed.data);
    if (!result.ok || !result.submission) {
      const env = getIntegrationEnvStatus();
      return NextResponse.json(
        {
          error: result.error || "Failed to save submission.",
          supabaseConfigured: env.supabaseConfigured,
        },
        { status: env.supabaseConfigured ? 500 : 503 }
      );
    }

    return NextResponse.json(
      {
        ok: true,
        duplicateDetected: Boolean(result.duplicateDetected),
        submission: result.submission,
      },
      { status: 201 }
    );
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Unexpected error creating submission" },
      { status: 500 }
    );
  }
}
