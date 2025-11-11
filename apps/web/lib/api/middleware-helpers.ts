import { NextRequest } from 'next/server';

/**
 * Get user ID from request (placeholder - implement auth later)
 */
export function getUserId(request: NextRequest): string | null {
  // TODO: Implement JWT token extraction and validation
  // For now, return a placeholder
  const authHeader = request.headers.get('authorization');
  if (!authHeader) {
    return null;
  }
  
  // Placeholder: Extract from token
  // In production, decode JWT and extract userId
  return 'user-placeholder-id';
}

/**
 * Validate request body
 */
export function validateBody<T>(
  body: unknown,
  validator: (body: unknown) => body is T
): T {
  if (!validator(body)) {
    throw new Error('Invalid request body');
  }
  return body;
}

