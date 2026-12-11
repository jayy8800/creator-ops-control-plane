import { NextResponse } from "next/server";
import { z } from "zod";
import { sendDiscordQaMessage } from "@/lib/integrations";

const QaFeedbackRequestSchema = z.object({
  clipId: z.string().min(1),
  creatorHandle: z.string().min(1),
  clipTitle: z.string().min(1),
  action: z.enum([
    "request_fix",
    "approve",
    "reject_duplicate",
    "request_analytics_proof",
    "spark_renewal_nudge",
    "sample_nudge",
  ]),
  message: z.string().min(4).max(1200),
  channelName: z.string().default("#submissions"),
});

export async function POST(req: Request) {
  try {
    const json = await req.json();
    const parsed = QaFeedbackRequestSchema.safeParse(json);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid QA feedback payload", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const delivery = await sendDiscordQaMessage({
      channelName: parsed.data.channelName,
      creatorHandle: parsed.data.creatorHandle,
      clipTitle: parsed.data.clipTitle,
      message: parsed.data.message,
    });

    return NextResponse.json({
      ok: true,
      clipId: parsed.data.clipId,
      action: parsed.data.action,
      channelName: parsed.data.channelName,
      mode: delivery.mode,
      deliveredAt: delivery.deliveredAt,
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to dispatch QA feedback" },
      { status: 500 }
    );
  }
}
