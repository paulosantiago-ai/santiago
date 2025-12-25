
export type AppView = 'dashboard' | 'focus' | 'narrative' | 'mentor' | 'life' | 'study' | 'design' | 'nexus' | 'legacy' | 'relationships';

export interface MicroTask {
  id: string;
  title: string;
  duration: number; // minutes
  completed: boolean;
  priority: number;
}

export interface Project {
  id: string;
  name: string;
  description: string;
  tasks: MicroTask[];
  status: 'active' | 'backlog' | 'completed';
}

export interface JournalEntry {
  id: string;
  date: string;
  content: string;
  aiReflections?: string;
}

export interface LifeMetrics {
  energy: number; // 1-10
  meaning: number; // 1-10
  healthCheck: boolean;
  familyTime: boolean;
  postOpMeds: boolean;
  lowFatDiet: boolean;
  hydrationLevel: number; // 1-5 units
  sleepQuality: number; // 1-10
  sleepHours: number;
  medsLog: {
    rivotril: boolean;
    donaren: boolean;
    melatonin: boolean;
  };
  digestiveFlow: number; 
  alarmEnabled: boolean;
  bedtimeHour: string; 
  wakeUpAlarmEnabled: boolean;
  wakeUpHour: string; 
  // Parenting specific
  fatherRoleRating: number; // 1-5: 1 (Friend/Permissive) to 5 (Father/Guide)
}

export interface DailyEssentialismSummary {
  day: number;
  title: string;
  chapters: string;
  essence: string;
  actionPoints: string[];
  engineeringInsight: string;
  quote: string;
}
