import React from 'react';
import { Project } from '../types';
import { RotateCcw, Trash2, Box, Info } from 'lucide-react';
import { getTagColor } from '../utils';

interface ArchivedViewProps {
  projects: Project[];
  onRestore: (project: Project) => void;
  onDelete: (id: number) => void;
  onClearAll: () => void;
}

const ArchivedView: React.FC<ArchivedViewProps> = ({ projects, onRestore, onDelete, onClearAll }) => {
  if (projects.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-24 text-gray-400">
        <Box size={48} className="mb-4 opacity-50" />
        <p>目前沒有已歸檔的專案。</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center bg-gray-100 p-4 rounded-xl border border-gray-200">
        <div className="flex items-center text-gray-600 text-sm">
            <Info size={16} className="mr-2" />
            已結案的歷史專案
        </div>
        <button 
            onClick={onClearAll}
            className="flex items-center bg-red-600 text-white text-xs px-3 py-2 rounded-lg hover:bg-red-700 transition shadow-sm font-medium"
        >
          <Trash2 size={14} className="mr-1.5" /> 清空所有歸檔
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {projects.map(project => (
          <div key={project.id} className="bg-gray-50/80 rounded-xl p-5 border border-gray-200 hover:opacity-100 hover:bg-white hover:shadow-md transition duration-200 group">
            <div className="flex justify-between items-start mb-3">
              <h3 className="text-lg font-bold text-gray-600 group-hover:text-gray-800">{project.name}</h3>
              <div className="flex gap-2">
                <button 
                    onClick={() => onRestore(project)} 
                    title="還原" 
                    className="p-1.5 text-emerald-600 bg-emerald-50 rounded-md hover:bg-emerald-100 transition"
                >
                    <RotateCcw size={16} />
                </button>
                <button 
                    onClick={() => onDelete(project.id)} 
                    title="永久刪除" 
                    className="p-1.5 text-red-400 hover:text-red-600 hover:bg-red-50 rounded-md transition"
                >
                    <Trash2 size={16} />
                </button>
              </div>
            </div>
            <div className="text-xs text-gray-500 mb-3 font-mono">
                歸檔日期：{project.deadline}
            </div>
            <div className="flex flex-wrap gap-2">
              {project.tags.map(tag => {
                const color = getTagColor(tag);
                return (
                  <span key={tag} className={`text-xs px-2 py-1 rounded border ${color.bg} ${color.text} ${color.border}`}>
                    {tag}
                  </span>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default ArchivedView;