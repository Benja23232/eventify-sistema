import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { getSession } from '@/lib/auth';

export const dynamic = 'force-dynamic';

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  // 1. Verificamos que el usuario esté logueado
  const session = await getSession();
  if (!session) {
    return new NextResponse('No autorizado', { status: 401 });
  }

  const resolvedParams = await params;
  const eventoId = parseInt(resolvedParams.id);

  try {
    // 2. Buscamos el evento
    const evento = await prisma.evento.findUnique({
      where: { id: eventoId },
      include: { localidad: true }
    });

    if (!evento) {
      return new NextResponse('Evento no encontrado', { status: 404 });
    }

    // 3. Buscamos todas las inscripciones de este evento con sus relaciones
    const inscripciones = await prisma.inscripcion.findMany({
      where: { eventoId: eventoId },
      include: {
        participante: { include: { localidad: true } },
        rol: true
      },
      orderBy: { participante: { apellido: 'asc' } }
    });

    // 4. Armamos el contenido CSV
    // \uFEFF es el BOM de UTF-8 para que Excel abra las tildes y la 'ñ' sin errores de caracteres raros
    let csvContent = '\uFEFF'; 
    csvContent += 'DNI;Nombre;Apellido;Celular;Email;Rol;Localidad\n';

    inscripciones.forEach((ins) => {
      const p = ins.participante;
      const fila = [
        `"${p.dni}"`,
        `"${p.nombre}"`,
        `"${p.apellido}"`,
        `"${p.celular || ''}"`,
        `"${p.email || ''}"`,
        `"${ins.rol.nombre}"`,
        `"${p.localidad?.nombre || ''}"`
      ].join(';'); // Usamos punto y coma para que Excel en español separe las columnas correctamente
      
      csvContent += fila + '\n';
    });

    // 5. Limpiamos el nombre del evento para usarlo como nombre de archivo
    const nombreArchivoLimpieza = evento.nombre.replace(/[^a-zA-Z0-9]/g, '_').toLowerCase();

    // 6. Retornamos la respuesta configurada para que el navegador descargue el archivo automáticamente
    return new NextResponse(csvContent, {
      status: 200,
      headers: {
        'Content-Type': 'text/csv; charset=utf-8',
        'Content-Disposition': `attachment; filename="inscriptos-${nombreArchivoLimpieza}.csv"`,
      },
    });

  } catch (error) {
    console.error('Error al generar la exportación:', error);
    return new NextResponse('Error interno del servidor', { status: 500 });
  }
}