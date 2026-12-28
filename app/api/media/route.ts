import { NextResponse } from 'next/server';
import { verifyRequestToken } from '@/src/lib/auth';
import { connectDB } from '@/src/lib/db';
import StoredImage from '@/src/lib/models/Image';

const MAX_BYTES = 4 * 1024 * 1024;
const ALLOWED_TYPES: Record<string, string> = {
  'image/png': 'png',
  'image/jpeg': 'jpg',
  'image/jpg': 'jpg',
  'image/webp': 'webp',
  'image/gif': 'gif',
};

interface UploadBody {
  data?: string;
  filename?: string;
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
  const match = raw.match(/^data:(image\/(?:png|jpeg|jpg|webp|gif));base64,([\s\S]+)$/i);
  if (!match) {
    return NextResponse.json({ status: 'Unsupported image' }, { status: 400 });
  }

  const contentType = match[1].toLowerCase();
  if (!ALLOWED_TYPES[contentType]) {
    return NextResponse.json({ status: 'Unsupported image' }, { status: 400 });
  }

  const base64 = match[2].replace(/\s/g, '');
  if (!/^[A-Za-z0-9+/]+={0,2}$/.test(base64)) {
    return NextResponse.json({ status: 'Invalid image data' }, { status: 400 });
  }

  const buffer = Buffer.from(base64, 'base64');
  if (buffer.length === 0) {
    return NextResponse.json({ status: 'Invalid image data' }, { status: 400 });
  }
  if (buffer.length > MAX_BYTES) {
    return NextResponse.json({ status: 'Image too large' }, { status: 413 });
  }

  try {
    await connectDB();
    const stored = await StoredImage.create({
      data: buffer,
      contentType,
      filename:
        typeof body.filename === 'string' ? body.filename.slice(0, 200) : undefined,
      ownerId: decodedToken.id,
    });

    return NextResponse.json(
      {
        id: stored._id.toString(),
        url: `/api/media/${stored._id.toString()}`,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error(error);
    return NextResponse.json({ status: 'Internal server error' }, { status: 500 });
  }
}
