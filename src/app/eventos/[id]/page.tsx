import React from 'react';
import prisma from '@/lib/prisma';
import Link from 'next/link';
import { eliminarInscripcion } from '@/lib/actions'; // Importamos la acción para desanotar
import LinkCompartir from './LinkCompartir';

export default async function EventoDetallePage({ params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = await params;
  const eventoId = parseInt(resolvedParams.id);

  const evento = await prisma.evento.findUnique({
    where: { id: eventoId },
    include: { 
      localidad: true,
      inscripciones: { include: { participante: true, rol: true } }
    }
  });

  if (!evento) return <div className="p-8 text-white">Evento no encontrado</div>;

  return (
    <div className="min-h-screen bg-neutral-950 text-white p-6 md:p-12">
      {/* BOTÓN VOLVER */}
      <Link href="/" className="group flex items-center text-neutral-500 hover:text-amber-500 transition-all mb-8">
        <span className="mr-2">←</span> Volver al panel
      </Link>

      {/* HEADER PRINCIPAL */}
      <div className="flex flex-col md:flex-row justify-between items-start mb-10 gap-6">
        <div>
          <h1 className="text-5xl font-extrabold tracking-tighter text-white mb-3">
            {evento.nombre}
          </h1>
          <div className="flex gap-3">
            <span className="px-3 py-1 rounded-full bg-amber-500/10 text-amber-500 text-xs font-semibold border border-amber-500/20 uppercase tracking-widest">
              {new Date(evento.fechaInicio).toLocaleDateString()}
            </span>
            <span className="px-3 py-1 rounded-full bg-neutral-800 text-neutral-300 text-xs font-semibold border border-neutral-700 uppercase tracking-widest">
              {evento.localidad?.nombre || 'Ubicación remota'}
            </span>
          </div>
        </div>
        <div className="text-right">
          <p className="text-sm text-neutral-500 uppercase tracking-wider font-semibold">Total inscriptos</p>
          <p className="text-5xl font-bold text-white">{evento.inscripciones.length}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* COLUMNA IZQUIERDA: DESCRIPCIÓN Y ACCIONES */}
        <div className="lg:col-span-1 flex flex-col gap-6">
          <div className="bg-neutral-900/50 backdrop-blur-xl p-6 rounded-3xl border border-neutral-800">
            <h3 className="text-lg font-bold mb-4 text-white">Descripción</h3>
            <p className="text-neutral-400 leading-relaxed text-sm">
              {evento.descripcion || 'Este evento no tiene una descripción detallada en este momento.'}
            </p>
          </div>

          {/* COMPONENTE DE COMPARTIR AGREGADO ACÁ */}
          <LinkCompartir eventoId={evento.id} />
        </div>

        {/* COLUMNA DERECHA: TABLA PARTICIPANTES */}
        <div className="lg:col-span-2">
          <div className="bg-neutral-900/50 backdrop-blur-xl rounded-3xl border border-neutral-800 overflow-hidden">
            <div className="p-6 border-b border-neutral-800 flex justify-between items-center">
              <h3 className="text-lg font-bold text-white">Lista de Asistencia</h3>
              <a 
                href={`/api/eventos/${evento.id}/export`}
                className="flex items-center justify-center gap-2 bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 font-bold px-5 py-3 rounded-xl border border-emerald-500/20 transition-all text-sm"
              >
                📊 Descargar Listado
              </a>
            </div>

            {evento.inscripciones.length === 0 ? (
              <div className="p-12 text-center text-neutral-500">No hay inscriptos aún.</div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="text-neutral-500 text-xs uppercase tracking-wider border-b border-neutral-800">
                      <th className="p-4 font-semibold">Participante</th>
                      <th className="p-4 font-semibold">DNI</th>
                      <th className="p-4 font-semibold">Rol</th>
                      <th className="p-4 font-semibold text-right">Acciones</th>
                    </tr>
                  </thead>
                  <tbody>
                    {evento.inscripciones.map((ins) => (
                      <tr key={ins.id} className="border-b border-neutral-800/50 hover:bg-white/5 transition-colors">
                        <td className="p-4 font-medium">{ins.participante.nombre} {ins.participante.apellido}</td>
                        <td className="p-4 text-neutral-400">{ins.participante.dni}</td>
                        <td className="p-4">
                          <span className="bg-amber-500/10 text-amber-500 text-[10px] font-bold px-3 py-1 rounded-full border border-amber-500/20">
                            {ins.rol.nombre}
                          </span>
                        </td>
                        
                        {/* Corrección del flex justify-end acá */}
                        <td className="p-4 flex justify-end gap-2">
                          
                          {/* BOTÓN VER PERFIL */}
                          <Link 
                            href={`/participantes/${ins.participante.id}`} 
                            className="text-amber-500 hover:text-amber-400 font-semibold text-xs bg-amber-500/10 px-3 py-1 rounded-lg transition-colors text-center inline-block"
                          >
                            Ver Perfil
                          </Link>

                          {/* BOTÓN QUITAR DEL EVENTO */}
                          <form action={eliminarInscripcion.bind(null, ins.id)}>
                            <button 
                              type="submit" 
                              className="text-red-400 hover:text-red-300 font-semibold text-xs bg-red-500/10 px-3 py-1 rounded-lg transition-colors border border-red-500/20"
                            >
                              Quitar
                            </button>
                          </form>

                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}