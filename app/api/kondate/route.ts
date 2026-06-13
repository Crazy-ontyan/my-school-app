/**
 * app/api/menu/route.ts
 *
 * GET  /api/menu          → returns parsed menu JSON
 * POST /api/menu          → accepts { pdfPath?: string } body (optional override)
 *
 * The route runs the Python parser (parse_menu.py) as a child process.
 * Make sure `pdfplumber` is installed in your Python environment:
 *   pip install pdfplumber
 *
 * Place kondate.pdf in /public/kondate.pdf  (or pass a custom path in the body).
 */

import { NextRequest, NextResponse } from 'next/server';
import { exec } from 'child_process';
import path from 'path';
import { promisify } from 'util';

const execAsync = promisify(exec);

export async function GET() {
  return handleExtraction();
}

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => ({}));
  return handleExtraction(body.pdfPath);
}

async function handleExtraction(customPdfPath?: string) {
  const pdfPath =
    customPdfPath ?? path.join(process.cwd(), 'scripts', 'kondate.pdf');

  const scriptPath = path.join(process.cwd(), 'scripts', 'parse_menu.py');

  try {
    const { stdout, stderr } = await execAsync(
      `python3 "${scriptPath}" "${pdfPath}"`,
      { timeout: 15_000 }
    );

    if (stderr) {
      console.warn('[parse_menu] stderr:', stderr);
    }

    const menu = JSON.parse(stdout);
    return NextResponse.json(menu);
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : String(err);
    console.error('[parse_menu] error:', message);
    return NextResponse.json(
      { error: 'Failed to parse menu PDF', detail: message },
      { status: 500 }
    );
  }
}
