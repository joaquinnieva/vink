import mongoose from 'mongoose';
import { NextResponse } from 'next/server';
import { verifyRequestToken } from '@/src/lib/auth';
import { connectDB } from '@/src/lib/db';
import User, { type IUser } from '@/src/lib/models/User';
import type { UserUpdatePayload } from '@/src/types/user';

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
    const updatedUser = await User.findByIdAndUpdate(id, updateData, { new: true });

    if (!updatedUser) {
      return NextResponse.json({ status: 'User not found' }, { status: 404 });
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
