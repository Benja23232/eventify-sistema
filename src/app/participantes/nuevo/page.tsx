import React from 'react';
import prisma from '@/lib/prisma';
import Link from 'next/link';
import FormularioNuevoParticipante from '@/components/FormInscripcion';

export default async function NuevoParticipantePage() {
  const localidades = await prisma.localidad.findMany({
    orderBy: { nombre: 'asc' }
  });

  return (
    <div className="min-h-screen bg-neutral-950 text-neutral-200 p-6 md:p-12">
      <div className="max-w-2xl mx-auto">
        <Link href="/participantes" className="text-neutral-500 mb-6 block hover:text-amber-500 transition-colors font-medium text-sm">
          ← Volver a Participantes
        </Link>
        
        <div className="bg-neutral-900/50 backdrop-blur-xl p-8 rounded-3xl border border-neutral-800 shadow-xl">
          <h1 className="text-2xl font-extrabold text-white mb-2">Nuevo Participante</h1>
          <p className="text-neutral-400 text-xs sm:text-sm mb-6">Completá los datos personales, de contacto e información médica.</p>
          
          <FormularioNuevoParticipante localidades={localidades} />
        </div>
      </div>
    </div>
  );
}