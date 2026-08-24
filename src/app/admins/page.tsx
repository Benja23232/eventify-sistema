import React from 'react';
import prisma from '@/lib/prisma';
import Link from 'next/link';
import { getSession } from '@/lib/auth';
import { redirect } from 'next/navigation';
import { crearAdmin, eliminarAdmin } from '@/lib/actions';

export default async function AdminsPage() {
  const session = await getSession();
  if (!session) redirect('/login');

  const rolesArray = Array.isArray(session.roles) ? (session.roles as string[]) : [];
  const esSuperAdmin = rolesArray.includes('ROLE_SUPER_ADMIN') || rolesArray.includes('SUPER_ADMIN');

  // SEGURIDAD ESTRICTA: Si no es Super Admin, lo expulsamos al inicio
  if (!esSuperAdmin) {
    redirect('/');
  }

  // Traemos los administradores y las localidades para el formulario
  const [admins, localidades] = await Promise.all([
    prisma.admin.findMany({
      include: { localidad: true },
      orderBy: { email: 'asc' }
    }),
    prisma.localidad.findMany({ orderBy: { nombre: 'asc' } })
  ]);

  return (
    <div className="min-h-screen bg-neutral-950 text-neutral-200 font-sans p-6 md:p-12">
      <div className="max-w-7xl mx-auto">
        
        <Link href="/" className="text-neutral-500 hover:text-amber-500 transition-colors mb-6 inline-block text-sm font-medium">
          ← Volver al Dashboard
        </Link>
        
        <div className="mb-8">
          <h1 className="text-4xl font-extrabold text-white tracking-tight">Gestión de Administradores</h1>
          <p className="text-neutral-400 text-sm mt-1">Panel exclusivo de Super Administrador para control de accesos y localidades.</p>
        </div>

        {/* LAYOUT EN DOS COLUMNAS */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* COLUMNA IZQUIERDA: FORMULARIO DE CREACIÓN */}
          <div className="lg:col-span-1">
            <div className="bg-neutral-900/50 backdrop-blur-xl p-8 rounded-3xl border border-neutral-800 shadow-2xl sticky top-6">
              <h3 className="text-xl font-bold text-white mb-6 border-b border-neutral-800 pb-4">Nuevo Administrador</h3>
              
              <form 
                action={async (formData) => {
                  'use server'
                  const res = await crearAdmin(formData);
                  if (!res.success) {
                    console.error(res.message);
                  }
                }}
                className="flex flex-col gap-5"
              >
                <div>
                  <label className="text-xs text-neutral-400 uppercase font-semibold block mb-2">Correo Electrónico *</label>
                  <input 
                    type="email" 
                    name="email" 
                    required 
                    placeholder="admin@eventify.com" 
                    className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-4 py-3 text-white outline-none focus:border-amber-500" 
                  />
                </div>

                <div>
                  <label className="text-xs text-neutral-400 uppercase font-semibold block mb-2">Contraseña Temporal *</label>
                  <input 
                    type="password" 
                    name="password" 
                    required 
                    placeholder="••••••••" 
                    className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-4 py-3 text-white outline-none focus:border-amber-500" 
                  />
                </div>

                <div>
                  <label className="text-xs text-neutral-400 uppercase font-semibold block mb-2">Rol del Sistema *</label>
                  <select 
                    name="rol" 
                    required 
                    className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-4 py-3 text-white outline-none focus:border-amber-500 cursor-pointer"
                  >
                    <option value="ROLE_ADMIN">Admin Local (Asignado a una ciudad)</option>
                    <option value="ROLE_SUPER_ADMIN">Super Admin (Acceso total)</option>
                  </select>
                </div>

                <div>
                  <label className="text-xs text-neutral-400 uppercase font-semibold block mb-2">Localidad Asignada</label>
                  <select 
                    name="localidadId" 
                    className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-4 py-3 text-white outline-none focus:border-amber-500 cursor-pointer"
                  >
                    <option value="">-- Ninguna (Para Super Admin) --</option>
                    {localidades.map(loc => (
                      <option key={loc.id} value={loc.id}>{loc.nombre}</option>
                    ))}
                  </select>
                  <p className="text-[11px] text-neutral-500 mt-1.5">Si es Super Admin global, dejar vacío.</p>
                </div>

                <button 
                  type="submit" 
                  className="w-full bg-amber-500 hover:bg-amber-600 text-neutral-950 font-extrabold p-4 rounded-xl mt-2 transition-all shadow-[0_4px_14px_0_rgba(245,158,11,0.39)] text-sm"
                >
                  Crear Administrador
                </button>
              </form>
            </div>
          </div>

          {/* COLUMNA DERECHA: LISTADO DE ADMINISTRADORES */}
          <div className="lg:col-span-2">
            <div className="bg-neutral-900/50 backdrop-blur-xl border border-neutral-800 rounded-3xl overflow-hidden shadow-2xl">
              <div className="p-6 border-b border-neutral-800 bg-neutral-900/80">
                <h3 className="text-xl font-bold text-white">Administradores Registrados ({admins.length})</h3>
              </div>

              <div className="divide-y divide-neutral-800">
                {admins.map((adm) => {
                  const rolesList = Array.isArray(adm.roles) ? (adm.roles as string[]).join(', ') : 'ADMIN';
                  const esSuper = rolesList.includes('SUPER_ADMIN');

                  return (
                    <div key={adm.id} className="p-6 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 hover:bg-neutral-800/20 transition-colors">
                      <div>
                        <div className="flex items-center gap-3 mb-1">
                          <h4 className="font-bold text-white text-lg">{adm.email}</h4>
                          <span className={`text-[10px] font-extrabold px-3 py-0.5 rounded-full uppercase tracking-widest ${esSuper ? 'bg-amber-500/10 text-amber-500 border border-amber-500/20' : 'bg-neutral-800 text-neutral-300 border border-neutral-700'}`}>
                            {esSuper ? 'Super Admin' : 'Admin Local'}
                          </span>
                        </div>
                        <p className="text-neutral-400 text-xs">
                          📍 Localidad: <span className="text-neutral-200 font-semibold">{adm.localidad?.nombre || 'Acceso Global (Todas)'}</span>
                        </p>
                      </div>

                      {/* Botón para eliminar (solo si no es su propia sesión) */}
                      {adm.id !== session.id && (
                        <form action={async () => {
                          'use server'
                          await eliminarAdmin(adm.id);
                        }}>
                          <button 
                            type="submit" 
                            className="bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/20 px-4 py-2 rounded-xl text-xs font-bold transition-colors whitespace-nowrap"
                          >
                            Eliminar
                          </button>
                        </form>
                      )}
                    </div>
                  );
                })}
              </div>

            </div>
          </div>

        </div>

      </div>
    </div>
  );
}