import React, { useState, useEffect } from 'react';
import { Project, Stage } from '../types';
import { X, Plus, Trash2, Tag } from 'lucide-react';
import { getTagColor } from '../utils';

interface ProjectModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (project: Project) => void;
  initialData: Project | null;
}

const DEFAULT_TAGS = ['數位印刷', '燙金', '凸版', 'UV 浮雕', '斬型', '後加工', '網版'];

const ProjectModal: React.FC<ProjectModalProps> = ({ isOpen, onClose, onSave, initialData }) => {
  const [name, setName] = useState('');
  const [deadline, setDeadline] = useState('');
  const [tags, setTags] = useState<string[]>([]);
  const [stages, setStages] = useState<Stage[]>([]);
  
  // Tag input state
  const [tagInput, setTagInput] = useState('');
  const [availableTags, setAvailableTags] = useState<string[]>(DEFAULT_TAGS);

  useEffect(() => {
    // Load persisted custom tags
    const savedTags = localStorage.getItem('printProjectSystem_tags');
    if (savedTags) {
      setAvailableTags(JSON.parse(savedTags));
    }

    if (initialData) {
      setName(initialData.name);
      setDeadline(initialData.deadline);
      setTags([...initialData.tags]);
      setStages(JSON.parse(JSON.stringify(initialData.stages)));
    } else {
      // Defaults for new project
      setName('');
      setDeadline('');
      setTags([]);
      setStages([{ name: '階段 1', deadline: '', completed: false }]);
    }
  }, [initialData, isOpen]);

  const handleSubmit = () => {
    if (!name.trim() || !deadline) {
      alert('請填寫專案名稱與截止日期');
      return;
    }

    const project: Project = {
      id: initialData ? initialData.id : Date.now(),
      name,
      deadline,
      tags,
      stages,
      archived: initialData ? initialData.archived : false,
      createdAt: initialData ? initialData.createdAt : Date.now(),
    };

    onSave(project);
  };

  const addTag = (tag: string) => {
    if (!tags.includes(tag)) setTags([...tags, tag]);
  };

  const removeTag = (tag: string) => {
    setTags(tags.filter(t => t !== tag));
  };

  const handleCustomTagAdd = () => {
    const val = tagInput.trim();
    if (val) {
      if (!tags.includes(val)) setTags([...tags, val]);
      if (!availableTags.includes(val)) {
        const newAvailable = [...availableTags, val];
        setAvailableTags(newAvailable);
        localStorage.setItem('printProjectSystem_tags', JSON.stringify(newAvailable));
      }
      setTagInput('');
    }
  };

  const deleteSavedTag = (e: React.MouseEvent, tag: string) => {
    e.stopPropagation();
    if (window.confirm(`從常用標籤中移除「${tag}」?`)) {
      const newAvailable = availableTags.filter(t => t !== tag);
      setAvailableTags(newAvailable);
      localStorage.setItem('printProjectSystem_tags', JSON.stringify(newAvailable));
    }
  };

  const handleStageChange = (index: number, field: keyof Stage, value: any) => {
    const newStages = [...stages];
    newStages[index] = { ...newStages[index], [field]: value };
    setStages(newStages);
  };

  const addStage = () => {
    setStages([...stages, { name: '', deadline: '', completed: false }]);
  };

  const removeStage = (index: number) => {
    setStages(stages.filter((_, i) => i !== index));
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-hidden flex flex-col shadow-2xl">
        <div className="flex justify-between items-center p-6 border-b border-gray-100">
          <h2 className="text-2xl font-bold text-gray-800">
            {initialData ? '編輯專案' : '新增印刷專案'}
          </h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 transition p-1 hover:bg-gray-100 rounded-full">
            <X size={24} />
          </button>
        </div>
        
        <div className="p-6 overflow-y-auto custom-scrollbar space-y-8 flex-1">
          {/* Basic Info */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-1.5">專案名稱</label>
              <input 
                value={name}
                onChange={e => setName(e.target.value)}
                type="text" 
                placeholder="例如：2023 秋季型錄"
                className="w-full rounded-lg border-gray-300 bg-gray-50 focus:bg-white focus:ring-2 focus:ring-brand-500 focus:border-brand-500 transition-all p-2.5"
              />
            </div>
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-1.5">總截止日期</label>
              <input 
                value={deadline}
                onChange={e => setDeadline(e.target.value)}
                onClick={(e) => {
                  try {
                    // Force show picker on click for better UX
                    if (typeof (e.currentTarget as any).showPicker === 'function') {
                      (e.currentTarget as any).showPicker();
                    }
                  } catch (err) {
                    // Ignore errors if showPicker is not supported or restricted
                  }
                }}
                type="date" 
                className="w-full rounded-lg border-gray-300 bg-gray-50 focus:bg-white focus:ring-2 focus:ring-brand-500 focus:border-brand-500 transition-all p-2.5 cursor-pointer"
              />
            </div>
          </div>

          {/* Tags */}
          <div>
            <label className="block text-sm font-bold text-gray-700 mb-2 flex items-center">
                <Tag size={16} className="mr-2 text-brand-500"/> 印刷工藝標籤
            </label>
            <div className="min-h-[48px] p-3 bg-gray-50 rounded-xl border border-gray-200 mb-4 flex flex-wrap gap-2 items-center">
              {tags.length === 0 && <span className="text-gray-400 text-sm">請選擇下方標籤或自行輸入...</span>}
              {tags.map(tag => {
                const color = getTagColor(tag);
                return (
                  <span key={tag} className={`border ${color.bg} ${color.text} ${color.border} px-3 py-1 rounded-full text-sm font-medium flex items-center shadow-sm`}>
                    {tag} 
                    <button onClick={() => removeTag(tag)} className={`ml-2 hover:text-red-500 transition opacity-60 hover:opacity-100`}>
                        <X size={14} />
                    </button>
                  </span>
                );
              })}
            </div>

            <div className="flex gap-2 mb-3">
               <input 
                 value={tagInput}
                 onChange={e => setTagInput(e.target.value)}
                 onKeyDown={e => e.key === 'Enter' && handleCustomTagAdd()}
                 type="text" 
                 placeholder="輸入新標籤..." 
                 className="flex-1 rounded-lg border-gray-300 p-2 text-sm focus:ring-2 focus:ring-brand-500 focus:border-brand-500"
               />
               <button onClick={handleCustomTagAdd} className="bg-gray-800 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-gray-900 transition">
                   新增
               </button>
            </div>

            <div className="bg-white border border-gray-100 rounded-lg p-3">
                <p className="text-xs text-gray-500 mb-2 font-semibold uppercase tracking-wider">常用標籤</p>
                <div className="flex flex-wrap gap-2">
                    {availableTags.map(tag => {
                        const color = getTagColor(tag);
                        return (
                          <div key={tag} className={`group inline-flex items-center text-xs border rounded-full overflow-hidden transition-colors ${color.border} ${color.hover}`}>
                              <button 
                                  onClick={() => addTag(tag)}
                                  className={`px-3 py-1.5 ${color.bg} ${color.text} transition-colors`}
                              >
                                  {tag}
                              </button>
                              <button 
                                  onClick={(e) => deleteSavedTag(e, tag)}
                                  className={`px-1.5 py-1.5 ${color.bg} hover:bg-red-50 text-gray-400 hover:text-red-500 border-l ${color.border} transition-colors`}
                                  title="從清單移除"
                              >
                                  <X size={12} />
                              </button>
                          </div>
                        );
                    })}
                </div>
            </div>
          </div>

          {/* Stages */}
          <div>
            <div className="flex justify-between items-center mb-3">
              <label className="block text-sm font-bold text-gray-700">階段時程</label>
              <button onClick={addStage} className="text-brand-600 text-sm font-bold flex items-center hover:bg-brand-50 px-2 py-1 rounded transition">
                  <Plus size={16} className="mr-1"/> 新增階段
              </button>
            </div>
            <div className="space-y-3">
              {stages.map((stage, idx) => (
                <div key={idx} className="flex items-center gap-3 animate-in fade-in slide-in-from-left-4 duration-300">
                  <span className="text-xs font-bold text-gray-400 w-6">{idx + 1}.</span>
                  <input 
                    type="text" 
                    value={stage.name}
                    onChange={(e) => handleStageChange(idx, 'name', e.target.value)}
                    placeholder="階段名稱"
                    className="flex-1 rounded-md border-gray-300 p-2 text-sm focus:ring-brand-500 focus:border-brand-500"
                  />
                  <input 
                    type="date" 
                    value={stage.deadline}
                    onChange={(e) => handleStageChange(idx, 'deadline', e.target.value)}
                    className="w-36 rounded-md border-gray-300 p-2 text-sm focus:ring-brand-500 focus:border-brand-500"
                  />
                  <button onClick={() => removeStage(idx)} className="text-gray-300 hover:text-red-500 hover:bg-red-50 p-2 rounded transition">
                      <Trash2 size={18} />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="p-6 border-t border-gray-100 flex justify-end space-x-3 bg-gray-50">
          <button onClick={onClose} className="px-6 py-2.5 text-gray-600 hover:bg-gray-200 rounded-xl font-medium transition">
              取消
          </button>
          <button onClick={handleSubmit} className="px-6 py-2.5 bg-brand-600 text-white rounded-xl hover:bg-brand-700 font-bold shadow-lg shadow-brand-200 transition transform hover:-translate-y-0.5">
            {initialData ? '儲存變更' : '建立專案'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ProjectModal;