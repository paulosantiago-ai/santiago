
import React, { useState } from 'react';
import { Project, MicroTask } from '../types';
import { generateMicroTasks } from '../services/geminiService';

interface FocusManagerProps {
  projects: Project[];
  setProjects: React.Dispatch<React.SetStateAction<Project[]>>;
}

const FocusManager: React.FC<FocusManagerProps> = ({ projects, setProjects }) => {
  const [newProjectName, setNewProjectName] = useState('');
  const [loadingTasks, setLoadingTasks] = useState(false);

  const addProject = async () => {
    if (!newProjectName.trim()) return;
    if (projects.filter(p => p.status === 'active').length >= 3) {
      alert("Para um INTJ focado, recomendamos manter apenas 3 frentes ativas. Conclua uma para abrir espaço.");
      return;
    }

    setLoadingTasks(true);
    try {
      const generated = await generateMicroTasks(newProjectName);
      const newProj: Project = {
        id: Date.now().toString(),
        name: newProjectName,
        description: "Projeto estruturado por IA para foco máximo.",
        status: 'active',
        tasks: generated.map((t: any, idx: number) => ({
          id: `task-${Date.now()}-${idx}`,
          title: t.title,
          duration: t.duration,
          priority: t.priority,
          completed: false
        }))
      };
      setProjects([...projects, newProj]);
      setNewProjectName('');
    } catch (e) {
      console.error(e);
    } finally {
      setLoadingTasks(false);
    }
  };

  const toggleTask = (projId: string, taskId: string) => {
    setProjects(prev => prev.map(p => {
      if (p.id !== projId) return p;
      return {
        ...p,
        tasks: p.tasks.map(t => t.id === taskId ? { ...t, completed: !t.completed } : t)
      };
    }));
  };

  const deleteProject = (id: string) => {
    setProjects(prev => prev.filter(p => p.id !== id));
  };

  return (
    <div className="space-y-8 animate-fadeIn">
      <div className="bg-slate-800 p-6 rounded-2xl border border-slate-700 shadow-xl">
        <h3 className="text-lg font-medium mb-4">Nova Iniciativa Estratégica</h3>
        <div className="flex gap-4">
          <input
            type="text"
            value={newProjectName}
            onChange={(e) => setNewProjectName(e.target.value)}
            placeholder="Ex: Sistema de Automação de Fiscalização com IA"
            className="flex-1 bg-slate-900 border border-slate-700 rounded-xl px-4 py-3 text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <button
            onClick={addProject}
            disabled={loadingTasks}
            className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-xl transition-all disabled:opacity-50 flex items-center gap-2"
          >
            {loadingTasks ? <i className="fas fa-circle-notch fa-spin"></i> : <i className="fas fa-plus"></i>}
            <span>Sequenciar</span>
          </button>
        </div>
        <p className="text-[10px] text-slate-500 mt-2 italic">Dica: A IA irá decompor seu objetivo em microvitórias de 20 a 40 minutos.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {projects.filter(p => p.status === 'active').map(p => (
          <div key={p.id} className="bg-slate-800/50 border border-slate-700 rounded-2xl p-6 flex flex-col h-full">
            <div className="flex justify-between items-start mb-4">
               <h4 className="text-xl font-bold text-slate-200">{p.name}</h4>
               <button onClick={() => deleteProject(p.id)} className="text-slate-600 hover:text-red-400">
                 <i className="fas fa-times"></i>
               </button>
            </div>
            
            <div className="flex-1 space-y-3">
              {p.tasks.map(t => (
                <div 
                  key={t.id} 
                  onClick={() => toggleTask(p.id, t.id)}
                  className={`p-3 rounded-lg border cursor-pointer transition-all flex items-center gap-3 ${
                    t.completed ? 'bg-slate-900/50 border-slate-800 opacity-50' : 'bg-slate-900 border-slate-700 hover:border-blue-500'
                  }`}
                >
                  <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${t.completed ? 'bg-blue-600 border-blue-600' : 'border-slate-600'}`}>
                    {t.completed && <i className="fas fa-check text-[10px] text-white"></i>}
                  </div>
                  <div className="flex-1">
                    <p className={`text-sm ${t.completed ? 'line-through text-slate-600' : 'text-slate-300'}`}>{t.title}</p>
                    <span className="text-[10px] font-mono text-slate-500 uppercase">{t.duration} min</span>
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-6 pt-4 border-t border-slate-700">
              <div className="flex justify-between items-center text-xs text-slate-500 mb-2">
                <span>PROGRESSO</span>
                <span>{Math.round((p.tasks.filter(t => t.completed).length / p.tasks.length) * 100)}%</span>
              </div>
              <div className="h-1.5 bg-slate-900 rounded-full overflow-hidden">
                <div 
                  className="h-full bg-blue-500" 
                  style={{ width: `${(p.tasks.filter(t => t.completed).length / p.tasks.length) * 100}%` }}
                ></div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default FocusManager;
