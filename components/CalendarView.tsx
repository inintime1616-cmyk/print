import React, { useState } from 'react';
import { Project } from '../types';
import { ChevronLeft, ChevronRight } from 'lucide-react';

interface CalendarViewProps {
  projects: Project[];
  onEdit: (project: Project) => void;
}

const CalendarView: React.FC<CalendarViewProps> = ({ projects, onEdit }) => {
  const [currentDate, setCurrentDate] = useState(new Date());

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const firstDayOfMonth = new Date(year, month, 1).getDay();

  const changeMonth = (delta: number) => {
    setCurrentDate(new Date(year, month + delta, 1));
  };

  const getProjectsForDate = (day: number) => {
    const dateStr = new Date(year, month, day + 1).toISOString().split('T')[0];
    return projects.filter(p => p.deadline === dateStr);
  };

  const isToday = (day: number) => {
    const today = new Date();
    return day === today.getDate() && month === today.getMonth() && year === today.getFullYear();
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center bg-white p-4 rounded-xl shadow-sm border border-gray-200">
        <button onClick={() => changeMonth(-1)} className="flex items-center text-gray-600 hover:bg-gray-100 px-3 py-1.5 rounded-lg transition">
          <ChevronLeft size={18} className="mr-1" /> 上個月
        </button>
        <h2 className="text-xl font-bold text-gray-800">
          {year} 年 {month + 1} 月
        </h2>
        <button onClick={() => changeMonth(1)} className="flex items-center text-gray-600 hover:bg-gray-100 px-3 py-1.5 rounded-lg transition">
          下個月 <ChevronRight size={18} className="ml-1" />
        </button>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="grid grid-cols-7 text-center border-b border-gray-200 bg-gray-50">
          {['日', '一', '二', '三', '四', '五', '六'].map((d, i) => (
            <div key={i} className={`py-3 text-sm font-bold ${i === 0 || i === 6 ? 'text-brand-600' : 'text-gray-600'}`}>
              {d}
            </div>
          ))}
        </div>
        <div className="grid grid-cols-7 gap-px bg-gray-200">
          {Array.from({ length: firstDayOfMonth }).map((_, i) => (
            <div key={`empty-${i}`} className="bg-white min-h-[120px]" />
          ))}
          
          {Array.from({ length: daysInMonth }).map((_, i) => {
            const day = i + 1;
            const dayProjects = getProjectsForDate(day);
            const today = isToday(day);

            return (
              <div key={day} className={`bg-white min-h-[120px] p-2 hover:bg-brand-50/30 transition-colors relative group`}>
                <div className={`flex items-center justify-between mb-2 ${today ? 'text-brand-600' : 'text-gray-500'}`}>
                  <span className={`text-sm font-bold w-7 h-7 flex items-center justify-center rounded-full ${today ? 'bg-brand-600 text-white shadow-md' : ''}`}>
                    {day}
                  </span>
                </div>
                
                <div className="space-y-1.5 overflow-y-auto max-h-[80px] custom-scrollbar">
                  {dayProjects.map(p => (
                    <button
                      key={p.id}
                      onClick={() => onEdit(p)}
                      className="w-full text-left text-[10px] md:text-xs p-1.5 rounded bg-brand-50 text-brand-700 border-l-2 border-brand-500 truncate hover:bg-brand-100 transition shadow-sm"
                    >
                      {p.name}
                    </button>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>
      <p className="text-center text-gray-400 text-sm">
        提示：月曆僅顯示「進行中」且截止日在當月的專案。
      </p>
    </div>
  );
};

export default CalendarView;