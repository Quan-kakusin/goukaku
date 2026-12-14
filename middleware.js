// Vercel chạy file này trước mọi yêu cầu, kể cả file tĩnh. Logic (đăng nhập, đăng ký, chọn bản app) nằm ở gate/gate.js.
import { next, rewrite } from '@vercel/functions';
import { gate } from './gate/gate.js';

export const config = { matcher: '/:path*' };

export default function middleware(request) {
  return gate(request, process.env, next, rewrite);
}
