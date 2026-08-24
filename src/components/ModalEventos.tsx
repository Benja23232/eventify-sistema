'use client'
import React, { useState } from 'react';

export default function ModalEventos({ inscripciones }: { inscripciones: any[] }) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      {/* BOTÓN PARA ABRIR EL MODAL */}
      <button 
        onClick={() => setIsOpen(true)}
        className="bg-amber-500 hover:bg-amber-600 text-neutral-950 font-bold py-2 px-6 rounded-xl transition-all shadow-[0_4px_14px_0_rgba(245,158,11,0.39)] text-sm whitespace-nowrap mt-2"
      >
        Ver Lista de Eventos
      </button>

      {/* OVERLAY Y MODAL (Solo se renderiza si isOpen es true) */}
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm transition-all">
          
          <div className="bg-neutral-900 border border-neutral-800 rounded-3xl w-full max-w-2xl overflow-hidden shadow-2xl relative flex flex-col max-h-[85vh] animate-in fade-in zoom-in-95 duration-200">
            
            {/* HEADER DEL MODAL */}
            <div className="p-6 border-b border-neutral-800 flex justify-between items-center bg-neutral-900/50">
              <h3 className="text-xl font-bold text-white tracking-wide">Historial de Eventos</h3>
              <button 
                onClick={() => setIsOpen(false)}
                className="text-neutral-500 hover:text-white transition-colors bg-neutral-800 hover:bg-neutral-700 w-8 h-8 rounded-full flex items-center justify-center font-bold"
              >
                ✕
              </button>
            </div>

            {/* CUERPO DEL MODAL (Scrollable si hay muchos) */}
            <div className="p-2 overflow-y-auto">
              {inscripciones.length === 0 ? (
                <div className="p-12 text-center text-neutral-500">
                  Este participante todavía no se inscribió a ningún evento.
                </div>
              ) : (
                <div className="divide-y divide-neutral-800/50">
                  {inscripciones.map((ins) => (
                    <div key={ins.id} className="p-4 mx-2 my-1 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 hover:bg-neutral-800/30 rounded-2xl transition-colors">
                      <div>
                        <h4 className="font-bold text-white text-lg">{ins.evento.nombre}</h4>
                        <p className="text-neutral-400 text-xs mt-1">
                          🗓️ {new Date(ins.evento.fechaInicio).toLocaleDateString('es-AR')}
                        </p>
                      </div>
                      <span className="bg-amber-500/10 text-amber-500 text-xs font-semibold px-3 py-1 rounded-full border border-amber-500/20 shadow-sm">
                        {ins.rol.nombre}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
            
          </div>
        </div>
      )}
    </>
  );
}