import { NextResponse } from 'next/server';
import { verifyRequestToken } from '@/src/lib/auth';
import { connectDB } from '@/src/lib/db';
import StoredFile from '@/src/lib/models/File';

const MAX_BYTES = 8 * 1024 * 1024;

const ALLOWED_TYPES = new Set([
  'application/pdf',
  'application/zip',
  'application/x-zip-compressed',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'application/vnd.ms-excel',
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  'application/vnd.ms-powerpoint',
  'application/vnd.openxmlformats-officedocument.presentationml.presentation',
  'text/plain',
  'text/csv',
  'text/markdown',
  'application/json',
]);

const isAllowedType = (type: string) =>
  ALLOWED_TYPES.has(type) || type.startsWith('audio/') || type.startsWith('video/');

interface UploadBody {
  data?: string;
  filename?: string;
  contentType?: string;
}

export async function POST(request: Request) {
  const decodedToken = verifyRequestToken(request);
  if (!decodedToken) {
    return NextResponse.json({ status: 'Missing or invalid token' }, { status: 401 });
  }

  let body: UploadBody;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ status: 'Invalid JSON body' }, { status: 400 });
  }

  const raw = typeof body?.data === 'string' ? body.data : '';
  const match = raw.match(/^data:([^;,]+);base64,([\s\S]+)$/);
  if (!match) {
    return NextResponse.json({ status: 'Unsupported file' }, { status: 400 });
  }

  const contentType = (body.contentType || match[1]).toLowerCase().split(';')[0].trim();
  if (!isAllowedType(contentType)) {
    return NextResponse.json({ status: 'Unsupported file type' }, { status: 400 });
  }

  const base64 = match[2].replace(/\s/g, '');
  if (!/^[A-Za-z0-9+/]+={0,2}$/.test(base64)) {
    return NextResponse.json({ status: 'Invalid file data' }, { status: 400 });
  }

  const buffer = Buffer.from(base64, 'base64');
  if (buffer.length === 0) {
    return NextResponse.json({ status: 'Invalid file data' }, { status: 400 });
  }
  if (buffer.length > MAX_BYTES) {
    return NextResponse.json({ status: 'File too large' }, { status: 413 });
  }

  const filename =
    typeof body.filename === 'string' && body.filename.trim()
      ? body.filename.trim().replace(/[\\/\x00-\x1f]/g, '').slice(0, 200)
      : 'archivo';

  try {
    await connectDB();
    const stored = await StoredFile.create({
      data: buffer,
      contentType,
      filename,
      ownerId: decodedToken.id,
    });

    return NextResponse.json(
      {
        id: stored._id.toString(),
        url: `/api/files/${stored._id.toString()}`,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error(error);
    return NextResponse.json({ status: 'Internal server error' }, { status: 500 });
  }
}
