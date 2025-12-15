export interface Stage {
  name: string;
  deadline: string;
  completed: boolean;
}

export interface Project {
  id: number;
  name: string;
  deadline: string;
  tags: string[];
  stages: Stage[];
  archived: boolean;
  createdAt: number;
}

export type ViewType = 'dashboard' | 'calendar' | 'workspace' | 'archived';

export interface ProjectFormData {
  name: string;
  deadline: string;
  tags: string[];
  stages: Stage[];
}
