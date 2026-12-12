// Vercel chạy file này trước mọi yêu cầu, kể cả file tĩnh. Logic nằm ở gate/gate.js.
import { next, rewrite } from '@vercel/functions';
import { gate } from './gate/gate.js';

export const config = { matcher: '/:path*' };

export default function middleware(request) {
  return gate(request, process.env.GATE_PASSWORD, next, rewrite);
}
