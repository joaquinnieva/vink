import { NextResponse } from 'next/server';
import { signToken } from '@/src/lib/auth';
import { connectDB } from '@/src/lib/db';
import User from '@/src/lib/models/User';
import type { LoginCredentials } from '@/src/types/user';

export async function POST(request: Request) {
  let body: Partial<LoginCredentials>;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ status: 'Invalid JSON body' }, { status: 400 });
  }

  try {
    const { username, password } = body || {};

    if (!username || !password) {
      return NextResponse.json({ status: 'Invalid data' }, { status: 401 });
    }

    await connectDB();
    const userToLogin = await User.findOne({ username });

    if (!userToLogin || password !== userToLogin.password) {
      return NextResponse.json({ status: 'Invalid data' }, { status: 401 });
    }

    const token = signToken({
      id: userToLogin._id.toString(),
      username: userToLogin.username,
    });

    return NextResponse.json({
      id: userToLogin._id,
      username: userToLogin.username,
      name: userToLogin.name,
      description: userToLogin.description,
      links: userToLogin.links,
      image: userToLogin.image,
      background: userToLogin.background,
      token,
    });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ status: 'Internal server error' }, { status: 500 });
  }
}
