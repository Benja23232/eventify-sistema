import React from 'react';
import prisma from '@/lib/prisma';
import FormularioAutoInscripcion from './FormularioAutoInscripcion';
import { notFound } from 'next/navigation';

export default async function InscripcionPublicaPage({
  params
}: {
  params: Promise<{ id: string }>
}) {
  const resolvedParams = await params;
  const eventoId = parseInt(resolvedParams.id);

  // Traemos los datos necesarios (públicos)
  const evento = await prisma.evento.findUnique({ where: { id: eventoId } });
  if (!evento) notFound();

  const localidades = await prisma.localidad.findMany({ orderBy: { nombre: 'asc' } });
  const roles = await prisma.rol.findMany({ orderBy: { nombre: 'asc' } });

  const formatearFecha = (fecha: Date) => {
    return new Intl.DateTimeFormat('es-AR', {
      day: '2-digit', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit'
    }).format(fecha);
  };

  return (
    <div className="min-h-screen bg-neutral-950 flex flex-col items-center justify-center p-4 sm:p-8">
      <div className="w-full max-w-xl bg-neutral-900/80 backdrop-blur-xl border border-neutral-800 rounded-3xl p-6 sm:p-10 shadow-2xl">
        
        <div className="text-center mb-8">
          <span className="bg-amber-500/10 text-amber-500 font-bold px-4 py-1.5 rounded-full text-xs uppercase tracking-widest border border-amber-500/20">
            Inscripción Abierta
          </span>
          <h1 className="text-3xl font-extrabold text-white mt-5 mb-2">{evento.nombre}</h1>
          <p className="text-neutral-400 text-sm">🗓️ {formatearFecha(evento.fechaInicio)}</p>
        </div>

        {/* Llamamos al componente del formulario de cliente */}
        <FormularioAutoInscripcion 
          eventoId={evento.id} 
          localidades={localidades} 
          roles={roles} 
        />
        
      </div>
    </div>
  );
}