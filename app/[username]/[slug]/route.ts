import { NextResponse } from 'next/server';
import { connectDB } from '@/src/lib/db';
import User from '@/src/lib/models/User';
import type { UserLink } from '@/src/types/user';

interface RouteParams {
  params: Promise<{ username: string; slug: string }>;
}

const slugify = (value: string) =>
  value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');

const toTargetUrl = (value: string, requestUrl: string): string | null => {
  const trimmed = value.trim();
  if (!trimmed) return null;
  if (trimmed.startsWith('/')) {
    try {
      return new URL(trimmed, requestUrl).toString();
    } catch {
      return null;
    }
  }
  const withProtocol = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
  try {
    const url = new URL(withProtocol);
    return url.hostname.includes('.') ? url.toString() : null;
  } catch {
    return null;
  }
};

export async function GET(request: Request, { params }: RouteParams) {
  try {
    const { username, slug } = await params;
    const targetSlug = slugify(slug);
    if (!targetSlug) {
      return NextResponse.json({ status: 'Not found' }, { status: 404 });
    }

    await connectDB();
    const user = await User.findOne({ username }).lean();
    if (!user) {
      return NextResponse.json({ status: 'User not found' }, { status: 404 });
    }

    const links = (user.links || []) as UserLink[];
    const matched = links.find(
      (link) =>
        link &&
        link.type !== 'text' &&
        typeof link.title === 'string' &&
        slugify(link.title) === targetSlug
    );

    if (!matched) {
      return NextResponse.json({ status: 'Link not found' }, { status: 404 });
    }

    const target = toTargetUrl(matched.link || '', request.url);
    if (!target) {
      return NextResponse.json({ status: 'Invalid link target' }, { status: 404 });
    }

    return NextResponse.redirect(target, 302);
  } catch (error) {
    console.error(error);
    return NextResponse.json({ status: 'Internal server error' }, { status: 500 });
  }
}
