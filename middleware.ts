import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

const MOCK_USERS = {
  'user-techcorp': {
    id: '1',
    email: 'admin@techcorp.com',
    companyId: 'TechCorp',
    name: 'Admin TechCorp'
  },
  'user-othercorp': {
    id: '2',
    email: 'admin@othercorp.com',
    companyId: 'OtherCorp',
    name: 'Admin OtherCorp'
  }
}

export function middleware(request: NextRequest) {
  console.log('Middleware ejecutándose para:', request.nextUrl.pathname)
  console.log('Headers recibidos:', Object.fromEntries(request.headers))
  
  // Si es una petición a /api/tickets
  if (request.nextUrl.pathname.startsWith('/api/tickets')) {
    // Intentar obtener el header de diferentes formas
    const mockUser = request.headers.get('x-mock-user') || 
                     request.headers.get('x-mock-user') ||
                     request.headers.get('X-Mock-User')
    
    console.log('👤 mockUser encontrado:', mockUser)
    
    if (mockUser && MOCK_USERS[mockUser as keyof typeof MOCK_USERS]) {
      const user = MOCK_USERS[mockUser as keyof typeof MOCK_USERS]
      console.log('Usuario autenticado:', user.name, 'Empresa:', user.companyId)
      
      const response = NextResponse.next()
      response.headers.set('x-user-id', user.id)
      response.headers.set('x-user-company', user.companyId)
      response.headers.set('x-user-email', user.email)
      return response
    }
    
    console.log('No autorizado - mockUser no válido')
    return NextResponse.json(
      { error: 'No autorizado' },
      { status: 401 }
    )
  }
  
  return NextResponse.next()
}

export const config = {
  matcher: '/api/:path*'
}