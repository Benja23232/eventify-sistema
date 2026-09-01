export const dynamic = 'force-dynamic';

import React from 'react';
import Link from 'next/link';
import prisma from '../../lib/prisma';

export default async function InscripcionesPage() {
  const inscripciones = await prisma.inscripcion.findMany({
    take: 50,
    orderBy: { fechaRegistro: 'desc' },
    include: {
      participante: true,
      evento: true,
      rol: true
    }
  });

  const formatearFechaHora = (fecha: Date) => {
    return new Intl.DateTimeFormat('es-AR', {
      day: '2-digit', month: '2-digit', year: 'numeric',
      hour: '2-digit', minute: '2-digit'
    }).format(fecha);
  };

  return (
    <div className="min-h-screen bg-neutral-950 text-neutral-200 font-sans p-4 sm:p-6 md:p-8">
      
      {/* HEADER RESPONSIVO */}
      <header className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6 md:mb-8">
        <h1 className="text-xl md:text-2xl font-bold tracking-widest text-white">EVENTIFY</h1>
        <div className="flex items-center justify-between w-full sm:w-auto gap-4">
          <input 
            type="text" 
            placeholder="Buscar inscripción..." 
            className="w-full sm:w-64 bg-neutral-900 border border-neutral-800 rounded-full px-4 py-2 text-sm focus:outline-none focus:border-amber-500 transition-colors text-white"
          />
          <div className="w-10 h-10 bg-neutral-800 rounded-full border border-neutral-700 shrink-0"></div>
        </div>
      </header>

      {/* TABS DE NAVEGACIÓN SCROLLABLE EN MÓVIL */}
      <nav className="flex gap-6 md:gap-8 border-b border-neutral-800 mb-6 md:mb-8 px-2 overflow-x-auto whitespace-nowrap text-sm">
        <Link href="/" className="text-neutral-400 hover:text-neutral-200 pb-3 font-semibold tracking-wide transition-colors">
          EVENTOS
        </Link>
        <Link href="/inscripciones" className="text-amber-500 border-b-2 border-amber-500 pb-3 font-semibold tracking-wide">
          INSCRIPCIONES
        </Link>
        <Link href="/participantes" className="text-neutral-400 hover:text-neutral-200 pb-3 font-semibold tracking-wide transition-colors">
          PARTICIPANTES
        </Link>
      </nav>

      {/* CONTENIDO PRINCIPAL */}
      <main>
        <div className="bg-neutral-900 rounded-[20px] p-4 sm:p-6 md:p-8 shadow-lg border border-neutral-800/30">
          
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
            <h2 className="text-lg md:text-xl font-bold text-white">Registro de Inscripciones</h2>
            <Link 
              href="/inscripciones/nuevo" 
              className="w-full sm:w-auto text-center bg-amber-500 hover:bg-amber-600 text-neutral-950 font-bold py-2.5 px-6 rounded-xl transition-all shadow-[0_4px_14px_0_rgba(245,158,11,0.39)] text-sm"
            >
              + Nueva Inscripción
            </Link>
          </div>

          {inscripciones.length === 0 ? (
            <div className="text-center py-10 text-neutral-500 text-sm">
              No hay inscripciones registradas todavía.
            </div>
          ) : (
            <>
              {/* VISTA MÓVIL: TARJETAS (Visible solo en teléfonos) */}
              <div className="block md:hidden divide-y divide-neutral-800">
                {inscripciones.map((inscripcion) => (
                  <div key={inscripcion.id} className="py-4 first:pt-0 last:pb-0 flex flex-col gap-3">
                    <div className="flex justify-between items-start">
                      <div>
                        <h3 className="font-bold text-white text-base">
                          {inscripcion.participante.nombre} {inscripcion.participante.apellido}
                        </h3>
                        <p className="text-xs text-neutral-400 mt-0.5">DNI: {inscripcion.participante.dni}</p>
                      </div>
                      <span className="text-green-500 text-xs font-semibold bg-green-500/10 px-2.5 py-1 rounded-full border border-green-500/20">
                        Confirmada
                      </span>
                    </div>

                    <div className="bg-neutral-950/50 p-3 rounded-xl border border-neutral-800/60 flex flex-col gap-1.5 text-xs">
                      <div className="flex justify-between">
                        <span className="text-neutral-500 font-medium">Evento:</span>
                        <span className="text-neutral-200 font-semibold text-right">{inscripcion.evento.nombre}</span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-neutral-500 font-medium">Rol:</span>
                        <span className="bg-neutral-800 text-amber-500 border border-amber-500/20 text-[11px] font-bold px-2.5 py-0.5 rounded-full">
                          {inscripcion.rol.nombre}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-neutral-500 font-medium">Fecha:</span>
                        <span className="text-neutral-400">{formatearFechaHora(inscripcion.fechaRegistro)}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* VISTA TABLET Y ESCRITORIO: TABLA (Visible a partir de pantallas medianas) */}
              <div className="hidden md:block overflow-x-auto">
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
                          <span className="block text-xs text-neutral-500 mt-0.5">DNI: {inscripcion.participante.dni}</span>
                        </td>
                        <td className="py-4 text-neutral-300">{inscripcion.evento.nombre}</td>
                        <td className="py-4">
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
              </div>
            </>
          )}
          
        </div>
      </main>
    </div>
  );
}