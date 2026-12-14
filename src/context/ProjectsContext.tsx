import React, { createContext, useContext, useEffect, useState } from 'react';
import { INITIAL_PROJECTS } from '../data/projects';
import { Project, Status } from '../types/bh';

const PROJECTS_STORAGE_KEY = 'bh_properties_projects_v2';

interface ProjectsContextValue {
  projects: Project[];
  updateUnit: (projectSlug: string, unitId: string, patch: { status?: Status; price?: number }) => void;
  replaceAllProjects: (next: Project[]) => void;
  resetProjectsToDefault: () => void;
}

const ProjectsContext = createContext<ProjectsContextValue | null>(null);

function loadStoredProjects(): Project[] {
  try {
    const raw = localStorage.getItem(PROJECTS_STORAGE_KEY);
    if (!raw) return INITIAL_PROJECTS;
    const parsed = JSON.parse(raw) as Project[];
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : INITIAL_PROJECTS;
  } catch {
    return INITIAL_PROJECTS;
  }
}

export const ProjectsProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [projects, setProjects] = useState<Project[]>(loadStoredProjects);

  useEffect(() => {
    try {
      localStorage.setItem(PROJECTS_STORAGE_KEY, JSON.stringify(projects));
    } catch {
      // Ignore storage quota errors
    }
  }, [projects]);

  const updateUnit = (
    projectSlug: string,
    unitId: string,
    patch: { status?: Status; price?: number }
  ) => {
    setProjects((prev) =>
      prev.map((p) => {
        if (p.slug !== projectSlug) return p;
        return {
          ...p,
          units: p.units.map((u) => (u.id === unitId ? { ...u, ...patch } : u)),
        };
      })
    );
  };

  const replaceAllProjects = (next: Project[]) => {
    setProjects(next);
  };

  const resetProjectsToDefault = () => {
    setProjects(INITIAL_PROJECTS);
    try {
      localStorage.removeItem(PROJECTS_STORAGE_KEY);
    } catch {
      // Ignore
    }
  };

  return (
    <ProjectsContext.Provider
      value={{ projects, updateUnit, replaceAllProjects, resetProjectsToDefault }}
    >
      {children}
    </ProjectsContext.Provider>
  );
};

export function useProjects(): ProjectsContextValue {
  const ctx = useContext(ProjectsContext);
  if (!ctx) throw new Error('useProjects must be used inside ProjectsProvider');
  return ctx;
}
