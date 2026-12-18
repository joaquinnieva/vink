import jwt from 'jsonwebtoken';

function getJwtSecret() {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    throw new Error('Missing JWT_SECRET environment variable');
  }
  return secret;
}

export function signToken(payload) {
  return jwt.sign(payload, getJwtSecret());
}

export function getTokenFromRequest(request) {
  const authorization = request.headers.get('authorization');
  if (authorization && authorization.toLowerCase().startsWith('bearer ')) {
    return authorization.substring(7).trim();
  }
  return null;
}

export function verifyRequestToken(request) {
  const token = getTokenFromRequest(request);
  if (!token) {
    return null;
  }
  try {
    const decoded = jwt.verify(token, getJwtSecret());
    return decoded && typeof decoded === 'object' ? decoded : null;
  } catch {
    return null;
  }
}
