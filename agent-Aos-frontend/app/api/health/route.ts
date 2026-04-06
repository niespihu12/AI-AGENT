import { NextResponse } from 'next/server';

const REQUIRED_ENV = ['LIVEKIT_URL', 'LIVEKIT_API_KEY', 'LIVEKIT_API_SECRET'];

export const revalidate = 0;

export async function GET() {
  const missing = REQUIRED_ENV.filter((key) => {
    const value = process.env[key];
    return value === undefined || value.trim() === '';
  });

  const status = missing.length === 0 ? 200 : 503;

  return NextResponse.json(
    {
      status: missing.length === 0 ? 'ok' : 'misconfigured',
      missing,
      agentName: process.env.AGENT_NAME ?? 'my-agent',
    },
    {
      status,
      headers: {
        'Cache-Control': 'no-store',
      },
    }
  );
}
