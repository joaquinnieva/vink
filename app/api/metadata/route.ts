import dns from 'node:dns/promises';
import net from 'node:net';
import { NextResponse } from 'next/server';

const BLOCKED_HOSTNAMES = new Set(['localhost', 'localhost.localdomain']);

const isPrivateIp = (ip: string) => {
  if (net.isIPv4(ip)) {
    const [a, b] = ip.split('.').map(Number);
    return (
      a === 0 ||
      a === 10 ||
      a === 127 ||
      (a === 169 && b === 254) ||
      (a === 172 && b >= 16 && b <= 31) ||
      (a === 192 && b === 168) ||
      (a === 100 && b >= 64 && b <= 127)
    );
  }
  if (net.isIPv6(ip)) {
    const lower = ip.toLowerCase();
    return lower === '::1' || lower === '::' || lower.startsWith('fc') || lower.startsWith('fd') || lower.startsWith('fe80');
  }
  return true;
};

const isSafeUrl = async (value: string): Promise<URL | null> => {
  let url: URL;
  try {
    url = new URL(value);
  } catch {
    return null;
  }
  if (url.protocol !== 'http:' && url.protocol !== 'https:') return null;
  const host = url.hostname.toLowerCase();
  if (BLOCKED_HOSTNAMES.has(host) || host.endsWith('.local')) return null;
  if (net.isIP(host)) return isPrivateIp(host) ? null : url;
  try {
    const addresses = await dns.lookup(host, { all: true });
    if (addresses.length === 0 || addresses.some(({ address }) => isPrivateIp(address))) {
      return null;
    }
  } catch {
    return null;
  }
  return url;
};

const decodeEntities = (text: string) =>
  text
    .replace(/&#x([0-9a-f]+);/gi, (_, hex) => String.fromCodePoint(parseInt(hex, 16)))
    .replace(/&#(\d+);/g, (_, dec) => String.fromCodePoint(parseInt(dec, 10)))
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/\s+/g, ' ')
    .trim();

const findMeta = (html: string, patterns: RegExp[]): string | undefined => {
  for (const pattern of patterns) {
    const match = html.match(pattern);
    if (match?.[1]) {
      const decoded = decodeEntities(match[1]);
      if (decoded) return decoded;
    }
  }
  return undefined;
};

const findIcon = (html: string, baseUrl: string): string | undefined => {
  const patterns = [
    /<link[^>]+rel=["'](?:shortcuts+)?icon["'][^>]*href=["']([^"']+)["']/i,
    /<link[^>]+href=["']([^"']+)["'][^>]*rel=["'](?:shortcuts+)?icon["']/i,
    /<link[^>]+rel=["']apple-touch-icon(?:-precomposed)?["'][^>]*href=["']([^"']+)["']/i,
    /<link[^>]+href=["']([^"']+)["'][^>]*rel=["']apple-touch-icon(?:-precomposed)?["']/i,
  ];
  for (const pattern of patterns) {
    const match = html.match(pattern);
    if (match?.[1]) {
      try {
        const resolved = new URL(decodeEntities(match[1]), baseUrl);
        if (resolved.protocol === 'http:' || resolved.protocol === 'https:') {
          return resolved.href;
        }
      } catch {
        continue;
      }
    }
  }
  return undefined;
};

const extractMetadata = (html: string, baseUrl: string) => {
  const title =
    findMeta(html, [
      /<meta[^>]+property=["']og:title["'][^>]*content=["']([^"']+)["']/i,
      /<meta[^>]+content=["']([^"']+)["'][^>]*property=["']og:title["']/i,
      /<meta[^>]+name=["']twitter:title["'][^>]*content=["']([^"']+)["']/i,
      /<meta[^>]+content=["']([^"']+)["'][^>]*name=["']twitter:title["']/i,
      /<title[^>]*>([\s\S]*?)<\/title>/i,
    ]) || undefined;

  const description = findMeta(html, [
    /<meta[^>]+property=["']og:description["'][^>]*content=["']([^"']+)["']/i,
    /<meta[^>]+content=["']([^"']+)["'][^>]*property=["']og:description["']/i,
    /<meta[^>]+name=["']description["'][^>]*content=["']([^"']+)["']/i,
    /<meta[^>]+content=["']([^"']+)["'][^>]*name=["']description["']/i,
    /<meta[^>]+name=["']twitter:description["'][^>]*content=["']([^"']+)["']/i,
  ]);

  const image = findMeta(html, [
    /<meta[^>]+property=["']og:image["'][^>]*content=["']([^"']+)["']/i,
    /<meta[^>]+content=["']([^"']+)["'][^>]*property=["']og:image["']/i,
    /<meta[^>]+name=["']twitter:image["'][^>]*content=["']([^"']+)["']/i,
  ]);

  const icon = findIcon(html, baseUrl);

  return { title, description, image, icon };
};

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const rawUrl = searchParams.get('url');
  if (!rawUrl) {
    return NextResponse.json({ status: 'Missing url' }, { status: 400 });
  }

  const url = await isSafeUrl(rawUrl);
  if (!url) {
    return NextResponse.json({ status: 'Invalid url' }, { status: 400 });
  }

  try {
    const response = await fetch(url, {
      redirect: 'follow',
      signal: AbortSignal.timeout(8000),
      headers: {
        'User-Agent':
          'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Safari/537.36',
        Accept: 'text/html,application/xhtml+xml',
      },
    });

    if (!response.ok) {
      return NextResponse.json({ status: 'Could not fetch url' }, { status: 502 });
    }

    const contentType = response.headers.get('content-type') || '';
    if (!contentType.includes('text/html') && !contentType.includes('application/xhtml+xml')) {
      return NextResponse.json({ status: 'Unsupported content type' }, { status: 415 });
    }

    const html = (await response.text()).slice(0, 300000);
    const metadata = extractMetadata(html, response.url || url.href);

    if (!metadata.title && !metadata.description && !metadata.image && !metadata.icon) {
      return NextResponse.json({ status: 'No metadata found' }, { status: 404 });
    }

    return NextResponse.json(metadata);
  } catch (error) {
    console.error(error);
    return NextResponse.json({ status: 'Could not fetch url' }, { status: 502 });
  }
}
