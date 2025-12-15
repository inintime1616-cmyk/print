import React from 'react';
import { Project, Stage } from '../types';
import { Clock, AlertCircle, CheckCircle2, Edit2, Archive, Trash2, CalendarClock } from 'lucide-react';
import { getTagColor } from '../utils';

interface ProjectCardProps {
  project: Project;
  onEdit: (project: Project) => void;
  onArchive: (project: Project) => void;
  onDelete: (id: number) => void;
  onUpdate: (project: Project) => void;
}

const ProjectCard: React.FC<ProjectCardProps> = ({ project, onEdit, onArchive, onDelete, onUpdate }) => {
  const getDiffDays = (deadline: string) => {
    if (!deadline) return 999;
    const diff = new Date(deadline).getTime() - new Date().getTime();
    return Math.ceil(diff / (1000 * 60 * 60 * 24));
  };

  const getStatus = (stages: Stage[]) => {
    if (!stages.length) return { text: '未規劃', color: 'bg-gray-100 text-gray-600' };
    const allCompleted = stages.every(s => s.completed);
    if (allCompleted) return { text: '已完成', color: 'bg-emerald-100 text-emerald-700' };
    const anyStarted = stages.some(s => s.completed);
    return { text: '進行中', color: 'bg-blue-100 text-blue-700' };
  };

  const daysLeft = getDiffDays(project.deadline);
  const status = getStatus(project.stages);
  
  let borderColor = 'border-l-brand-500';
  let deadlineBg = 'bg-gray-50 text-gray-700 border-gray-200';
  let deadlineText = '正常';

  if (status.text === '已完成') {
    borderColor = 'border-l-emerald-500';
    deadlineBg = 'bg-emerald-50 text-emerald-800 border-emerald-200';
    deadlineText = '已完成';
  } else if (daysLeft < 0) {
    borderColor = 'border-l-red-500';
    deadlineBg = 'bg-red-50 text-red-800 border-red-200';
    deadlineText = '❌ 已逾期';
  } else if (daysLeft <= 3) {
    borderColor = 'border-l-orange-500';
    deadlineBg = 'bg-orange-50 text-orange-800 border-orange-200';
    deadlineText = `⛔ 急件 (${daysLeft}天)`;
  } else if (daysLeft <= 7) {
    deadlineBg = 'bg-yellow-50 text-yellow-800 border-yellow-200';
    deadlineText = `⚠️ 需留意 (${daysLeft}天)`;
  }

  const toggleStage = (index: number) => {
    const newStages = [...project.stages];
    newStages[index].completed = !newStages[index].completed;
    onUpdate({ ...project, stages: newStages });
  };

  return (
    <div className={`bg-white rounded-xl shadow-sm hover:shadow-md transition-shadow duration-200 border border-gray-100 border-l-4 p-5 flex flex-col h-full ${borderColor}`}>
      <div className="flex justify-between items-start mb-3">
        <h3 className="text-lg font-bold text-gray-800 break-words flex-1 pr-2 leading-snug">
            {project.name}
        </h3>
        <div className="flex gap-1 shrink-0">
          <button onClick={() => onEdit(project)} className="p-1.5 text-gray-400 hover:text-brand-600 hover:bg-brand-50 rounded-md transition-colors">
            <Edit2 size={16} />
          </button>
          <button onClick={() => onArchive(project)} className="p-1.5 text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-md transition-colors">
            <Archive size={16} />
          </button>
          <button onClick={() => onDelete(project.id)} className="p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-md transition-colors">
            <Trash2 size={16} />
          </button>
        </div>
      </div>

      <div className="flex flex-wrap gap-2 mb-4">
        {project.tags.map(tag => {
          const color = getTagColor(tag);
          return (
            <span key={tag} className={`text-xs font-medium px-2.5 py-1 rounded-md border ${color.bg} ${color.text} ${color.border}`}>
              {tag}
            </span>
          );
        })}
      </div>

      <div className={`mb-4 px-3 py-2 rounded-lg border flex items-center justify-between ${deadlineBg}`}>
        <div className="flex items-center text-sm font-semibold">
          <Clock size={16} className="mr-2 opacity-70" />
          {project.deadline}
        </div>
        <span className="text-xs font-bold px-2 py-0.5 bg-white/50 rounded-full">
            {deadlineText}
        </span>
      </div>

      <div className="space-y-2 flex-1 overflow-y-auto max-h-[200px] pr-1 custom-scrollbar">
        {project.stages.map((stage, idx) => (
          <div key={idx} className="group flex items-start justify-between text-sm p-2 rounded-lg hover:bg-gray-50 border border-transparent hover:border-gray-100 transition-colors">
            <div className="flex items-start gap-3 flex-1">
              <button 
                onClick={() => toggleStage(idx)}
                className={`mt-0.5 w-4 h-4 rounded border flex items-center justify-center transition-colors ${
                  stage.completed ? 'bg-brand-600 border-brand-600' : 'bg-white border-gray-300 hover:border-brand-500'
                }`}
              >
                {stage.completed && <CheckCircle2 size={12} className="text-white" />}
              </button>
              <span className={`leading-tight transition-colors ${stage.completed ? 'text-gray-400 line-through' : 'text-gray-700'}`}>
                {stage.name}
              </span>
            </div>
            {stage.deadline && (
               <div className={`text-xs whitespace-nowrap pt-0.5 flex items-center ml-2 ${
                   !stage.completed && getDiffDays(stage.deadline) <= 3 ? 'text-red-600 font-bold' : 'text-gray-400'
               }`}>
                 {!stage.completed && getDiffDays(stage.deadline) <= 3 && <AlertCircle size={12} className="mr-1" />}
                 {stage.deadline.slice(5)} {/* Show MM-DD */}
               </div>
            )}
          </div>
        ))}
      </div>

      <div className="mt-4 pt-3 border-t border-gray-100 flex justify-between items-center">
        <span className={`px-2.5 py-1 rounded-md text-xs font-bold tracking-wide ${status.color}`}>
          {status.text}
        </span>
        {status.text === '已完成' && (
             <button 
                onClick={() => onArchive(project)}
                className="flex items-center text-xs font-bold text-brand-600 hover:text-brand-800 animate-pulse"
             >
                 <Archive size={14} className="mr-1" />
                 點此歸檔
             </button>
        )}
      </div>
    </div>
  );
};

export default ProjectCard;