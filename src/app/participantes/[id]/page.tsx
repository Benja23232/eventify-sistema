import React from 'react';
import prisma from '@/lib/prisma';
import Link from 'next/link';
import ModalEventos from '@/components/ModalEventos'; // Importamos nuestro nuevo Modal

export default async function ParticipanteDetallePage({ params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = await params;
  const participanteId = parseInt(resolvedParams.id);

  const participante = await prisma.participante.findUnique({
    where: { id: participanteId },
    include: { 
      localidad: true,
      inscripciones: {
        include: {
          evento: true,
          rol: true
        }
      }
    }
  });

  if (!participante) return (
    <div className="min-h-screen bg-neutral-950 text-white p-8">
      <Link href="/participantes" className="text-neutral-500 hover:text-white mb-4 block">← Volver al directorio</Link>
      <p className="text-neutral-400">Participante no encontrado.</p>
    </div>
  );

  return (
    <div className="min-h-screen bg-neutral-950 text-neutral-200 font-sans p-6 md:p-12">
      <div className="max-w-4xl mx-auto">
        
        <Link href="/participantes" className="text-neutral-500 hover:text-amber-500 transition-colors mb-6 inline-block text-sm font-medium">
          ← Volver al directorio
        </Link>

        {/* HEADER DEL PERFIL */}
        <div className="bg-neutral-900/50 backdrop-blur-xl p-8 md:p-10 rounded-3xl border border-neutral-800 mb-8 flex flex-col md:flex-row justify-between items-start md:items-center gap-6 shadow-2xl relative overflow-hidden">
          
          {/* Adorno visual de fondo */}
          <div className="absolute -top-24 -right-24 w-64 h-64 bg-amber-500/5 rounded-full blur-3xl -z-10"></div>

          <div className="z-10">
            <div className="flex items-center gap-3 mb-3">
              <span className="bg-amber-500/10 text-amber-500 text-xs font-bold px-3 py-1 rounded-full border border-amber-500/20">
                DNI: {participante.dni}
              </span>
              <span className="bg-neutral-800 text-neutral-300 text-xs font-semibold px-3 py-1 rounded-full border border-neutral-700">
                {participante.localidad?.nombre || 'Sin localidad'}
              </span>
            </div>
            <h1 className="text-5xl font-extrabold text-white tracking-tight">
              {participante.nombre} {participante.apellido}
            </h1>
          </div>
          
          <div className="bg-neutral-950/80 p-6 rounded-3xl border border-neutral-800 text-center z-10 min-w-[200px] shadow-inner flex flex-col items-center">
            <p className="text-xs text-neutral-500 uppercase tracking-wider font-semibold mb-1">Eventos Inscripto</p>
            <p className="text-5xl font-black text-white">{participante.inscripciones.length}</p>
            
            {/* AQUÍ INYECTAMOS NUESTRO COMPONENTE CLIENTE */}
            <ModalEventos inscripciones={participante.inscripciones} />
          </div>
        </div>

        {/* INFORMACIÓN PERSONAL (Ahora centrada en una tarjeta amplia) */}
        <div className="bg-neutral-900/50 backdrop-blur-xl p-8 rounded-3xl border border-neutral-800 shadow-lg">
          <h3 className="text-xl font-bold text-white border-b border-neutral-800 pb-4 mb-6">Información de Contacto y Perfil</h3>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="bg-neutral-950/50 p-5 rounded-2xl border border-neutral-800/50">
              <p className="text-xs text-neutral-500 uppercase font-semibold mb-1">Número de Celular</p>
              <p className="text-neutral-200 font-medium text-lg">{participante.celular || 'No registrado'}</p>
            </div>

            <div className="bg-neutral-950/50 p-5 rounded-2xl border border-neutral-800/50">
              <p className="text-xs text-neutral-500 uppercase font-semibold mb-1">Fecha de Nacimiento</p>
              <p className="text-neutral-200 font-medium text-lg">
                {participante.fechaNacimiento ? new Date(participante.fechaNacimiento).toLocaleDateString('es-AR') : 'No registrada'}
              </p>
            </div>
            
            {/* Si tenés más datos a futuro (como obra social o alergias de tu script), podés ir sumando cuadritos acá */}
          </div>
        </div>

      </div>
    </div>
  );
}