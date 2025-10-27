import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Plus, Trash2, Edit3, Check, Clock, Target } from 'lucide-react';
import { storage } from '../utils/storage';
import ProgressBar from './ProgressBar';
import toast from 'react-hot-toast';

const ChecklistModal = ({ isOpen, onClose, subject }) => {
  const [checklist, setChecklist] = useState({ items: [], lastUpdated: Date.now() });
  const [newItemText, setNewItemText] = useState('');
  const [editingItem, setEditingItem] = useState(null);
  const [editText, setEditText] = useState('');

  useEffect(() => {
    if (isOpen && subject) {
      const subjectChecklist = storage.getSubjectChecklist(subject.id);
      setChecklist(subjectChecklist);
    }
  }, [isOpen, subject]);

  const handleAddItem = () => {
    if (!newItemText.trim()) return;
    
    try {
      const newItem = storage.addChecklistItem(subject.id, newItemText);
      setChecklist(prev => ({
        ...prev,
        items: [...prev.items, newItem]
      }));
      setNewItemText('');
      toast.success('Task added successfully!');
    } catch (error) {
      toast.error('Failed to add task');
    }
  };

  const handleToggleItem = (itemId) => {
    try {
      const item = checklist.items.find(item => item.id === itemId);
      const updatedItem = storage.updateChecklistItem(subject.id, itemId, {
        completed: !item.completed
      });
      
      if (updatedItem) {
        setChecklist(prev => ({
          ...prev,
          items: prev.items.map(item => 
            item.id === itemId ? updatedItem : item
          )
        }));
        
        toast.success(updatedItem.completed ? 'Task completed! 🎉' : 'Task marked as pending');
      }
    } catch (error) {
      toast.error('Failed to update task');
    }
  };

  const handleDeleteItem = (itemId) => {
    try {
      storage.deleteChecklistItem(subject.id, itemId);
      setChecklist(prev => ({
        ...prev,
        items: prev.items.filter(item => item.id !== itemId)
      }));
      toast.success('Task deleted');
    } catch (error) {
      toast.error('Failed to delete task');
    }
  };

  const handleEditItem = (item) => {
    setEditingItem(item.id);
    setEditText(item.text);
  };

  const handleSaveEdit = () => {
    if (!editText.trim()) return;
    
    try {
      const updatedItem = storage.updateChecklistItem(subject.id, editingItem, {
        text: editText.trim()
      });
      
      if (updatedItem) {
        setChecklist(prev => ({
          ...prev,
          items: prev.items.map(item => 
            item.id === editingItem ? updatedItem : item
          )
        }));
        setEditingItem(null);
        setEditText('');
        toast.success('Task updated');
      }
    } catch (error) {
      toast.error('Failed to update task');
    }
  };

  const handleCancelEdit = () => {
    setEditingItem(null);
    setEditText('');
  };

  const completionPercentage = storage.getCompletionPercentage(subject?.id);
  const completedCount = checklist.items.filter(item => item.completed).length;
  const totalCount = checklist.items.length;

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <motion.div
        className="modal-overlay"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
      >
        <motion.div
          className="modal-content"
          initial={{ opacity: 0, scale: 0.9, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.9, y: 20 }}
          transition={{ type: "spring", duration: 0.5 }}
          onClick={(e) => e.stopPropagation()}
        >
          {/* Header */}
          <div className="flex items-center justify-between p-6 border-b border-slate-600">
            <div className="flex items-center space-x-3">
              <div className="p-2 bg-gradient-to-r from-indigo-500 to-cyan-500 rounded-lg">
                <Target className="w-5 h-5 text-white" />
              </div>
              <div>
                <h2 className="text-xl font-bold text-slate-100">
                  {subject?.name} Checklist
                </h2>
                <p className="text-sm text-slate-400">
                  Track your progress and stay organized
                </p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-2 hover:bg-slate-700 rounded-lg transition-colors"
            >
              <X className="w-5 h-5 text-slate-400" />
            </button>
          </div>

          {/* Progress Section */}
          <div className="p-6 border-b border-slate-600 bg-slate-800/50">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
              <div className="text-center">
                <div className="text-2xl font-bold text-indigo-400">{completedCount}</div>
                <div className="text-sm text-slate-400">Completed</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-slate-300">{totalCount}</div>
                <div className="text-sm text-slate-400">Total Tasks</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-cyan-400">{completionPercentage}%</div>
                <div className="text-sm text-slate-400">Progress</div>
              </div>
            </div>
            <ProgressBar 
              percentage={completionPercentage} 
              animated={true}
              color="primary"
            />
          </div>

          {/* Add New Item */}
          <div className="p-6 border-b border-slate-600">
            <div className="flex space-x-3">
              <input
                type="text"
                value={newItemText}
                onChange={(e) => setNewItemText(e.target.value)}
                placeholder="Add a new task..."
                className="input flex-1"
                onKeyPress={(e) => e.key === 'Enter' && handleAddItem()}
              />
              <button
                onClick={handleAddItem}
                disabled={!newItemText.trim()}
                className="btn-primary disabled:opacity-50 disabled:cursor-not-allowed flex items-center space-x-2"
              >
                <Plus className="w-4 h-4" />
                <span>Add</span>
              </button>
            </div>
          </div>

          {/* Checklist Items */}
          <div className="p-6 max-h-96 overflow-y-auto">
            {checklist.items.length === 0 ? (
              <div className="text-center py-12">
                <div className="w-16 h-16 bg-slate-700 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Target className="w-8 h-8 text-slate-400" />
                </div>
                <h3 className="text-lg font-medium text-slate-300 mb-2">No tasks yet</h3>
                <p className="text-slate-400">Add your first task to get started!</p>
              </div>
            ) : (
              <div className="space-y-3">
                <AnimatePresence>
                  {checklist.items.map((item, index) => (
                    <motion.div
                      key={item.id}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: 20 }}
                      transition={{ delay: index * 0.1 }}
                      className={`flex items-center space-x-3 p-4 rounded-lg border transition-all ${
                        item.completed
                          ? 'bg-green-900/20 border-green-500/30'
                          : 'bg-slate-700/50 border-slate-600 hover:border-slate-500'
                      }`}
                    >
                      <button
                        onClick={() => handleToggleItem(item.id)}
                        className={`flex-shrink-0 w-5 h-5 rounded border-2 flex items-center justify-center transition-all ${
                          item.completed
                            ? 'bg-green-500 border-green-500'
                            : 'border-slate-400 hover:border-indigo-400'
                        }`}
                      >
                        {item.completed && <Check className="w-3 h-3 text-white" />}
                      </button>

                      <div className="flex-1">
                        {editingItem === item.id ? (
                          <div className="flex space-x-2">
                            <input
                              type="text"
                              value={editText}
                              onChange={(e) => setEditText(e.target.value)}
                              className="input flex-1 py-1 px-2 text-sm"
                              onKeyPress={(e) => e.key === 'Enter' && handleSaveEdit()}
                              autoFocus
                            />
                            <button
                              onClick={handleSaveEdit}
                              className="text-green-400 hover:text-green-300"
                            >
                              <Check className="w-4 h-4" />
                            </button>
                            <button
                              onClick={handleCancelEdit}
                              className="text-slate-400 hover:text-slate-300"
                            >
                              <X className="w-4 h-4" />
                            </button>
                          </div>
                        ) : (
                          <div>
                            <p className={`${
                              item.completed 
                                ? 'text-slate-400 line-through' 
                                : 'text-slate-200'
                            }`}>
                              {item.text}
                            </p>
                            <div className="flex items-center space-x-2 mt-1">
                              <Clock className="w-3 h-3 text-slate-500" />
                              <span className="text-xs text-slate-500">
                                {new Date(item.createdAt).toLocaleDateString()}
                              </span>
                            </div>
                          </div>
                        )}
                      </div>

                      {editingItem !== item.id && (
                        <div className="flex space-x-1">
                          <button
                            onClick={() => handleEditItem(item)}
                            className="p-1 text-slate-400 hover:text-indigo-400 transition-colors"
                          >
                            <Edit3 className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleDeleteItem(item.id)}
                            className="p-1 text-slate-400 hover:text-red-400 transition-colors"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      )}
                    </motion.div>
                  ))}
                </AnimatePresence>
              </div>
            )}
          </div>

          {/* Footer */}
          <div className="p-6 border-t border-slate-600 bg-slate-800/30">
            <div className="flex items-center justify-between text-sm text-slate-400">
              <span>
                Last updated: {new Date(checklist.lastUpdated).toLocaleString()}
              </span>
              <span>
                {totalCount} {totalCount === 1 ? 'task' : 'tasks'} total
              </span>
            </div>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};

export default ChecklistModal;
