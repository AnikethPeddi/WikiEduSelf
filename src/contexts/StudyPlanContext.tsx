import React, { createContext, useContext, useState, ReactNode } from 'react';

export interface StudyPlanItem {
  id: string;
  title: string;
  description: string;
  type: 'reading' | 'practice' | 'quiz' | 'research';
  completed: boolean;
  estimatedTime: number;
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  resources: string[];
  notes?: string;
}

export interface StudyPlan {
  id: string;
  title: string;
  subject: string;
  description: string;
  items: StudyPlanItem[];
  createdAt: Date;
  targetDate?: Date;
  progress: number;
}

interface StudyPlanContextType {
  studyPlans: StudyPlan[];
  currentPlan: StudyPlan | null;
  createStudyPlan: (plan: Omit<StudyPlan, 'id' | 'createdAt' | 'progress'>) => void;
  updateStudyPlan: (id: string, plan: Partial<StudyPlan>) => void;
  setCurrentPlan: (plan: StudyPlan | null) => void;
  toggleItemCompletion: (planId: string, itemId: string) => void;
  addNoteToItem: (planId: string, itemId: string, note: string) => void;
}

const StudyPlanContext = createContext<StudyPlanContextType | undefined>(undefined);

export const useStudyPlan = () => {
  const context = useContext(StudyPlanContext);
  if (!context) {
    throw new Error('useStudyPlan must be used within a StudyPlanProvider');
  }
  return context;
};

export const StudyPlanProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [studyPlans, setStudyPlans] = useState<StudyPlan[]>([]);
  const [currentPlan, setCurrentPlan] = useState<StudyPlan | null>(null);

  const createStudyPlan = (planData: Omit<StudyPlan, 'id' | 'createdAt' | 'progress'>) => {
    const newPlan: StudyPlan = {
      ...planData,
      id: Date.now().toString(),
      createdAt: new Date(),
      progress: 0,
    };
    setStudyPlans(prev => [...prev, newPlan]);
  };

  const updateStudyPlan = (id: string, planData: Partial<StudyPlan>) => {
    setStudyPlans(prev =>
      prev.map(plan =>
        plan.id === id ? { ...plan, ...planData } : plan
      )
    );
    if (currentPlan?.id === id) {
      setCurrentPlan(prev => prev ? { ...prev, ...planData } : null);
    }
  };

  const toggleItemCompletion = (planId: string, itemId: string) => {
    setStudyPlans(prev =>
      prev.map(plan => {
        if (plan.id === planId) {
          const updatedItems = plan.items.map(item =>
            item.id === itemId ? { ...item, completed: !item.completed } : item
          );
          const completedCount = updatedItems.filter(item => item.completed).length;
          const progress = (completedCount / updatedItems.length) * 100;
          
          return { ...plan, items: updatedItems, progress };
        }
        return plan;
      })
    );
  };

  const addNoteToItem = (planId: string, itemId: string, note: string) => {
    setStudyPlans(prev =>
      prev.map(plan => {
        if (plan.id === planId) {
          const updatedItems = plan.items.map(item =>
            item.id === itemId ? { ...item, notes: note } : item
          );
          return { ...plan, items: updatedItems };
        }
        return plan;
      })
    );
  };

  return (
    <StudyPlanContext.Provider
      value={{
        studyPlans,
        currentPlan,
        createStudyPlan,
        updateStudyPlan,
        setCurrentPlan,
        toggleItemCompletion,
        addNoteToItem,
      }}
    >
      {children}
    </StudyPlanContext.Provider>
  );
};