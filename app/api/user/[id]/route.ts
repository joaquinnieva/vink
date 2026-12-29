import mongoose from 'mongoose';
import { NextResponse } from 'next/server';
import { verifyRequestToken } from '@/src/lib/auth';
import { connectDB } from '@/src/lib/db';
import StoredFile from '@/src/lib/models/File';
import StoredImage from '@/src/lib/models/Image';
import User, { type IUser } from '@/src/lib/models/User';
import type { UserLink, UserUpdatePayload } from '@/src/types/user';

const STORED_MEDIA_RE = /^\/api\/(files|media)\/([a-f0-9]{24})$/i;

const extractStoredMedia = (value: unknown): { kind: 'files' | 'media'; id: string } | null => {
  if (typeof value !== 'string') return null;
  const match = value.trim().match(STORED_MEDIA_RE);
  if (!match) return null;
  return { kind: match[1].toLowerCase() as 'files' | 'media', id: match[2] };
};

const ALLOWED_UPDATE_FIELDS: (keyof UserUpdatePayload)[] = [
  'username',
  'name',
  'password',
  'links',
  'description',
  'image',
  'background',
  'options',
];

interface RouteParams {
  params: Promise<{ id: string }>;
}

export async function GET(_request: Request, { params }: RouteParams) {
  try {
    const { id: username } = await params;
    await connectDB();
    const users = await User.find({ username });
    return NextResponse.json(users);
  } catch (error) {
    console.error(error);
    return NextResponse.json({ status: 'Internal server error' }, { status: 500 });
  }
}

export async function PUT(request: Request, { params }: RouteParams) {
  try {
    const decodedToken = verifyRequestToken(request);
    if (!decodedToken) {
      return NextResponse.json({ status: 'Missing or invalid token' }, { status: 401 });
    }

    const { id } = await params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json({ status: 'Invalid user id' }, { status: 400 });
    }

    if (decodedToken.id !== id) {
      return NextResponse.json({ status: 'Forbidden' }, { status: 403 });
    }

    let body: UserUpdatePayload;
    try {
      body = await request.json();
    } catch {
      return NextResponse.json({ status: 'Invalid JSON body' }, { status: 400 });
    }

    const updateData: Partial<Record<keyof IUser, unknown>> = {};
    for (const field of ALLOWED_UPDATE_FIELDS) {
      if (body && body[field] !== undefined) {
        updateData[field] = body[field];
      }
    }

    await connectDB();
    const existingUser = await User.findById(id);
    if (!existingUser) {
      return NextResponse.json({ status: 'User not found' }, { status: 404 });
    }

    const previousLinks = Array.isArray(existingUser.links)
      ? (existingUser.links as UserLink[])
      : [];
    const nextLinks =
      body && body.links !== undefined
        ? Array.isArray(body.links)
          ? body.links
          : []
        : previousLinks;

    const remainingRefs = new Set<string>();
    for (const link of nextLinks) {
      const ref = extractStoredMedia(link?.link);
      if (ref) remainingRefs.add(`${ref.kind}:${ref.id}`);
    }

    const fileIdsToDelete: string[] = [];
    const mediaIdsToDelete: string[] = [];
    const removedRefs = new Set<string>();
    for (const link of previousLinks) {
      const ref = extractStoredMedia(link?.link);
      if (!ref) continue;
      const key = `${ref.kind}:${ref.id}`;
      if (remainingRefs.has(key) || removedRefs.has(key)) continue;
      removedRefs.add(key);
      if (ref.kind === 'files') fileIdsToDelete.push(ref.id);
      else mediaIdsToDelete.push(ref.id);
    }

    const updatedUser = await User.findByIdAndUpdate(id, updateData, { new: true });

    if (!updatedUser) {
      return NextResponse.json({ status: 'User not found' }, { status: 404 });
    }

    if (fileIdsToDelete.length > 0 || mediaIdsToDelete.length > 0) {
      await Promise.all([
        fileIdsToDelete.length > 0
          ? StoredFile.deleteMany({ _id: { $in: fileIdsToDelete }, ownerId: decodedToken.id })
          : null,
        mediaIdsToDelete.length > 0
          ? StoredImage.deleteMany({ _id: { $in: mediaIdsToDelete }, ownerId: decodedToken.id })
          : null,
      ]);
    }

    return NextResponse.json({ status: 'User updated' }, { status: 200 });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ status: 'Internal server error' }, { status: 500 });
  }
}

export async function DELETE(request: Request, { params }: RouteParams) {
  try {
    const decodedToken = verifyRequestToken(request);
    if (!decodedToken) {
      return NextResponse.json({ status: 'Missing or invalid token' }, { status: 401 });
    }

    const { id } = await params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json({ status: 'Invalid user id' }, { status: 400 });
    }

    if (decodedToken.id !== id) {
      return NextResponse.json({ status: 'Forbidden' }, { status: 403 });
    }

    await connectDB();
    const deletedUser = await User.findByIdAndDelete(id);

    if (!deletedUser) {
      return NextResponse.json({ status: 'User not found' }, { status: 404 });
    }

    return NextResponse.json({ status: 'User deleted' }, { status: 200 });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ status: 'Internal server error' }, { status: 500 });
  }
}
