import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function main() {
  // Limpiar datos existentes
  await prisma.ticket.deleteMany()
  
  console.log('Sembrando base de datos...')
  
  // Crear tickets para TechCorp
  await prisma.ticket.createMany({
    data: [
      {
        title: 'Error al iniciar sesión en móvil',
        description: 'No puedo acceder a mi cuenta desde el celular, el botón no responde',
        status: 'Abierto',
        priority: 'Urgente',
        companyId: 'TechCorp'
      },
      {
        title: 'Los reportes no se exportan a PDF',
        description: 'El botón de exportar no hace nada al hacer click',
        status: 'Abierto',
        priority: 'Normal',
        companyId: 'TechCorp'
      },
      {
        title: 'Problema con notificaciones por email',
        description: 'No llegan los emails de alerta cuando se resuelve un ticket urgente',
        status: 'Abierto',
        priority: 'Normal',
        companyId: 'TechCorp'
      },
      {
        title: 'La página se queda cargando',
        description: 'Cuando filtro por tickets urgentes, el sistema nunca termina de cargar',
        status: 'Abierto',
        priority: 'Urgente',
        companyId: 'TechCorp'
      }
    ]
  })

  // Crear tickets para OtherCorp (datos separados - NO debe verlos TechCorp)
  await prisma.ticket.createMany({
    data: [
      {
        title: 'Configuración de webhooks',
        description: 'Necesito ayuda para configurar los webhooks de la API',
        status: 'Abierto',
        priority: 'Normal',
        companyId: 'OtherCorp'
      },
      {
        title: 'Error en dashboard de métricas',
        description: 'Los gráficos no cargan correctamente en Firefox',
        status: 'Abierto',
        priority: 'Urgente',
        companyId: 'OtherCorp'
      },
      {
        title: 'Problema con usuarios duplicados',
        description: 'Se están creando usuarios con el mismo email',
        status: 'Abierto',
        priority: 'Normal',
        companyId: 'OtherCorp'
      }
    ]
  })

  console.log('Base de datos sembrada correctamente!')
  console.log('TechCorp: 4 tickets')
  console.log('OtherCorp: 3 tickets')
  console.log('')
  console.log('Usuarios de prueba:')
  console.log('   - TechCorp: admin@techcorp.com')
  console.log('   - OtherCorp: admin@othercorp.com')
}

main()
  .catch(e => {
    console.error('Error al sembrar:', e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })