"use client"

import { useEffect, useState } from "react"
import { AlertCircle, CheckCircle, Clock, LogOut, User } from "lucide-react"
import { formatDistanceToNow } from "date-fns"
import { es } from "date-fns/locale"

type Ticket = {
  id: string
  title: string
  description: string
  status: string
  priority: string
  companyId: string
  createdAt: string
  updatedAt: string
}

const AVAILABLE_USERS = [
  { id: 'user-techcorp', name: 'Admin TechCorp', email: 'admin@techcorp.com', company: 'TechCorp' },
  { id: 'user-othercorp', name: 'Admin OtherCorp', email: 'admin@othercorp.com', company: 'OtherCorp' }
]

export default function Dashboard() {
  const [tickets, setTickets] = useState<Ticket[]>([])
  const [loading, setLoading] = useState(true)
  const [resolvingId, setResolvingId] = useState<string | null>(null)
  const [currentUser, setCurrentUser] = useState<typeof AVAILABLE_USERS[0] | null>(null)

  useEffect(() => {
    const savedUser = localStorage.getItem('currentUser')
    if (savedUser) {
      const user = JSON.parse(savedUser)
      setCurrentUser(user)
    }
  }, [])

  useEffect(() => {
    if (currentUser) {
      fetchTickets()
    }
  }, [currentUser])

  const fetchTickets = async () => {
    setLoading(true)
    try {
      const res = await fetch("/api/tickets", {
        headers: {
          'x-mock-user': currentUser!.id
        }
      })
      
      if (res.status === 401) {
        setCurrentUser(null)
        localStorage.removeItem('currentUser')
        return
      }
      
      const data = await res.json()
      setTickets(data)
    } catch (error) {
      console.error("Error fetching tickets:", error)
    } finally {
      setLoading(false)
    }
  }

  const handleResolve = async (ticket: Ticket) => {
    if (ticket.status === "Resuelto") return
    
    setResolvingId(ticket.id)
    try {
      const res = await fetch(`/api/tickets/${ticket.id}`, {
        method: "PATCH",
        headers: { 
          "Content-Type": "application/json",
          'x-mock-user': currentUser!.id
        },
        body: JSON.stringify({ status: "Resuelto" }),
      })

      if (res.ok) {
        const updatedTicket = await res.json()
        setTickets(prevTickets => 
          prevTickets.map(t => t.id === updatedTicket.id ? updatedTicket : t)
        )
      } else if (res.status === 403) {
        alert('No tienes permiso para modificar este ticket')
      }
    } catch (error) {
      console.error("Error resolving ticket:", error)
    } finally {
      setResolvingId(null)
    }
  }

  const handleLogin = (user: typeof AVAILABLE_USERS[0]) => {
    setCurrentUser(user)
    localStorage.setItem('currentUser', JSON.stringify(user))
  }

  const handleLogout = () => {
    setCurrentUser(null)
    localStorage.removeItem('currentUser')
    setTickets([])
  }

  if (!currentUser) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="max-w-md w-full space-y-8 p-8 bg-white rounded-lg shadow-md">
          <div>
            <h2 className="text-center text-3xl font-bold text-gray-900">
              TechCorp Soporte
            </h2>
            <p className="mt-2 text-center text-sm text-gray-600">
              Selecciona un usuario para continuar
            </p>
          </div>
          
          <div className="space-y-3">
            {AVAILABLE_USERS.map(user => (
              <button
                key={user.id}
                onClick={() => handleLogin(user)}
                className="w-full text-left p-4 border border-gray-200 rounded-lg hover:border-blue-500 hover:bg-blue-50 transition-all"
              >
                <div className="font-medium text-gray-900">{user.name}</div>
                <div className="text-sm text-gray-500">{user.email}</div>
                <div className="text-xs text-blue-600 mt-1">Empresa: {user.company}</div>
              </button>
            ))}
          </div>
          
          <div className="mt-4 text-xs text-gray-400 text-center border-t pt-4">
            <p> Demo: Cada usuario solo verá los tickets de su empresa</p>
          </div>
        </div>
      </div>
    )
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-50">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 relative pb-20 md:pb-0">
      <header className="bg-blue-600 text-white shadow-md sticky top-0 z-10">
        <div className="max-w-3xl mx-auto px-4 py-4 flex justify-between items-center">
          <h1 className="text-xl font-bold">TechCorp Soporte</h1>
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2 text-sm bg-blue-700 px-3 py-1 rounded-full">
              <User className="w-4 h-4" />
              <span>{currentUser.name}</span>
              <span className="text-xs opacity-75">({currentUser.company})</span>
            </div>
            <button
              onClick={handleLogout}
              className="text-sm bg-red-600 hover:bg-red-700 px-3 py-1 rounded-full transition-colors flex items-center gap-1"
            >
              <LogOut className="w-4 h-4" />
              Salir
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-4 py-6">
        <div className="mb-6">
          <h2 className="text-2xl font-bold text-gray-800">Tickets Asignados</h2>
          <p className="text-gray-500">Gestiona las solicitudes de {currentUser.company}</p>
        </div>

        <div className="space-y-4">
          {tickets.length === 0 ? (
            <div className="text-center py-10 bg-white rounded-lg shadow-sm border border-gray-100 text-gray-500">
              No hay tickets pendientes para {currentUser.company}. ¡Buen trabajo!
            </div>
          ) : (
            tickets.map((ticket) => (
              <div 
                key={ticket.id} 
                className={`bg-white rounded-lg shadow-sm border p-5 transition-colors ${
                  ticket.status === "Resuelto" ? "border-green-200 bg-green-50/30" : "border-gray-200"
                }`}
              >
                <div className="flex justify-between items-start mb-3">
                  <div className="flex gap-2 items-center">
                    {ticket.priority === "Urgente" ? (
                      <span className="inline-flex items-center gap-1 bg-red-100 text-red-700 text-xs font-semibold px-2.5 py-1 rounded-full">
                        <AlertCircle className="w-3 h-3" />
                        URGENTE
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 bg-blue-100 text-blue-700 text-xs font-semibold px-2.5 py-1 rounded-full">
                        NORMAL
                      </span>
                    )}
                    <span className="text-xs text-gray-500 font-mono bg-gray-100 px-2 py-1 rounded">
                      {ticket.companyId}
                    </span>
                  </div>
                  
                  {ticket.status === "Resuelto" ? (
                    <span className="flex items-center text-green-600 text-sm font-medium gap-1">
                      <CheckCircle className="w-4 h-4" />
                      Resuelto
                    </span>
                  ) : (
                    <span className="flex items-center text-orange-500 text-sm font-medium gap-1">
                      <Clock className="w-4 h-4" />
                      Abierto
                    </span>
                  )}
                </div>

                <h3 className="text-lg font-semibold text-gray-900 mb-1">{ticket.title}</h3>
                <p className="text-gray-600 text-sm mb-4">{ticket.description}</p>

                <div className="flex justify-between items-center mt-4 pt-4 border-t border-gray-100">
                  <span className="text-xs text-gray-400">
                    Creado hace {formatDistanceToNow(new Date(ticket.createdAt), { locale: es })}
                  </span>
                  
                  {ticket.status !== "Resuelto" && (
                    <button
                      onClick={() => handleResolve(ticket)}
                      disabled={resolvingId === ticket.id}
                      className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium rounded-md shadow-sm transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                    >
                      {resolvingId === ticket.id ? (
                        <>
                          <div className="animate-spin rounded-full h-3 w-3 border-b-2 border-white"></div>
                          Resolviendo...
                        </>
                      ) : (
                        "Resolver Ticket"
                      )}
                    </button>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      </main>

      <div className="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.05)] p-4 flex justify-around items-center z-50">
        <div className="flex flex-col items-center text-blue-600">
          <Clock className="w-6 h-6 mb-1" />
          <span className="text-xs font-medium">Pendientes</span>
        </div>
        <div className="flex flex-col items-center text-gray-400 hover:text-gray-600 transition-colors">
          <CheckCircle className="w-6 h-6 mb-1" />
          <span className="text-xs font-medium">Resueltos</span>
        </div>
      </div>
    </div>
  )
}