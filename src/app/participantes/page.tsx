export const dynamic = 'force-dynamic';

import React from 'react';
import prisma from '@/lib/prisma';
import Link from 'next/link';
import { getSession } from '@/lib/auth';
import { redirect } from 'next/navigation';

export default async function ParticipantesPage() {
  const admin = await getSession();
  if (!admin) redirect('/login');

  const rolesArray = Array.isArray(admin.roles) ? (admin.roles as string[]) : [];
  const esSuperAdmin = rolesArray.includes('ROLE_SUPER_ADMIN') || rolesArray.includes('SUPER_ADMIN');

  const filtroLocalidad = esSuperAdmin ? {} : { localidadId: admin.localidadId ?? undefined };

  const participantes = await prisma.participante.findMany({
    where: filtroLocalidad,
    include: { localidad: true },
    orderBy: [
      { localidad: { nombre: 'asc' } },
      { apellido: 'asc' }
    ]
  });

  const tieneAlertaMedica = (p: any) => {
    const tieneDieta = p.dieta && p.dieta.toLowerCase() !== 'no' && p.dieta.toLowerCase() !== 'ninguna';
    const tieneMedicacion = p.medicacion && p.medicacion.toLowerCase() !== 'no' && p.medicacion.toLowerCase() !== 'ninguna';
    return tieneDieta || tieneMedicacion;
  };

  return (
    <div className="min-h-screen bg-neutral-950 text-neutral-200 p-4 sm:p-6 md:p-12">
      <div className="max-w-7xl mx-auto">
        <Link href="/" className="text-neutral-500 hover:text-amber-500 transition-colors mb-6 inline-block text-sm">
          ← Volver al Dashboard
        </Link>
        
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
          <div>
            <h1 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">Participantes</h1>
            <p className="text-neutral-400 text-xs sm:text-sm mt-1">
              {esSuperAdmin 
                ? 'Listado general ordenado por localidad y apellido' 
                : `Mostrando participantes de: ${admin.localidad?.nombre}`}
            </p>
          </div>

          {/* BOTÓN NUEVO PARTICIPANTE */}
          <Link 
            href="/participantes/nuevo" 
            className="bg-amber-500 hover:bg-amber-600 text-neutral-950 font-bold px-5 py-3 rounded-2xl transition-all shadow-lg shadow-amber-500/10 text-xs sm:text-sm flex items-center gap-2 shrink-0"
          >
            + Nuevo Participante
          </Link>
        </div>

        <div className="bg-neutral-900/50 border border-neutral-800 rounded-3xl overflow-hidden shadow-2xl">
          {participantes.length === 0 ? (
            <div className="p-12 text-center text-neutral-500 text-sm">
              No hay participantes registrados.
            </div>
          ) : (
            <div className="divide-y divide-neutral-800">
              {participantes.map((p) => (
                <div key={p.id} className="p-4 sm:p-6 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 hover:bg-neutral-800/30 transition-colors">
                  <div>
                    <h3 className="text-white font-bold text-base sm:text-lg flex items-center gap-2">
                      {p.nombre} {p.apellido}
                      {tieneAlertaMedica(p) && (
                        <span className="bg-red-500/20 text-red-400 text-[10px] px-2 py-0.5 rounded-full border border-red-500/30 uppercase font-bold tracking-widest" title="Tiene dieta especial o medicación">
                          ⚕️ Info Médica
                        </span>
                      )}
                    </h3>
                    <p className="text-neutral-400 text-xs flex flex-wrap items-center gap-2 sm:gap-3 mt-1.5">
                      <span>DNI: {p.dni}</span>
                      <span className="text-neutral-700 hidden sm:inline">•</span>
                      <span className="bg-amber-500/10 text-amber-500 font-bold px-3 py-0.5 rounded-full border border-amber-500/20 text-[11px] uppercase tracking-wider">
                        📍 {p.localidad?.nombre || 'Sin localidad'}
                      </span>
                      {p.email && (
                        <>
                          <span className="text-neutral-700 hidden sm:inline">•</span>
                          <span className="truncate max-w-[150px] sm:max-w-[200px]" title={p.email || ''}>✉️ {p.email}</span>
                        </>
                      )}
                    </p>
                  </div>
                  <Link href={`/participantes/${p.id}`} className="w-full sm:w-auto text-center bg-neutral-800 hover:bg-neutral-700 text-white px-5 py-2.5 rounded-xl text-xs font-bold transition-colors shrink-0">
                    Ver Perfil
                  </Link>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}