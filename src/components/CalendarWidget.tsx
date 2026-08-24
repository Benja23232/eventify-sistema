'use client'
import React, { useState } from 'react';
import Link from 'next/link'; // Importamos Link

const isSameDay = (date1: Date, date2: Date) => {
  return date1.getFullYear() === date2.getFullYear() &&
         date1.getMonth() === date2.getMonth() &&
         date1.getDate() === date2.getDate();
};

export default function CalendarWidget({ eventos }: { eventos: any[] }) {
  const [currentViewDate, setCurrentViewDate] = useState(new Date());

  const changeMonth = (offset: number) => {
    const newDate = new Date(currentViewDate);
    newDate.setMonth(newDate.getMonth() + offset);
    setCurrentViewDate(newDate);
  };

  const daysInMonth = new Date(currentViewDate.getFullYear(), currentViewDate.getMonth() + 1, 0).getDate();
  const days = Array.from({ length: daysInMonth }, (_, i) => i + 1);

  return (
    <div className="bg-neutral-900 rounded-[20px] p-5 shadow-lg border border-neutral-800/30">
      <div className="flex justify-between items-center mb-4 text-white font-bold">
        <button onClick={() => changeMonth(-1)} className="hover:text-amber-500 transition-colors px-2">«</button>
        <h3>
          {currentViewDate.toLocaleString('es-AR', { month: 'long', year: 'numeric' }).toUpperCase()}
        </h3>
        <button onClick={() => changeMonth(1)} className="hover:text-amber-500 transition-colors px-2">»</button>
      </div>
      
      <div className="grid grid-cols-7 gap-1 text-center text-xs text-neutral-500 mb-2">
        {['D', 'L', 'M', 'M', 'J', 'V', 'S'].map((d, index) => <span key={index}>{d}</span>)}
      </div>

      <div className="grid grid-cols-7 gap-1 text-center">
        {days.map((day) => {
          const dateToCheck = new Date(currentViewDate.getFullYear(), currentViewDate.getMonth(), day);
          
          // Buscamos el evento de este día (si existe)
          const event = eventos.find(e => isSameDay(new Date(e.fechaInicio), dateToCheck));

          const DayCircle = (
            <div className={`w-8 h-8 flex items-center justify-center rounded-full text-sm transition-all duration-300
              ${event 
                ? 'bg-amber-500 text-neutral-950 font-bold shadow-lg shadow-amber-500/20 cursor-pointer hover:scale-110' 
                : 'text-neutral-300 hover:bg-neutral-800'
              }`}
            >
              {day}
            </div>
          );

          return (
            <div key={day} className="flex justify-center items-center py-1">
              {/* Si hay evento, lo envolvemos en un Link. Si no, mostramos el círculo normal */}
              {event ? (
                <Link href={`/eventos/${event.id}`}>
                  {DayCircle}
                </Link>
              ) : (
                DayCircle
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}