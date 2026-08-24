import React from 'react';
import prisma from '@/lib/prisma';
import Link from 'next/link';
import FormInscripcion from '@/components/FormInscripcion';

export default async function NuevaInscripcionPage() {
  // Ahora también traemos las localidades ordenadas alfabéticamente
  const [eventos, roles, localidades] = await Promise.all([
    prisma.evento.findMany({ 
      where: { fechaFin: { gte: new Date() } },
      orderBy: { fechaInicio: 'asc' } 
    }),
    prisma.rol.findMany(),
    prisma.localidad.findMany({ orderBy: { nombre: 'asc' } }) // ← NUEVO
  ]);

  return (
    <div className="min-h-screen bg-neutral-950 text-neutral-200 p-6 md:p-12">
      <div className="max-w-2xl mx-auto">
        <Link href="/inscripciones" className="text-neutral-500 mb-8 block hover:text-amber-500 transition-colors font-medium">
          ← Volver a Inscripciones
        </Link>
        
        <div className="mb-8">
          <h1 className="text-4xl font-extrabold text-white tracking-tighter">Nueva Inscripción</h1>
          <p className="text-neutral-400 mt-2">Buscá al participante por DNI para registrarlo rápidamente.</p>
        </div>
        
        {/* Le pasamos las localidades como propiedad extra */}
        <FormInscripcion eventos={eventos} roles={roles} localidades={localidades} />
        
      </div>
    </div>
  );
}