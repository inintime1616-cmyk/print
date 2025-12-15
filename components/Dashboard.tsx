import React from 'react';
import { Project } from '../types';
import ProjectCard from './ProjectCard';
import { FolderOpen } from 'lucide-react';

interface DashboardProps {
  projects: Project[];
  onEdit: (project: Project) => void;
  onArchive: (project: Project) => void;
  onDelete: (id: number) => void;
  onUpdate: (project: Project) => void;
}

const Dashboard: React.FC<DashboardProps> = ({ projects, onEdit, onArchive, onDelete, onUpdate }) => {
  const sortedProjects = [...projects].sort((a, b) => {
    if (!a.deadline) return 1;
    if (!b.deadline) return -1;
    return new Date(a.deadline).getTime() - new Date(b.deadline).getTime();
  });

  if (projects.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-24 text-gray-400">
        <div className="bg-gray-100 p-6 rounded-full mb-4">
            <FolderOpen size={48} />
        </div>
        <p className="text-lg font-medium">目前沒有進行中的專案</p>
        <p className="text-sm">點擊右上角的「新增」按鈕來開始吧！</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {sortedProjects.map(project => (
        <ProjectCard
          key={project.id}
          project={project}
          onEdit={onEdit}
          onArchive={onArchive}
          onDelete={onDelete}
          onUpdate={onUpdate}
        />
      ))}
    </div>
  );
};

export default Dashboard;