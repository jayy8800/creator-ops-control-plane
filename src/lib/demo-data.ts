import type { CreatorPayoutInput } from "./payout-engine";
import { evaluateVideoBriefCompliance, type VideoQaResult } from "./video-qa";

export interface DemoSubmissionClip {
  id: string;
  creatorId: string;
  creatorHandle: string;
  clientName: string;
  briefRef: string;
  clipTitle: string;
  durationLabel: string;
  durationSeconds: number;
  flaggedTimestamp: string;
  flaggedSeconds: number;
  transcriptSnippet: string;
  qaStatus: "pending_qa" | "approved" | "revision_requested";
  baseRateCents: number;
  streakText: string;
  w9Label: string;
  payoutRailLabel: string;
  qaResult: VideoQaResult;
}

export function buildInitialQaSubmissions(): DemoSubmissionClip[] {
  const rawClips = [
    {
      id: "clip-sofia-hook-b",
      creatorId: "cr-sofia",
      creatorHandle: "@sofia.ugc",
      clientName: "CalAI",
      briefRef: "Airtable Brief #CA-412",
      clipTitle: "CalAI · Hook Variant B",
      durationLabel: "0:34",
      durationSeconds: 34,
      flaggedTimestamp: "0:14",
      flaggedSeconds: 14,
      transcriptSnippet:
        "This app is clinically guaranteed to melt 10 lbs in two weeks if you scan every meal.",
      hookLandedSeconds: 1.4,
      appScreenVisibleSeconds: 2,
      audioClear: true,
      qaStatus: "pending_qa" as const,
      baseRateCents: 1000,
      streakText: "19 / 21 days ($300 unlock)",
      w9Label: "Verified on file",
      payoutRailLabel: "Wise Business (Friday)",
    },
    {
      id: "clip-marcus-19",
      creatorId: "cr-marcus",
      creatorHandle: "@marcus.clips",
      clientName: "HydrateApp",
      briefRef: "Airtable Brief #HY-208",
      clipTitle: "HydrateApp · UGC #19",
      durationLabel: "0:28",
      durationSeconds: 28,
      flaggedTimestamp: "0:11",
      flaggedSeconds: 11,
      transcriptSnippet:
        "I set my daily hydration reminders inside HydrateApp and finally stopped crashing at 3pm.",
      hookLandedSeconds: 1.8,
      appScreenVisibleSeconds: 2,
      audioClear: true,
      qaStatus: "approved" as const,
      baseRateCents: 1000,
      streakText: "18 / 21 days",
      w9Label: "Verified on file",
      payoutRailLabel: "Dots Instant (Friday)",
    },
    {
      id: "clip-tessa-morning",
      creatorId: "cr-tessa",
      creatorHandle: "@tessa.creates",
      clientName: "GlowTrack",
      briefRef: "Airtable Brief #GT-109",
      clipTitle: "GlowTrack · Morning Routine",
      durationLabel: "0:41",
      durationSeconds: 41,
      flaggedTimestamp: "0:03",
      flaggedSeconds: 3,
      transcriptSnippet:
        "Good morning guys, today I want to slowly walk through my whole bathroom counter before showing the app.",
      hookLandedSeconds: 6.2,
      appScreenVisibleSeconds: 12,
      audioClear: true,
      qaStatus: "pending_qa" as const,
      baseRateCents: 1000,
      streakText: "14 / 21 days",
      w9Label: "Verified on file",
      payoutRailLabel: "Wise Business (Friday)",
    },
    {
      id: "clip-kai-gym",
      creatorId: "cr-kai",
      creatorHandle: "@kai.tok",
      clientName: "CalAI",
      briefRef: "Airtable Brief #CA-415",
      clipTitle: "CalAI · Gym POV #07",
      durationLabel: "0:22",
      durationSeconds: 22,
      flaggedTimestamp: "0:10",
      flaggedSeconds: 10,
      transcriptSnippet:
        "Point your camera at your post-workout bowl and CalAI logs protein and calories in two seconds.",
      hookLandedSeconds: 1.2,
      appScreenVisibleSeconds: 2,
      audioClear: true,
      qaStatus: "approved" as const,
      baseRateCents: 1000,
      streakText: "21 / 21 days ($300 unlocked)",
      w9Label: "Verified on file",
      payoutRailLabel: "Wise Business (Friday)",
    },
    {
      id: "clip-nina-receipt",
      creatorId: "cr-nina",
      creatorHandle: "@nina.daily",
      clientName: "Spendly",
      briefRef: "Airtable Brief #SP-088",
      clipTitle: "Spendly · Receipt Hack",
      durationLabel: "0:31",
      durationSeconds: 31,
      flaggedTimestamp: "0:09",
      flaggedSeconds: 9,
      transcriptSnippet:
        "Every time I leave Trader Joe's I snap my receipt in Spendly so nothing surprises my budget.",
      hookLandedSeconds: 1.6,
      appScreenVisibleSeconds: 3,
      audioClear: true,
      qaStatus: "approved" as const,
      baseRateCents: 1000,
      streakText: "15 / 21 days",
      w9Label: "Verified on file",
      payoutRailLabel: "Wise Business (Friday)",
    },
  ];

  return rawClips.map((c) => ({
    ...c,
    qaResult: evaluateVideoBriefCompliance({
      creatorHandle: c.creatorHandle,
      clientName: c.clientName,
      transcriptSnippet: c.transcriptSnippet,
      flaggedTimestamp: c.flaggedTimestamp,
      flaggedSeconds: c.flaggedSeconds,
      hookLandedSeconds: c.hookLandedSeconds,
      appScreenVisibleSeconds: c.appScreenVisibleSeconds,
      audioClear: c.audioClear,
    }),
  }));
}

