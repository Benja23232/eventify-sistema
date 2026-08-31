export const dynamic = 'force-dynamic';
import React from 'react';
import Link from 'next/link';
import prisma from '../../lib/prisma'; // Usamos la misma ruta relativa que te funcionó

export default async function InscripcionesPage() {
  // Traemos las inscripciones e incluimos los datos relacionados mágicamente con Prisma
  const inscripciones = await prisma.inscripcion.findMany({
    take: 50,
    orderBy: { fechaRegistro: 'desc' }, // Las más nuevas primero
    include: {
      participante: true,
      evento: true,
      rol: true
    }
  });

  // Función para formatear fecha y hora
  const formatearFechaHora = (fecha: Date) => {
    return new Intl.DateTimeFormat('es-AR', {
      day: '2-digit', month: '2-digit', year: 'numeric',
      hour: '2-digit', minute: '2-digit'
    }).format(fecha);
  };

  return (
    <div className="min-h-screen bg-neutral-950 text-neutral-200 font-sans p-4 md:p-8">
      
      {/* HEADER */}
      <header className="flex justify-between items-center mb-8">
        <h1 className="text-2xl font-bold tracking-widest text-white">EVENTIFY</h1>
        <div className="flex items-center gap-4">
          <input 
            type="text" 
            placeholder="Buscar inscripción..." 
            className="bg-neutral-900 border border-neutral-800 rounded-full px-4 py-2 text-sm focus:outline-none focus:border-amber-500 transition-colors"
          />
          <div className="w-10 h-10 bg-neutral-800 rounded-full border border-neutral-700"></div>
        </div>
      </header>

      {/* TABS DE NAVEGACIÓN */}
      <nav className="flex gap-8 border-b border-neutral-800 mb-8 px-2">
        <Link href="/" className="text-neutral-400 hover:text-neutral-200 pb-3 font-semibold tracking-wide transition-colors">
          EVENTOS
        </Link>
        {/* Pestaña Activa */}
        <Link href="/inscripciones" className="text-amber-500 border-b-2 border-amber-500 pb-3 font-semibold tracking-wide">
          INSCRIPCIONES
        </Link>
        <Link href="/participantes" className="text-neutral-400 hover:text-neutral-200 pb-3 font-semibold tracking-wide transition-colors">
          PARTICIPANTES
        </Link>
      </nav>

      {/* CONTENIDO PRINCIPAL: TABLA DE INSCRIPCIONES */}
      <main>
        <div className="bg-neutral-900 rounded-[20px] p-6 shadow-lg border border-neutral-800/30 overflow-x-auto">
          
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-xl font-bold text-white">Registro de Inscripciones</h2>
            <Link href="/inscripciones/nuevo"  className="bg-amber-500 hover:bg-amber-600 text-neutral-950 font-bold py-2 px-6 rounded-xl transition-all shadow-[0_4px_14px_0_rgba(245,158,11,0.39)]">
            + Nueva Inscripción
           </Link>
          </div>

          {inscripciones.length === 0 ? (
            <div className="text-center py-10 text-neutral-500">
              No hay inscripciones registradas todavía.
            </div>
          ) : (
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-neutral-800 text-neutral-400 text-sm">
                  <th className="pb-3 font-medium pl-2">Fecha y Hora</th>
                  <th className="pb-3 font-medium">Participante</th>
                  <th className="pb-3 font-medium">Evento</th>
                  <th className="pb-3 font-medium">Rol Asignado</th>
                  <th className="pb-3 font-medium text-right pr-2">Estado</th>
                </tr>
              </thead>
              <tbody>
                {inscripciones.map((inscripcion) => (
                  <tr key={inscripcion.id} className="border-b border-neutral-800/50 hover:bg-neutral-800/30 transition-colors">
                    <td className="py-4 pl-2 text-neutral-400 text-sm">{formatearFechaHora(inscripcion.fechaRegistro)}</td>
                    <td className="py-4 font-medium text-white">
                      {inscripcion.participante.nombre} {inscripcion.participante.apellido}
                      <span className="block text-xs text-neutral-500 mt-1">DNI: {inscripcion.participante.dni}</span>
                    </td>
                    <td className="py-4 text-neutral-300">{inscripcion.evento.nombre}</td>
                    <td className="py-4">
                      {/* Le damos un colorcito de fondo al rol para que quede pro */}
                      <span className="bg-neutral-800 text-amber-500 border border-amber-500/20 text-xs font-bold px-3 py-1 rounded-full">
                        {inscripcion.rol.nombre}
                      </span>
                    </td>
                    <td className="py-4 pr-2 text-right">
                      <span className="text-green-500 text-sm font-semibold">Confirmada</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
          
        </div>
      </main>
    </div>
  );
}