import mongoose from 'mongoose';
import { NextResponse } from 'next/server';
import { connectDB } from '@/src/lib/db';
import StoredFile from '@/src/lib/models/File';

interface RouteParams {
  params: Promise<{ id: string }>;
}

const isInlineType = (type: string) =>
  type === 'application/pdf' ||
  type.startsWith('audio/') ||
  type.startsWith('video/') ||
  type.startsWith('text/') ||
  type === 'application/json';

export async function GET(_request: Request, { params }: RouteParams) {
  try {
    const { id } = await params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json({ status: 'Invalid file id' }, { status: 400 });
    }

    await connectDB();
    const file = await StoredFile.findById(id);
    if (!file) {
      return NextResponse.json({ status: 'File not found' }, { status: 404 });
    }

    const bytes = new Uint8Array(file.data);
    const inline = isInlineType(file.contentType);
    const safeName = encodeURIComponent(file.filename || 'archivo');
    const disposition = inline
      ? `inline; filename*=UTF-8''${safeName}`
      : `attachment; filename*=UTF-8''${safeName}`;

    return new NextResponse(bytes, {
      status: 200,
      headers: {
        'Content-Type': file.contentType,
        'Content-Length': String(bytes.byteLength),
        'Content-Disposition': disposition,
        'Cache-Control': 'public, max-age=31536000, immutable',
      },
    });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ status: 'Internal server error' }, { status: 500 });
  }
}
