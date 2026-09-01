import React from 'react';
import prisma from '@/lib/prisma'; 
import Link from 'next/link';
import CalendarWidget from '@/components/CalendarWidget';
import { getSession } from '@/lib/auth';
import { logoutAction } from '@/lib/actions';
import { redirect } from 'next/navigation';

export default async function Dashboard() {
  const admin = await getSession();
  if (!admin) redirect('/login');

  const rolesArray = Array.isArray(admin.roles) ? (admin.roles as string[]) : [];
  const esSuperAdmin = rolesArray.includes('ROLE_SUPER_ADMIN') || rolesArray.includes('SUPER_ADMIN');

  const eventos = await prisma.evento.findMany({
    orderBy: { fechaInicio: 'asc' },
    include: {
      localidad: true,
      _count: { select: { inscripciones: true } }
    }
  });

  const eventoDestacado = eventos[0];
  const otrosEventos = eventos.slice(1);

  const formatearFecha = (fecha: Date) => {
    return new Intl.DateTimeFormat('es-AR', {
      day: '2-digit', month: 'short'
    }).format(fecha);
  };

  return (
    <div className="min-h-screen bg-neutral-950 text-neutral-200 font-sans p-4 sm:p-6 md:p-12">
      <div className="max-w-7xl mx-auto">
        
        {/* HEADER RESPONSIVO */}
        <header className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6 md:mb-8 bg-neutral-900/45 backdrop-blur-xl p-5 md:p-6 rounded-3xl border border-neutral-800">
          <div>
            <h1 className="text-2xl md:text-3xl font-extrabold tracking-tighter text-white">EVENTIFY</h1>
            <p className="text-neutral-400 text-xs mt-1">
              Sesión: <span className="text-amber-500 font-bold">{admin.email}</span> 
              <span className="ml-2 bg-neutral-800 text-neutral-300 px-2 py-0.5 rounded-md text-[10px] uppercase font-semibold">
                {esSuperAdmin ? 'Super Admin' : `Admin: ${admin.localidad?.nombre || 'Local'}`}
              </span>
            </p>
          </div>

          <div className="flex items-center justify-between w-full sm:w-auto gap-4">
            <div className="w-10 h-10 md:w-11 md:h-11 bg-neutral-900 rounded-full border border-neutral-800 flex items-center justify-center shadow-inner shrink-0">
              <span className="text-amber-500 font-bold text-sm">
                {admin.email.substring(0, 2).toUpperCase()}
              </span>
            </div>
            
            <form action={logoutAction}>
              <button 
                type="submit" 
                className="bg-red-500/10 hover:bg-red-500/20 text-red-400 font-semibold text-xs px-4 py-2.5 rounded-xl border border-red-500/20 transition-colors"
              >
                Cerrar Sesión
              </button>
            </form>
          </div>
        </header>

        {/* NAVEGACIÓN */}
        <nav className="flex gap-6 md:gap-8 border-b border-neutral-800 mb-8 md:mb-10 pb-4 overflow-x-auto whitespace-nowrap text-sm">
          <Link href="/" className="text-amber-500 font-bold border-b-2 border-amber-500 pb-[18px]">EVENTOS</Link>
          <Link href="/inscripciones" className="text-neutral-400 hover:text-white font-medium transition-colors">INSCRIPCIONES</Link>
          <Link href="/participantes" className="text-neutral-400 hover:text-white font-medium transition-colors">PARTICIPANTES</Link>
          
          {esSuperAdmin && (
            <>
              <Link href="/admins" className="text-neutral-400 hover:text-white font-medium transition-colors">ADMINISTRADORES</Link>
              <Link href="/localidades" className="text-emerald-500 hover:text-emerald-400 font-medium transition-colors">LOCALIDADES</Link>
            </>
          )}
        </nav>

        {/* LAYOUT PRINCIPAL */}
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 md:gap-8">
          
          {/* SIDEBAR */}
          <aside className="col-span-1 flex flex-col gap-6 md:gap-8">
            <CalendarWidget eventos={eventos} />
            
            <Link 
              href="/eventos/nuevo" 
              className="w-full flex items-center justify-center gap-2 bg-amber-500 hover:bg-amber-600 text-neutral-950 font-bold py-4 rounded-2xl shadow-[0_8px_20px_-5px_rgba(245,158,11,0.3)] transition-all hover:scale-[1.02]"
            >
              + Nuevo Evento
            </Link>
          </aside>

          {/* CONTENIDO PRINCIPAL */}
          <main className="col-span-1 lg:col-span-3 flex flex-col gap-6 md:gap-8">
            
            {/* EVENTO DESTACADO */}
            {eventoDestacado ? (
              <Link 
                href={`/eventos/${eventoDestacado.id}`}
                className="block bg-neutral-900/50 backdrop-blur-xl rounded-3xl border border-neutral-800 relative overflow-hidden group hover:border-amber-500 transition-all cursor-pointer shadow-lg hover:shadow-amber-500/10 min-h-[300px] flex flex-col justify-end"
              >
                {/* IMAGEN DE FONDO */}
                {eventoDestacado.imagen ? (
                  <>
                    <img 
                      src={eventoDestacado.imagen} 
                      alt={eventoDestacado.nombre} 
                      className="absolute inset-0 w-full h-full object-cover opacity-30 group-hover:opacity-40 transition-opacity duration-500 group-hover:scale-105" 
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-neutral-950 via-neutral-950/80 to-transparent"></div>
                  </>
                ) : (
                  <div className="absolute top-0 right-0 p-6 md:p-8 opacity-5 pointer-events-none transition-transform duration-500 group-hover:scale-110 group-hover:opacity-10">
                    <span className="text-7xl md:text-9xl font-black text-white">01</span>
                  </div>
                )}
                
                <div className="relative z-10 p-6 sm:p-8">
                  <div className="flex flex-wrap items-center gap-3">
                    <span className="text-amber-500 font-bold text-xs uppercase tracking-widest bg-amber-500/10 px-3 py-1 rounded-full border border-amber-500/20 backdrop-blur-md">
                      Próximo Evento
                    </span>
                    <span className="bg-neutral-800/80 text-neutral-300 text-xs font-semibold px-3 py-1 rounded-full border border-neutral-700 backdrop-blur-md">
                      📍 {eventoDestacado.localidad?.nombre || 'General'}
                    </span>
                  </div>

                  <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-white mt-4 mb-2 group-hover:text-amber-400 transition-colors drop-shadow-md">
                    {eventoDestacado.nombre}
                  </h2>
                  
                  <p className="text-neutral-300 max-w-xl text-sm sm:text-base line-clamp-2 drop-shadow-md">
                    {eventoDestacado.descripcion}
                  </p>
                  
                  <div className="flex gap-6 mt-6 md:mt-8">
                    <div className="bg-neutral-950/50 p-3 rounded-xl border border-neutral-800/50 backdrop-blur-sm">
                      <p className="text-neutral-400 text-[10px] uppercase font-bold tracking-wider mb-1">Fecha</p>
                      <p className="text-white font-bold text-sm sm:text-base">{formatearFecha(eventoDestacado.fechaInicio)}</p>
                    </div>
                    <div className="bg-neutral-950/50 p-3 rounded-xl border border-neutral-800/50 backdrop-blur-sm">
                      <p className="text-neutral-400 text-[10px] uppercase font-bold tracking-wider mb-1">Inscriptos</p>
                      <p className="text-white font-bold text-sm sm:text-base">{eventoDestacado._count.inscripciones}</p>
                    </div>
                  </div>
                </div>
              </Link>
            ) : (
              <div className="bg-neutral-900/50 p-8 md:p-12 rounded-3xl border border-neutral-800 text-center text-neutral-600 text-sm">
                No hay eventos cargados en el sistema.
              </div>
            )}

            {/* EVENTOS RESTANTES */}
            {otrosEventos.length > 0 && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {otrosEventos.map((evento) => (
                  <Link 
                    key={evento.id} 
                    href={`/eventos/${evento.id}`} 
                    className="bg-neutral-900/50 rounded-2xl border border-neutral-800 hover:border-amber-500/50 transition-all flex flex-col overflow-hidden group"
                  >
                    {/* MINIATURA DEL EVENTO */}
                    {evento.imagen && (
                      <div className="w-full h-32 overflow-hidden relative">
                        <img 
                          src={evento.imagen} 
                          alt={evento.nombre} 
                          className="w-full h-full object-cover opacity-70 group-hover:opacity-100 group-hover:scale-105 transition-all duration-500" 
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-neutral-900/50 to-transparent"></div>
                      </div>
                    )}

                    <div className="p-6 flex flex-col justify-between flex-1">
                      <div>
                        <div className="flex justify-between items-start mb-2 gap-2">
                          <h3 className="font-bold text-white text-base md:text-lg group-hover:text-amber-400 transition-colors line-clamp-1">{evento.nombre}</h3>
                        </div>
                        
                        <div className="flex items-center gap-2 mb-4">
                          <span className="text-[10px] bg-neutral-800 text-neutral-300 px-2 py-1 rounded-md border border-neutral-700 shrink-0 uppercase font-bold">
                            {evento.localidad?.nombre || 'General'}
                          </span>
                        </div>

                        <p className="text-neutral-500 text-xs sm:text-sm font-medium">🗓️ {formatearFecha(evento.fechaInicio)} • 👥 {evento._count.inscripciones} inscriptos</p>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            )}

          </main>
        </div>
      </div>
    </div>
  );
}