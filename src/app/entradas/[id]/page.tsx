import React from 'react';
import prisma from '@/lib/prisma';

export default async function EntradaDigitalPage({ params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = await params;
  const inscripcionId = parseInt(resolvedParams.id);

  // Buscamos la inscripción cruzando los datos del participante, evento, rol y localidades
  const inscripcion = await prisma.inscripcion.findUnique({
    where: { id: inscripcionId },
    include: {
      participante: { include: { localidad: true } },
      evento: { include: { localidad: true } },
      rol: true
    }
  });

  if (!inscripcion) {
    return (
      <div className="min-h-screen bg-neutral-950 text-white flex items-center justify-center p-6">
        <div className="text-center bg-neutral-900 p-8 rounded-3xl border border-neutral-800 max-w-md w-full">
          <h1 className="text-2xl font-bold text-red-400 mb-2">Entrada no encontrada</h1>
          <p className="text-neutral-400 text-sm">El código QR escaneado no es válido o la inscripción ya fue eliminada del sistema.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-neutral-950 text-white flex items-center justify-center p-6 font-sans">
      <div className="max-w-md w-full bg-neutral-900/80 backdrop-blur-xl border border-neutral-800 rounded-3xl overflow-hidden shadow-2xl relative">
        
        {/* ENCABEZADO DE LA ENTRADA */}
        <div className="bg-amber-500 p-6 text-neutral-950 text-center">
          <span className="bg-neutral-950 text-amber-500 text-[10px] font-extrabold px-3 py-1 rounded-full uppercase tracking-widest shadow-sm">
            Entrada Oficial Verificada
          </span>
          <h1 className="text-2xl font-black mt-3 tracking-tight leading-tight">{inscripcion.evento.nombre}</h1>
        </div>

        {/* CONTENIDO DE LA TARJETA */}
        <div className="p-6 flex flex-col gap-6">
          
          {/* ESTADO Y ROL */}
          <div className="flex justify-between items-center bg-neutral-950/60 p-4 rounded-2xl border border-neutral-800">
            <div>
              <p className="text-[10px] uppercase text-neutral-500 font-bold tracking-wider">Estado de Acceso</p>
              <p className="text-emerald-400 font-bold text-sm flex items-center gap-2 mt-0.5">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse"></span> 
                Válida / Activa
              </p>
            </div>
            <span className="bg-amber-500/10 text-amber-500 text-xs font-bold px-3 py-1 rounded-full border border-amber-500/20">
              {inscripcion.rol.nombre}
            </span>
          </div>

          {/* DATOS DEL PARTICIPANTE */}
          <div className="space-y-4">
            <div>
              <p className="text-xs text-neutral-500 uppercase font-semibold">Participante</p>
              <p className="text-2xl font-bold text-white">{inscripcion.participante.nombre} {inscripcion.participante.apellido}</p>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="bg-neutral-950/40 p-3.5 rounded-xl border border-neutral-800/50">
                <p className="text-[10px] text-neutral-500 uppercase font-semibold">DNI</p>
                <p className="text-sm font-medium text-neutral-200">{inscripcion.participante.dni}</p>
              </div>
              <div className="bg-neutral-950/40 p-3.5 rounded-xl border border-neutral-800/50">
                <p className="text-[10px] text-neutral-500 uppercase font-semibold">Localidad</p>
                <p className="text-sm font-medium text-neutral-200">{inscripcion.participante.localidad?.nombre || 'No especificada'}</p>
              </div>
            </div>

            <div className="bg-neutral-950/40 p-4 rounded-xl border border-neutral-800/50">
              <p className="text-[10px] text-neutral-500 uppercase font-semibold mb-1">Fecha y Ubicación del Evento</p>
              <p className="text-sm font-medium text-neutral-200">
                🗓️ {new Date(inscripcion.evento.fechaInicio).toLocaleDateString('es-AR', { dateStyle: 'full' })}
              </p>
              <p className="text-xs text-neutral-400 mt-1">
                📍 {inscripcion.evento.localidad?.nombre || 'Ubicación remota'}
              </p>
            </div>
          </div>

          {/* FOOTER */}
          <div className="pt-4 border-t border-neutral-800 text-center">
            <p className="text-[11px] text-neutral-500 font-medium">Eventify • Sistema de Acreditación Inteligente</p>
          </div>

        </div>
      </div>
    </div>
  );
}