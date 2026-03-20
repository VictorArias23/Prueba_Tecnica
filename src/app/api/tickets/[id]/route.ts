import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { headers } from 'next/headers'

async function sendEmailNotification(ticketId: string, companyId: string) {
  return new Promise((resolve) => {
    console.log(` Enviando notificación para ticket ${ticketId}...`)
    setTimeout(() => {
      console.log(` Notificación enviada para ticket ${ticketId}`)
      resolve(true)
    }, 2000)
  })
}

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const { status } = await request.json()
    
    const headersList = await headers()
    const mockUser = headersList.get('x-mock-user')
    
    const userToCompany: Record<string, string> = {
      'user-techcorp': 'TechCorp',
      'user-othercorp': 'OtherCorp'
    }
    
    const userCompanyId = userToCompany[mockUser || '']

    if (!userCompanyId) {
      return NextResponse.json({ error: 'No autorizado' }, { status: 401 })
    }

    const ticket = await prisma.ticket.findUnique({
      where: { id },
    })

    if (!ticket) {
      return NextResponse.json({ error: 'Ticket no encontrado' }, { status: 404 })
    }
    
    if (ticket.companyId !== userCompanyId) {
      return NextResponse.json({ error: 'No tienes permiso' }, { status: 403 })
    }

    if (ticket.priority === 'Urgente' && status === 'Resuelto') {
      sendEmailNotification(ticket.id, ticket.companyId).catch(console.error)
    }

    const updatedTicket = await prisma.ticket.update({
      where: { id },
      data: { status },
    })

    return NextResponse.json(updatedTicket)
  } catch (error) {
    console.error('Error updating ticket:', error)
    return NextResponse.json({ error: 'Error updating ticket' }, { status: 500 })
  }
}