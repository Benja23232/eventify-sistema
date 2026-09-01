import React from 'react';
import prisma from '@/lib/prisma';
import Link from 'next/link';
import FormularioNuevoEvento from '@/components/FormularioNuevoEvento';

export default async function NuevoEventoPage() {
  const localidades = await prisma.localidad.findMany({
    orderBy: { nombre: 'asc' }
  });

  return (
    <div className="min-h-screen bg-neutral-950 text-neutral-200 p-8">
      <div className="max-w-xl mx-auto bg-neutral-900 p-8 rounded-[20px] border border-neutral-800 shadow-2xl">
        <Link href="/" className="text-neutral-500 mb-4 block hover:text-amber-500 transition-colors text-sm font-medium">
          ← Volver
        </Link>
        
        <h1 className="text-2xl font-bold text-white mb-6">Crear Evento</h1>
        
        <FormularioNuevoEvento localidades={localidades} />
      </div>
    </div>
  );
}