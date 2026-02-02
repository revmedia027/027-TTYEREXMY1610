import { NextResponse } from "next/server";

export const runtime = "edge";

export async function GET() {
  const apiKey = process.env.OPENAI_API_KEY;
  
  return NextResponse.json({
    hasApiKey: !!apiKey,
    keyPrefix: apiKey ? apiKey.substring(0, 7) + "..." : "NOT SET",
    keyLength: apiKey ? apiKey.length : 0,
    timestamp: new Date().toISOString(),
  });
}

