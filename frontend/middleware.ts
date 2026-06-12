import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export function middleware(request: NextRequest) {
  // Intentamos obtener el token que Next.js guarda en las cookies o localStorage (por ahora simulado con una cookie básica)
  // Nota: Para que los middlewares de Next.js lean la sesión de forma segura del lado del servidor,
  // más adelante guardaremos el token en una Cookie. Por ahora, buscaremos una validación simple.
  
  const token = request.cookies.get('session_token')?.value;
  const { pathname } = request.nextUrl;

  // 1. Si el usuario NO está logueado e intenta entrar al dashboard o rutas protegidas, lo mandamos al login
  if (!token && (pathname.startsWith('/dashboard') || pathname.startsWith('/patients') || pathname.startsWith('/clinical'))) {
    return NextResponse.redirect(new URL('/login', request.url));
  }

  // 2. Si el usuario YA está logueado e intenta entrar al login, lo mandamos directo al dashboard
  if (token && pathname === '/login') {
    return NextResponse.redirect(new URL('/dashboard', request.url));
  }

  return NextResponse.next();
}

// Configuración para decirle al middleware qué rutas debe vigilar
export const config = {
  matcher: ['/dashboard/:path*', '/patients/:path*', '/clinical/:path*', '/login'],
};