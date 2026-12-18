import { NextResponse } from 'next/server';
import { connectDB } from '@/src/lib/db';
import User from '@/src/lib/models/User';
import type { UserUpdatePayload } from '@/src/types/user';

export async function GET() {
  try {
    await connectDB();
    const users = await User.find();
    return NextResponse.json(users);
  } catch (error) {
    console.error(error);
    return NextResponse.json({ status: 'Internal server error' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  let body: UserUpdatePayload;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ status: 'Invalid JSON body' }, { status: 400 });
  }

  try {
    const { username, name, password, links, description, image } = body || {};

    if (!username || !password) {
      return NextResponse.json({ status: 'Bad request' }, { status: 400 });
    }

    await connectDB();
    const existingUser = await User.findOne({ username });
    if (existingUser) {
      return NextResponse.json({ status: 'User already exists' }, { status: 409 });
    }

    const newUser = new User({ username, name, password, links, description, image });
    const saved = await newUser.save();

    if (saved) {
      return NextResponse.json({ status: 'User created' }, { status: 201 });
    }

    return NextResponse.json({ status: 'Bad request' }, { status: 400 });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ status: 'Internal server error' }, { status: 500 });
  }
}
