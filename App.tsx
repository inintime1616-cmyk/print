import React, { useState, useEffect } from 'react';
import { Layout, LayoutDashboard, Calendar, Wrench, Archive, Plus, Printer } from 'lucide-react';
import { Project, ViewType } from './types';
import Dashboard from './components/Dashboard';
import CalendarView from './components/CalendarView';
import WorkspaceView from './components/WorkspaceView';
import ArchivedView from './components/ArchivedView';
import ProjectModal from './components/ProjectModal';

const STORAGE_KEY = 'printProjectSystem_v2';

// Initial sample data if storage is empty
const SAMPLE_DATA: Project[] = [
  {
    id: Date.now(),
    name: '範例：夏季新品海報',
    deadline: new Date(Date.now() + 86400000 * 5).toISOString().split('T')[0],
    tags: ['數位印刷', '燙金'],
    archived: false,
    createdAt: Date.now(),
    stages: [
      { name: '設計完稿', deadline: new Date().toISOString().split('T')[0], completed: true },
      { name: '打樣確認', deadline: new Date(Date.now() + 86400000 * 2).toISOString().split('T')[0], completed: false }
    ]
  }
];

export default function App() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [currentView, setCurrentView] = useState<ViewType>('dashboard');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProject, setEditingProject] = useState<Project | null>(null);

  // Load data on mount
  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try {
        setProjects(JSON.parse(saved));
      } catch (e) {
        console.error("Failed to parse projects", e);
        setProjects(SAMPLE_DATA);
      }
    } else {
      setProjects(SAMPLE_DATA);
    }
  }, []);

  // Save data on change
  useEffect(() => {
    if (projects.length > 0) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(projects));
    }
  }, [projects]);

  const handleSaveProject = (project: Project) => {
    if (editingProject) {
      setProjects(prev => prev.map(p => p.id === project.id ? project : p));
    } else {
      setProjects(prev => [...prev, project]);
    }
    setIsModalOpen(false);
    setEditingProject(null);
  };

  const handleDeleteProject = (id: number) => {
    if (window.confirm('確定要刪除此專案嗎？')) {
      setProjects(prev => prev.filter(p => p.id !== id));
    }
  };

  const handleToggleArchive = (project: Project) => {
    const action = project.archived ? '還原' : '結案歸檔';
    if (project.archived || window.confirm(`確定要將此專案「${action}」嗎？`)) {
      setProjects(prev => prev.map(p => 
        p.id === project.id ? { ...p, archived: !p.archived } : p
      ));
    }
  };

  const handleEditClick = (project: Project) => {
    setEditingProject(project);
    setIsModalOpen(true);
  };

  const handleCreateClick = () => {
    setEditingProject(null);
    setIsModalOpen(true);
  };

  const handleClearArchives = () => {
    if (window.confirm('⚠️ 警告：這將會「永久刪除」所有已歸檔的專案，無法復原！\n\n確定要清空嗎？')) {
      setProjects(prev => prev.filter(p => !p.archived));
    }
  };

  const navItems = [
    { id: 'dashboard', label: '進行中', icon: LayoutDashboard },
    { id: 'calendar', label: '行事曆', icon: Calendar },
    { id: 'workspace', label: '工藝工作區', icon: Wrench },
    { id: 'archived', label: '已歸檔', icon: Archive },
  ];

  return (
    <div className="min-h-screen pb-10">
      {/* Header */}
      <header className="sticky top-0 z-30 bg-white/80 backdrop-blur-md border-b border-gray-200 px-6 py-4 mb-8">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-4">
          <div className="flex items-center gap-3">
            <div className="bg-brand-600 p-2 rounded-lg shadow-lg shadow-brand-200">
              <Printer className="text-white w-6 h-6" />
            </div>
            <h1 className="text-xl md:text-2xl font-bold text-gray-800 tracking-tight">
              PrintMaster <span className="text-brand-600">Pro</span>
            </h1>
          </div>

          <nav className="flex items-center gap-2 overflow-x-auto w-full md:w-auto pb-2 md:pb-0 no-scrollbar">
            {navItems.map(item => (
              <button
                key={item.id}
                onClick={() => setCurrentView(item.id as ViewType)}
                className={`flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium transition-all duration-200 whitespace-nowrap ${
                  currentView === item.id
                    ? 'bg-brand-600 text-white shadow-md shadow-brand-200'
                    : 'text-gray-600 hover:bg-gray-100'
                }`}
              >
                <item.icon size={16} />
                {item.label}
              </button>
            ))}
            <div className="w-px h-6 bg-gray-300 mx-2 hidden md:block"></div>
            <button
              onClick={handleCreateClick}
              className="flex items-center gap-2 px-4 py-2 bg-emerald-600 text-white rounded-full text-sm font-medium hover:bg-emerald-700 shadow-lg shadow-emerald-200 transition-all duration-200 whitespace-nowrap"
            >
              <Plus size={16} />
              新增專案
            </button>
          </nav>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-6">
        {currentView === 'dashboard' && (
          <Dashboard 
            projects={projects.filter(p => !p.archived)} 
            onEdit={handleEditClick}
            onArchive={handleToggleArchive}
            onDelete={handleDeleteProject}
            onUpdate={(updated) => setProjects(prev => prev.map(p => p.id === updated.id ? updated : p))}
          />
        )}
        {currentView === 'calendar' && (
          <CalendarView 
            projects={projects.filter(p => !p.archived)} 
            onEdit={handleEditClick}
          />
        )}
        {currentView === 'workspace' && (
          <WorkspaceView 
            projects={projects.filter(p => !p.archived)} 
            onEdit={handleEditClick}
          />
        )}
        {currentView === 'archived' && (
          <ArchivedView 
            projects={projects.filter(p => p.archived)} 
            onRestore={handleToggleArchive}
            onDelete={handleDeleteProject}
            onClearAll={handleClearArchives}
          />
        )}
      </main>

      {/* Modal */}
      {isModalOpen && (
        <ProjectModal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          onSave={handleSaveProject}
          initialData={editingProject}
        />
      )}
    </div>
  );
}