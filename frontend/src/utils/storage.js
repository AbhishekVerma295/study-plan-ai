// localStorage utilities for StudyMate AI

// Checklist data structure:
// {
//   [subjectId]: {
//     items: [{ id, text, completed, createdAt }],
//     lastUpdated: timestamp
//   }
// }

export const storage = {
  // Checklist operations
  getChecklists: () => {
    try {
      const data = localStorage.getItem('studymate-checklists');
      return data ? JSON.parse(data) : {};
    } catch (error) {
      console.error('Error reading checklists from localStorage:', error);
      return {};
    }
  },

  saveChecklists: (checklists) => {
    try {
      localStorage.setItem('studymate-checklists', JSON.stringify(checklists));
    } catch (error) {
      console.error('Error saving checklists to localStorage:', error);
    }
  },

  getSubjectChecklist: (subjectId) => {
    const checklists = storage.getChecklists();
    return checklists[subjectId] || { items: [], lastUpdated: Date.now() };
  },

  saveSubjectChecklist: (subjectId, checklist) => {
    const checklists = storage.getChecklists();
    checklists[subjectId] = {
      ...checklist,
      lastUpdated: Date.now()
    };
    storage.saveChecklists(checklists);
  },

  addChecklistItem: (subjectId, text) => {
    const checklist = storage.getSubjectChecklist(subjectId);
    const newItem = {
      id: Date.now().toString(),
      text: text.trim(),
      completed: false,
      createdAt: Date.now()
    };
    checklist.items.push(newItem);
    storage.saveSubjectChecklist(subjectId, checklist);
    return newItem;
  },

  updateChecklistItem: (subjectId, itemId, updates) => {
    const checklist = storage.getSubjectChecklist(subjectId);
    const itemIndex = checklist.items.findIndex(item => item.id === itemId);
    if (itemIndex !== -1) {
      checklist.items[itemIndex] = { ...checklist.items[itemIndex], ...updates };
      storage.saveSubjectChecklist(subjectId, checklist);
      return checklist.items[itemIndex];
    }
    return null;
  },

  deleteChecklistItem: (subjectId, itemId) => {
    const checklist = storage.getSubjectChecklist(subjectId);
    checklist.items = checklist.items.filter(item => item.id !== itemId);
    storage.saveSubjectChecklist(subjectId, checklist);
  },

  getCompletionPercentage: (subjectId) => {
    const checklist = storage.getSubjectChecklist(subjectId);
    if (checklist.items.length === 0) return 0;
    const completed = checklist.items.filter(item => item.completed).length;
    return Math.round((completed / checklist.items.length) * 100);
  },

  // User preferences
  getUserPreferences: () => {
    try {
      const data = localStorage.getItem('studymate-preferences');
      return data ? JSON.parse(data) : {
        theme: 'dark',
        defaultStudyTime: 25, // Pomodoro timer default
        notifications: true,
        autoSave: true
      };
    } catch (error) {
      console.error('Error reading preferences from localStorage:', error);
      return { theme: 'dark', defaultStudyTime: 25, notifications: true, autoSave: true };
    }
  },

  saveUserPreferences: (preferences) => {
    try {
      localStorage.setItem('studymate-preferences', JSON.stringify(preferences));
    } catch (error) {
      console.error('Error saving preferences to localStorage:', error);
    }
  },

  // Study timer sessions
  getStudySessions: () => {
    try {
      const data = localStorage.getItem('studymate-sessions');
      return data ? JSON.parse(data) : {};
    } catch (error) {
      console.error('Error reading study sessions from localStorage:', error);
      return {};
    }
  },

  addStudySession: (subjectId, duration, type = 'study') => {
    const sessions = storage.getStudySessions();
    if (!sessions[subjectId]) sessions[subjectId] = [];
    
    sessions[subjectId].push({
      id: Date.now().toString(),
      duration,
      type, // 'study', 'break', 'review'
      timestamp: Date.now(),
      date: new Date().toISOString().split('T')[0]
    });

    try {
      localStorage.setItem('studymate-sessions', JSON.stringify(sessions));
    } catch (error) {
      console.error('Error saving study session:', error);
    }
  },

  getTotalStudyTime: (subjectId, days = 7) => {
    const sessions = storage.getStudySessions();
    const subjectSessions = sessions[subjectId] || [];
    const cutoffDate = Date.now() - (days * 24 * 60 * 60 * 1000);
    
    return subjectSessions
      .filter(session => session.timestamp > cutoffDate && session.type === 'study')
      .reduce((total, session) => total + session.duration, 0);
  }
};

// Export individual functions for convenience
export const {
  getChecklists,
  saveChecklists,
  getSubjectChecklist,
  saveSubjectChecklist,
  addChecklistItem,
  updateChecklistItem,
  deleteChecklistItem,
  getCompletionPercentage,
  getUserPreferences,
  saveUserPreferences,
  getStudySessions,
  addStudySession,
  getTotalStudyTime
} = storage;
