import React from 'react';
import prisma from '@/lib/prisma';
import Link from 'next/link';
import FormularioLocalidad from './FormularioLocalidad';

export default async function LocalidadesPage() {
  const localidades = await prisma.localidad.findMany({
    orderBy: { nombre: 'asc' }
  });

  return (
    <div className="min-h-screen bg-neutral-950 text-white p-6 md:p-12">
      <Link href="/" className="group flex items-center text-neutral-500 hover:text-amber-500 transition-all mb-8">
        <span className="mr-2">←</span> Volver al panel principal
      </Link>

      <h1 className="text-4xl font-extrabold mb-8">📍 Gestionar Localidades</h1>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* FORMULARIO PARA CREAR */}
        <div className="bg-neutral-900 border border-neutral-800 p-6 rounded-3xl h-fit">
          <h2 className="text-xl font-bold mb-4">Agregar Nueva Localidad</h2>
          
          {/* Llamamos al Client Component */}
          <FormularioLocalidad />
          
        </div>

        {/* LISTA DE LOCALIDADES */}
        <div className="bg-neutral-900 border border-neutral-800 p-6 rounded-3xl">
          <h2 className="text-xl font-bold mb-4">Localidades Registradas ({localidades.length})</h2>
          <div className="flex flex-col gap-2 max-h-[60vh] overflow-y-auto pr-2">
            {localidades.map((loc) => (
              <div key={loc.id} className="bg-neutral-950 border border-neutral-800 px-4 py-3 rounded-xl text-neutral-300">
                {loc.nombre}
              </div>
            ))}
            {localidades.length === 0 && (
              <p className="text-neutral-500 text-sm">Aún no hay localidades creadas.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}