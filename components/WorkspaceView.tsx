import React from 'react';
import { Project } from '../types';
import { Tag, AlertCircle, CheckCircle2 } from 'lucide-react';
import { getTagColor } from '../utils';

interface WorkspaceViewProps {
  projects: Project[];
  onEdit: (project: Project) => void;
}

const WorkspaceView: React.FC<WorkspaceViewProps> = ({ projects, onEdit }) => {
  const getAllTags = () => {
    const tags = new Set<string>();
    projects.forEach(p => p.tags.forEach(t => tags.add(t)));
    return Array.from(tags).sort();
  };

  const getProjectsByTag = (tag: string) => {
    return projects.filter(p => p.tags.includes(tag));
  };

  const getCurrentStage = (project: Project) => {
    const allCompleted = project.stages.length > 0 && project.stages.every(s => s.completed);
    if (allCompleted) return { name: '已完成', icon: <CheckCircle2 size={14} className="text-emerald-500" /> };
    
    const stage = project.stages.find(s => !s.completed);
    return stage 
        ? { name: stage.name, icon: <AlertCircle size={14} className="text-brand-500 animate-pulse" /> } 
        : { name: '未規劃', icon: null };
  };

  const tags = getAllTags();

  return (
    <div className="space-y-8 pb-12">
      {tags.length === 0 && (
          <div className="text-center text-gray-400 py-12">
              <p>目前沒有任何標籤分類。</p>
          </div>
      )}
      
      {tags.map(tag => {
        const color = getTagColor(tag);
        return (
          <div key={tag} className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
            <div className="bg-gray-50 px-6 py-4 border-b border-gray-200 flex items-center">
              <span className={`w-8 h-8 rounded-lg flex items-center justify-center mr-3 shadow-sm ${color.bg} ${color.text}`}>
                <Tag size={16} />
              </span>
              <h2 className="text-lg font-bold text-gray-800">{tag} 工作區</h2>
              <span className="ml-auto bg-white border px-2 py-0.5 rounded text-xs text-gray-500 font-mono">
                  {getProjectsByTag(tag).length} 案
              </span>
            </div>
            
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm whitespace-nowrap">
                <thead className="bg-gray-50/50 text-gray-500 font-medium border-b border-gray-100">
                  <tr>
                    <th className="px-6 py-3">專案名稱</th>
                    <th className="px-6 py-3">目前卡點 / 進度</th>
                    <th className="px-6 py-3">總截止日</th>
                    <th className="px-6 py-3">狀態</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {getProjectsByTag(tag).map(project => {
                      const stage = getCurrentStage(project);
                      return (
                          <tr 
                              key={project.id} 
                              onClick={() => onEdit(project)}
                              className="hover:bg-brand-50/30 cursor-pointer transition-colors"
                          >
                          <td className="px-6 py-4 font-bold text-gray-800">{project.name}</td>
                          <td className="px-6 py-4">
                              <div className="flex items-center gap-2 text-gray-700 font-medium">
                                  {stage.icon}
                                  {stage.name}
                              </div>
                          </td>
                          <td className="px-6 py-4 font-mono text-gray-600">{project.deadline}</td>
                          <td className="px-6 py-4">
                              <span className={`px-2 py-1 rounded-md text-xs font-bold ${
                                  project.stages.every(s => s.completed) 
                                  ? 'bg-emerald-100 text-emerald-700' 
                                  : 'bg-blue-100 text-blue-700'
                              }`}>
                                  {project.stages.every(s => s.completed) ? '已完成' : '進行中'}
                              </span>
                          </td>
                          </tr>
                      );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default WorkspaceView;