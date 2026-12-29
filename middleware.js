// Vercel chạy file này trước mọi yêu cầu, kể cả file tĩnh. Logic (đăng nhập, đăng ký, ai được tải gì) nằm ở gate/gate.js.
import { next } from '@vercel/functions';
import { gate } from './gate/gate.js';

export const config = { matcher: '/:path*' };

export default function middleware(request) {
  return gate(request, process.env, next);
}