/**
 * Seeded Week 49 Agency Roster (accountant-exact integer-cent math).
 * @sofia.ugc exact sum: $510 + $510 + $220 + $180 = $1,420.00.
 * @maya.creates catches 142k views @ 0.04% engagement -> $850 HOLD_FOR_AUDIT.
 * @devon.ugc crosses $600 threshold without W-9 -> $640 MISSING_W9 hold.
 */
export const DEMO_CREATOR_ROSTER: CreatorPayoutInput[] = [
  {
    id: "cr-sofia",
    handle: "@sofia.ugc",
    displayName: "Sofia Alvarez",
    w9Status: "verified",
    payoutRail: "wise",
    payoutLast4: "4812",
    streakDays: 19,
    streakTarget: 21,
    streakBonusCents: 30_000,
    baselineEngagementRate: 0.052,
    priorBatchBaseVideos: 17,
    videos: [
      {
        id: "sof-1",
        clipTitle: "CalAI · Macro Scanner POV #14",
        clientName: "CalAI",
        qaStatus: "approved",
        views: 148_200,
        likes: 7_410,
        comments: 312,
        shares: 290,
        baseRateCents: 1_000,
        overrideMilestoneCents: 50_000,
        milestoneLabel: "100k+ view milestone",
      },
      {
        id: "sof-2",
        clipTitle: "CalAI · Late Night Snack #11",
        clientName: "CalAI",
        qaStatus: "approved",
        views: 112_400,
        likes: 5_620,
        comments: 215,
        shares: 198,
        baseRateCents: 1_000,
        overrideMilestoneCents: 50_000,
        milestoneLabel: "100k+ view milestone",
      },
      {
        id: "sof-3",
        clipTitle: "HydrateApp · Morning Desk #04",
        clientName: "HydrateApp",
        qaStatus: "approved",
        views: 57_800,
        likes: 2_890,
        comments: 110,
        shares: 96,
        baseRateCents: 1_000,
        overrideMilestoneCents: 21_000,
        milestoneLabel: "50k+ view milestone",
      },
      {
        id: "sof-4",
        clipTitle: "CalAI · Weekly Base Clips (18 clips)",
        clientName: "CalAI",
        qaStatus: "approved",
        views: 42_600,
        likes: 2_140,
        comments: 84,
        shares: 61,
        baseRateCents: 18_000,
        overrideMilestoneCents: 0,
        milestoneLabel: "18 approved base clips ($10 each)",
      },
      {
        id: "sof-5",
        clipTitle: "CalAI · Hook Variant B (Draft)",
        clientName: "CalAI",
        qaStatus: "revision_requested",
        views: 0,
        likes: 0,
        comments: 0,
        shares: 0,
        baseRateCents: 1_000,
      },
    ],
  },
  {
    id: "cr-marcus",
    handle: "@marcus.clips",
    displayName: "Marcus Vance",
    w9Status: "verified",
    payoutRail: "dots",
    payoutLast4: "9031",
    streakDays: 18,
    streakTarget: 21,
    streakBonusCents: 30_000,
    baselineEngagementRate: 0.058,
    priorBatchBaseVideos: 16,
    videos: [
      {
        id: "mar-1",
        clipTitle: "HydrateApp · Desk Reset #19",
        clientName: "HydrateApp",
        qaStatus: "approved",
        views: 194_200,
        likes: 10_920,
        comments: 510,
        shares: 420,
        baseRateCents: 18_000,
        overrideMilestoneCents: 75_000,
        milestoneLabel: "150k+ performance tier",
      },
    ],
  },
  {
    id: "cr-maya",
    handle: "@maya.creates",
    displayName: "Maya Brooks",
    w9Status: "verified",
    payoutRail: "wise",
    payoutLast4: "7720",
    streakDays: 12,
    streakTarget: 21,
    streakBonusCents: 30_000,
    baselineEngagementRate: 0.042,
    priorBatchBaseVideos: 11,
    videos: [
      {
        id: "may-1",
        clipTitle: "CalAI · Clip #88 (Anomaly)",
        clientName: "CalAI",
        qaStatus: "approved",
        views: 142_000,
        likes: 57,
        comments: 0,
        shares: 0,
        baseRateCents: 12_000,
        overrideMilestoneCents: 85_000,
        milestoneLabel: "Suspected view spike bonus",
      },
    ],
  },
  {
    id: "cr-devon",
    handle: "@devon.ugc",
    displayName: "Devon Morales",
    w9Status: "missing",
    payoutRail: "wise",
    payoutLast4: "1104",
    streakDays: 14,
    streakTarget: 21,
    streakBonusCents: 30_000,
    baselineEngagementRate: 0.048,
    priorBatchBaseVideos: 13,
    videos: [
      {
        id: "dev-1",
        clipTitle: "Spendly · Grocery Split (14 clips)",
        clientName: "Spendly",
        qaStatus: "approved",
        views: 96_800,
        likes: 4_310,
        comments: 195,
        shares: 140,
        baseRateCents: 14_000,
        overrideMilestoneCents: 50_000,
        milestoneLabel: "100k cumulative milestone",
      },
    ],
  },
  {
    id: "cr-kai",
    handle: "@kai.tok",
    displayName: "Kai Takahashi",
    w9Status: "verified",
    payoutRail: "wise",
    payoutLast4: "6409",
    streakDays: 21,
    streakTarget: 21,
    streakBonusCents: 30_000,
    baselineEngagementRate: 0.071,
    priorBatchBaseVideos: 23,
    videos: [
      {
        id: "kai-1",
        clipTitle: "CalAI · Gym POV Series (24 clips)",
        clientName: "CalAI",
        qaStatus: "approved",
        views: 482_900,
        likes: 31_400,
        comments: 1_820,
        shares: 1_540,
        baseRateCents: 24_000,
        overrideMilestoneCents: 150_000,
        milestoneLabel: "400k+ breakout milestone",
      },
    ],
  },
  {
    id: "cr-nina",
    handle: "@nina.daily",
    displayName: "Nina Patel",
    w9Status: "verified",
    payoutRail: "wise",
    payoutLast4: "3390",
    streakDays: 15,
    streakTarget: 21,
    streakBonusCents: 30_000,
    baselineEngagementRate: 0.046,
    priorBatchBaseVideos: 14,
    videos: [
      {
        id: "nin-1",
        clipTitle: "Spendly · Receipt Hack Series (15 clips)",
        clientName: "Spendly",
        qaStatus: "approved",
        views: 128_500,
        likes: 5_400,
        comments: 310,
        shares: 205,
        baseRateCents: 15_000,
        overrideMilestoneCents: 40_000,
        milestoneLabel: "100k+ campaign bonus",
      },
    ],
  },
];

// Remaining 44 clean roster creators bringing total Week 49 agency batch to 50 creators / 412 clips / $14,820.00
export const ROSTER_SCALE_META = {
  totalCreators: 50,
  totalApprovedVideos: 412,
  additionalReadyCents: 827_000, // $8,270.00 across remaining 44 verified creators
  additionalVerifiedViews: 11_450_000,
};
