'use client';

import React, { useState } from 'react';
import { buscarParticipantePorDni, inscribirExpress, crearParticipanteEInscripcion } from '@/lib/actions';

// Acá solucionamos el error: le decimos a TypeScript exactamente qué va a recibir
export default function FormInscripcion({ 
  eventos, 
  roles, 
  localidades 
}: { 
  eventos: any[]; 
  roles: any[]; 
  localidades: any[]; 
}) {
  const [dniBusqueda, setDniBusqueda] = useState('');
  const [participante, setParticipante] = useState<any>(null);
  const [buscando, setBuscando] = useState(false);
  const [modoNuevo, setModoNuevo] = useState(false);
  const [isPending, setIsPending] = useState(false);
  const [mensaje, setMensaje] = useState<{ tipo: 'error' | 'exito', texto: string } | null>(null);

  // Estados para los campos médicos interactivos
  const [tieneMedicacion, setTieneMedicacion] = useState(false);
  const [tieneDieta, setTieneDieta] = useState(false);
  const [estaVacunado, setEstaVacunado] = useState(false);

  // 1. FUNCIÓN PARA BUSCAR POR DNI
  const handleBuscar = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!dniBusqueda) return;
    
    setBuscando(true);
    setMensaje(null);
    
    const resultado = await buscarParticipantePorDni(dniBusqueda);
    
    if (resultado) {
      setParticipante(resultado);
      setModoNuevo(false);
      setMensaje({ tipo: 'exito', texto: '¡Participante encontrado! Elegí el evento y el rol para inscribirlo.' });
    } else {
      setParticipante(null);
      setModoNuevo(true);
      setMensaje({ tipo: 'error', texto: 'El DNI no está registrado. Completá sus datos a continuación.' });
    }
    setBuscando(false);
  };

  // 2. FUNCIÓN PARA INSCRIBIR A ALGUIEN QUE YA EXISTE
  const handleInscripcionRapida = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsPending(true);
    setMensaje(null);

    const formData = new FormData(e.currentTarget);
    const result = await inscribirExpress(formData);

    if (result && !result.success) {
      setMensaje({ tipo: 'error', texto: result.message });
    } else if (result && result.success) {
      setMensaje({ tipo: 'exito', texto: result.message });
      setParticipante(null);
      setDniBusqueda('');
    }
    setIsPending(false);
  };

  // 3. FUNCIÓN PARA CREAR E INSCRIBIR A ALGUIEN NUEVO
  const handleRegistroNuevo = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsPending(true);
    setMensaje(null);

    const formData = new FormData(e.currentTarget);
    await crearParticipanteEInscripcion(formData);
    
    setMensaje({ tipo: 'exito', texto: '¡Participante creado e inscripto con éxito!' });
    setParticipante(null);
    setModoNuevo(false);
    setDniBusqueda('');
    setIsPending(false);
  };

  return (
    <div className="bg-neutral-900/50 backdrop-blur-xl p-6 md:p-8 rounded-3xl border border-neutral-800 shadow-xl">
      
      {mensaje && (
        <div className={`mb-6 p-4 rounded-xl text-center text-sm font-bold border ${mensaje.tipo === 'error' ? 'bg-red-500/10 text-red-400 border-red-500/20' : 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'}`}>
          {mensaje.texto}
        </div>
      )}

      {/* BUSCADOR DE DNI */}
      {!participante && !modoNuevo && (
        <form onSubmit={handleBuscar} className="flex flex-col gap-4">
          <div>
            <label className="text-xs text-neutral-400 uppercase font-semibold block mb-2">Ingresá el DNI del participante</label>
            <div className="flex gap-2">
              <input 
                type="text" 
                value={dniBusqueda}
                onChange={(e) => setDniBusqueda(e.target.value)}
                placeholder="Ej: 41000000" 
                required 
                className="w-full bg-neutral-950 p-4 rounded-xl border border-neutral-800 focus:border-amber-500 outline-none text-white text-lg font-medium" 
              />
              <button 
                type="submit" 
                disabled={buscando}
                className="bg-amber-500 hover:bg-amber-600 text-neutral-950 font-extrabold px-8 rounded-xl transition-colors disabled:opacity-50 shrink-0"
              >
                {buscando ? '⏳' : 'Buscar'}
              </button>
            </div>
          </div>
        </form>
      )}

      {/* FORMULARIO 1: INSCRIPCIÓN RÁPIDA (Si lo encontró) */}
      {participante && !modoNuevo && (
        <form onSubmit={handleInscripcionRapida} className="flex flex-col gap-5 animate-in fade-in slide-in-from-bottom-4">
          <div className="bg-neutral-950 p-4 rounded-xl border border-neutral-800 flex items-center justify-between">
            <div>
              <p className="text-xs text-neutral-500 uppercase font-bold mb-1">Participante Encontrado</p>
              <p className="text-white font-bold text-lg">{participante.nombre} {participante.apellido}</p>
            </div>
            <button type="button" onClick={() => setParticipante(null)} className="text-amber-500 hover:text-amber-400 text-xs font-bold underline">Cambiar</button>
          </div>
          
          <input type="hidden" name="dni" value={participante.dni} />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-xs text-neutral-400 uppercase font-semibold block mb-2">Seleccionar Evento *</label>
              <select name="eventoId" required className="w-full bg-neutral-950 p-3 rounded-xl border border-neutral-800 focus:border-amber-500 outline-none text-white">
                <option value="">Elegí un evento</option>
                {eventos.map((e) => (
                  <option key={e.id} value={e.id}>{e.nombre}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="text-xs text-neutral-400 uppercase font-semibold block mb-2">Rol *</label>
              <select name="rolId" required className="w-full bg-neutral-950 p-3 rounded-xl border border-neutral-800 focus:border-amber-500 outline-none text-white">
                <option value="">Elegí un rol</option>
                {roles.map((r) => (
                  <option key={r.id} value={r.id}>{r.nombre}</option>
                ))}
              </select>
            </div>
          </div>
          
          <button type="submit" disabled={isPending} className="w-full bg-amber-500 hover:bg-amber-600 text-neutral-950 font-extrabold p-4 rounded-xl mt-2 transition-all disabled:opacity-50">
            {isPending ? '⏳ Inscribiendo...' : '🚀 Confirmar Inscripción Rápida'}
          </button>
        </form>
      )}

      {/* FORMULARIO 2: CREAR E INSCRIBIR (Si NO lo encontró) */}
      {modoNuevo && (
        <form onSubmit={handleRegistroNuevo} className="flex flex-col gap-6 animate-in fade-in slide-in-from-bottom-4">
          <div className="flex justify-between items-center mb-2">
            <h3 className="text-white font-bold text-lg">Completar Registro</h3>
            <button type="button" onClick={() => setModoNuevo(false)} className="text-neutral-500 hover:text-white text-xs font-bold underline">Cancelar</button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-neutral-400 text-xs font-semibold mb-1">Nombre *</label>
              <input required type="text" name="nombre" className="w-full bg-neutral-950 p-3 rounded-xl border border-neutral-800 focus:border-amber-500 outline-none text-white" />
            </div>
            <div>
              <label className="block text-neutral-400 text-xs font-semibold mb-1">Apellido *</label>
              <input required type="text" name="apellido" className="w-full bg-neutral-950 p-3 rounded-xl border border-neutral-800 focus:border-amber-500 outline-none text-white" />
            </div>
            <div>
              <label className="block text-neutral-400 text-xs font-semibold mb-1">DNI *</label>
              <input required type="text" name="dni" defaultValue={dniBusqueda} className="w-full bg-neutral-950 p-3 rounded-xl border border-neutral-800 focus:border-amber-500 outline-none text-white" />
            </div>
            <div>
              <label className="block text-neutral-400 text-xs font-semibold mb-1">Nacimiento *</label>
              <input required type="date" name="fechaNacimiento" className="w-full bg-neutral-950 p-3 rounded-xl border border-neutral-800 focus:border-amber-500 outline-none text-white [color-scheme:dark]" />
            </div>
            <div>
              <label className="block text-neutral-400 text-xs font-semibold mb-1">Email</label>
              <input type="email" name="email" className="w-full bg-neutral-950 p-3 rounded-xl border border-neutral-800 focus:border-amber-500 outline-none text-white" />
            </div>
            <div>
              <label className="block text-neutral-400 text-xs font-semibold mb-1">Celular</label>
              <input type="text" name="celular" className="w-full bg-neutral-950 p-3 rounded-xl border border-neutral-800 focus:border-amber-500 outline-none text-white" />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-neutral-400 text-xs font-semibold mb-1">Localidad *</label>
              <select required name="localidadId" className="w-full bg-neutral-950 p-3 rounded-xl border border-neutral-800 focus:border-amber-500 outline-none text-white">
                <option value="">Seleccioná una localidad</option>
                {localidades.map((loc) => (
                  <option key={loc.id} value={loc.id}>{loc.nombre}</option>
                ))}
              </select>
            </div>
          </div>

          {/* CAMPOS MÉDICOS INTERACTIVOS */}
          <div className="border-t border-neutral-800 pt-4 mt-2">
            <h4 className="text-amber-500 font-bold mb-4 text-xs uppercase tracking-wider">Información Médica</h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-neutral-400 text-xs font-semibold mb-1">Grupo Sanguíneo</label>
                <input type="text" name="grupoSanguineo" className="w-full bg-neutral-950 p-3 rounded-xl border border-neutral-800 focus:border-amber-500 outline-none text-white" />
              </div>
              <div>
                <label className="block text-neutral-400 text-xs font-semibold mb-1">Obra Social</label>
                <input type="text" name="obraSocial" className="w-full bg-neutral-950 p-3 rounded-xl border border-neutral-800 focus:border-amber-500 outline-none text-white" />
              </div>

              {/* MEDICACIÓN */}
              <div className="sm:col-span-2 p-4 bg-neutral-950/50 rounded-xl border border-neutral-800">
                <label className="block text-neutral-400 text-xs font-semibold mb-2">¿Toma medicación o tiene alergias?</label>
                <select name="medicacionSelect" onChange={(e) => setTieneMedicacion(e.target.value === 'si')} className="w-full bg-neutral-950 p-3 rounded-xl border border-neutral-800 focus:border-amber-500 outline-none text-white">
                  <option value="no">No</option>
                  <option value="si">Sí</option>
                </select>
                {tieneMedicacion && (
                  <input required type="text" name="medicacionDetalle" placeholder="Especificar..." className="w-full mt-3 bg-neutral-950 border border-amber-500/50 rounded-xl px-4 py-3 text-white focus:border-amber-500 outline-none" />
                )}
              </div>

              {/* DIETA */}
              <div className="sm:col-span-2 p-4 bg-neutral-950/50 rounded-xl border border-neutral-800">
                <label className="block text-neutral-400 text-xs font-semibold mb-2">¿Tiene dieta especial?</label>
                <select name="dietaSelect" onChange={(e) => setTieneDieta(e.target.value === 'si')} className="w-full bg-neutral-950 p-3 rounded-xl border border-neutral-800 focus:border-amber-500 outline-none text-white">
                  <option value="no">No</option>
                  <option value="si">Sí</option>
                </select>
                {tieneDieta && (
                  <input required type="text" name="dietaDetalle" placeholder="Especificar..." className="w-full mt-3 bg-neutral-950 border border-amber-500/50 rounded-xl px-4 py-3 text-white focus:border-amber-500 outline-none" />
                )}
              </div>

              {/* VACUNACIÓN */}
              <div className="sm:col-span-2 p-4 bg-neutral-950/50 rounded-xl border border-neutral-800">
                <label className="block text-neutral-400 text-xs font-semibold mb-2">¿Está vacunado?</label>
                <select name="vacunadoSelect" onChange={(e) => setEstaVacunado(e.target.value === 'si')} className="w-full bg-neutral-950 p-3 rounded-xl border border-neutral-800 focus:border-amber-500 outline-none text-white">
                  <option value="no">No</option>
                  <option value="si">Sí</option>
                </select>
                {estaVacunado && (
                  <input required type="text" name="vacunadoDetalle" placeholder="Aclaración (opcional)..." className="w-full mt-3 bg-neutral-950 border border-amber-500/50 rounded-xl px-4 py-3 text-white focus:border-amber-500 outline-none" />
                )}
              </div>
            </div>
          </div>

          <div className="border-t border-neutral-800 pt-4 mt-2">
            <h4 className="text-amber-500 font-bold mb-4 text-xs uppercase tracking-wider">Inscripción al Evento</h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-xs text-neutral-400 uppercase font-semibold block mb-2">Evento *</label>
                <select name="eventoId" required className="w-full bg-neutral-950 p-3 rounded-xl border border-neutral-800 focus:border-amber-500 outline-none text-white">
                  <option value="">Elegí un evento</option>
                  {eventos.map((e) => (
                    <option key={e.id} value={e.id}>{e.nombre}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-xs text-neutral-400 uppercase font-semibold block mb-2">Rol *</label>
                <select name="rolId" required className="w-full bg-neutral-950 p-3 rounded-xl border border-neutral-800 focus:border-amber-500 outline-none text-white">
                  <option value="">Elegí un rol</option>
                  {roles.map((r) => (
                    <option key={r.id} value={r.id}>{r.nombre}</option>
                  ))}
                </select>
              </div>
            </div>
          </div>
          
          <button type="submit" disabled={isPending} className="w-full bg-amber-500 hover:bg-amber-600 text-neutral-950 font-extrabold p-4 rounded-xl mt-4 transition-all disabled:opacity-50">
            {isPending ? '⏳ Procesando...' : '🚀 Guardar e Inscribir al Evento'}
          </button>
        </form>
      )}
    </div>
  );
}