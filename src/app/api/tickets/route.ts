import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { headers } from 'next/headers'

export async function GET() {
  try {
    const headersList = await headers()
    const mockUser = headersList.get('x-mock-user')
    
    // Mapeo de usuario a empresa
    const userToCompany: Record<string, string> = {
      'user-techcorp': 'TechCorp',
      'user-othercorp': 'OtherCorp'
    }
    
    const companyId = userToCompany[mockUser || ''] || 'TechCorp'
    
    console.log(' API - Usuario:', mockUser, 'Empresa:', companyId)
    
    const tickets = await prisma.ticket.findMany({
      where: {
        companyId: companyId
      },
      orderBy: { createdAt: 'desc' }
    })

    return NextResponse.json(tickets)
  } catch (error) {
    console.error('Error fetching tickets:', error)
    return NextResponse.json({ error: 'Error fetching tickets' }, { status: 500 })
  }
}