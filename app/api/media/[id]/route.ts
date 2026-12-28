import mongoose from 'mongoose';
import { NextResponse } from 'next/server';
import { connectDB } from '@/src/lib/db';
import StoredImage from '@/src/lib/models/Image';

interface RouteParams {
  params: Promise<{ id: string }>;
}

export async function GET(_request: Request, { params }: RouteParams) {
  try {
    const { id } = await params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json({ status: 'Invalid image id' }, { status: 400 });
    }

    await connectDB();
    const image = await StoredImage.findById(id);
    if (!image) {
      return NextResponse.json({ status: 'Image not found' }, { status: 404 });
    }

    const bytes = new Uint8Array(image.data);
    return new NextResponse(bytes, {
      status: 200,
      headers: {
        'Content-Type': image.contentType,
        'Content-Length': String(bytes.byteLength),
        'Cache-Control': 'public, max-age=31536000, immutable',
        'Content-Disposition': 'inline',
      },
    });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ status: 'Internal server error' }, { status: 500 });
  }
}
