import jwt from 'jsonwebtoken';
import { credentials } from '@/src/lib/credentials';

export interface TokenPayload {
  id: string;
  username: string;
}

function getJwtSecret(): string {
  const secret = credentials.jwtSecret;
  if (!secret) {
    throw new Error('Missing jwtSecret in src/lib/credentials.ts');
  }
  return secret;
}

export function signToken(payload: TokenPayload): string {
  return jwt.sign(payload, getJwtSecret());
}

export function getTokenFromRequest(request: Request): string | null {
  const authorization = request.headers.get('authorization');
  if (authorization && authorization.toLowerCase().startsWith('bearer ')) {
    return authorization.substring(7).trim();
  }
  return null;
}

export function verifyRequestToken(request: Request): TokenPayload | null {
  const token = getTokenFromRequest(request);
  if (!token) {
    return null;
  }
  try {
    const decoded = jwt.verify(token, getJwtSecret());
    if (
      decoded &&
      typeof decoded === 'object' &&
      typeof decoded.id === 'string' &&
      typeof decoded.username === 'string'
    ) {
      return { id: decoded.id, username: decoded.username };
    }
    return null;
  } catch {
    return null;
  }
}
