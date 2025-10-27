import { useState } from 'react';
import { motion } from 'framer-motion';
import { 
  BookOpen, 
  Calendar, 
  Clock, 
  Target, 
  Trash2, 
  CheckSquare,
  Play,
  Pause,
  RotateCcw
} from 'lucide-react';
import { storage } from '../utils/storage';
import ProgressBar from './ProgressBar';
import toast from 'react-hot-toast';

const SubjectCard = ({ subject, onDelete, onOpenChecklist, index = 0 }) => {
  const [isTimerRunning, setIsTimerRunning] = useState(false);
  const [timerSeconds, setTimerSeconds] = useState(0);
  const [timerInterval, setTimerInterval] = useState(null);

  const completionPercentage = storage.getCompletionPercentage(subject.id);
  const totalStudyTime = storage.getTotalStudyTime(subject.id, 7); // Last 7 days
  const checklist = storage.getSubjectChecklist(subject.id);
  const completedTasks = checklist.items.filter(item => item.completed).length;

  // Timer functions
  const startTimer = () => {
    if (!isTimerRunning) {
      setIsTimerRunning(true);
      const interval = setInterval(() => {
        setTimerSeconds(prev => prev + 1);
      }, 1000);
      setTimerInterval(interval);
      toast.success('Study timer started! 📚');
    }
  };

  const pauseTimer = () => {
    if (isTimerRunning && timerInterval) {
      setIsTimerRunning(false);
      clearInterval(timerInterval);
      setTimerInterval(null);
      
      // Save study session if timer was running for more than 1 minute
      if (timerSeconds > 60) {
        storage.addStudySession(subject.id, timerSeconds, 'study');
        toast.success(`Study session saved: ${formatTime(timerSeconds)}`);
      }
    }
  };

  const resetTimer = () => {
    if (timerInterval) {
      clearInterval(timerInterval);
    }
    setIsTimerRunning(false);
    setTimerInterval(null);
    
    // Save session if there was significant time
    if (timerSeconds > 60) {
      storage.addStudySession(subject.id, timerSeconds, 'study');
      toast.success(`Study session saved: ${formatTime(timerSeconds)}`);
    }
    
    setTimerSeconds(0);
  };

  const formatTime = (seconds) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    
    if (hours > 0) {
      return `${hours}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    }
    return `${minutes}:${secs.toString().padStart(2, '0')}`;
  };

  const formatStudyTime = (totalSeconds) => {
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    
    if (hours > 0) {
      return `${hours}h ${minutes}m`;
    }
    return `${minutes}m`;
  };

  const getDifficultyColor = (difficulty) => {
    const colors = {
      1: 'text-green-400 bg-green-900/20',
      2: 'text-lime-400 bg-lime-900/20',
      3: 'text-yellow-400 bg-yellow-900/20',
      4: 'text-orange-400 bg-orange-900/20',
      5: 'text-red-400 bg-red-900/20'
    };
    return colors[difficulty] || colors[3];
  };

  const getDaysUntilExam = () => {
    if (!subject.examDate) return null;
    const today = new Date();
    const examDate = new Date(subject.examDate);
    const diffTime = examDate - today;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  };

  const daysUntilExam = getDaysUntilExam();

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      transition={{ delay: index * 0.1 }}
      className="card group hover:scale-[1.02] transition-all duration-300"
    >
      {/* Header */}
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center space-x-3">
          <div className="p-2 bg-gradient-to-r from-indigo-500 to-cyan-500 rounded-lg">
            <BookOpen className="w-5 h-5 text-white" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-slate-100 group-hover:text-indigo-300 transition-colors">
              {subject.name}
            </h3>
            <div className="flex items-center space-x-2 mt-1">
              <span className={`px-2 py-1 rounded-full text-xs font-medium ${getDifficultyColor(subject.difficulty)}`}>
                Difficulty {subject.difficulty}/5
              </span>
              {daysUntilExam !== null && (
                <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                  daysUntilExam <= 7 
                    ? 'text-red-400 bg-red-900/20' 
                    : daysUntilExam <= 30 
                    ? 'text-yellow-400 bg-yellow-900/20'
                    : 'text-green-400 bg-green-900/20'
                }`}>
                  {daysUntilExam <= 0 ? 'Exam today!' : `${daysUntilExam} days left`}
                </span>
              )}
            </div>
          </div>
        </div>
        
        <button
          onClick={() => onDelete(subject.id)}
          className="opacity-0 group-hover:opacity-100 p-2 text-slate-400 hover:text-red-400 hover:bg-red-900/20 rounded-lg transition-all"
        >
          <Trash2 className="w-4 h-4" />
        </button>
      </div>

      {/* Progress Section */}
      <div className="mb-4">
        <ProgressBar 
          percentage={completionPercentage} 
          size="md"
          animated={true}
          showLabel={true}
        />
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 gap-4 mb-4">
        <div className="bg-slate-800/50 rounded-lg p-3">
          <div className="flex items-center space-x-2 mb-1">
            <Target className="w-4 h-4 text-indigo-400" />
            <span className="text-xs text-slate-400">Tasks</span>
          </div>
          <div className="text-lg font-semibold text-slate-200">
            {completedTasks}/{checklist.items.length}
          </div>
        </div>
        
        <div className="bg-slate-800/50 rounded-lg p-3">
          <div className="flex items-center space-x-2 mb-1">
            <Clock className="w-4 h-4 text-cyan-400" />
            <span className="text-xs text-slate-400">Study Time</span>
          </div>
          <div className="text-lg font-semibold text-slate-200">
            {formatStudyTime(totalStudyTime)}
          </div>
        </div>
      </div>

      {/* Study Timer */}
      <div className="bg-slate-800/30 rounded-lg p-4 mb-4">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center space-x-2">
            <div className={`w-2 h-2 rounded-full ${isTimerRunning ? 'bg-green-400 animate-pulse' : 'bg-slate-500'}`} />
            <span className="text-sm font-medium text-slate-300">Study Timer</span>
          </div>
          <div className="text-xl font-mono font-bold text-slate-100">
            {formatTime(timerSeconds)}
          </div>
        </div>
        
        <div className="flex space-x-2">
          {!isTimerRunning ? (
            <button
              onClick={startTimer}
              className="flex-1 flex items-center justify-center space-x-2 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg transition-colors"
            >
              <Play className="w-4 h-4" />
              <span>Start</span>
            </button>
          ) : (
            <button
              onClick={pauseTimer}
              className="flex-1 flex items-center justify-center space-x-2 py-2 bg-yellow-600 hover:bg-yellow-700 text-white rounded-lg transition-colors"
            >
              <Pause className="w-4 h-4" />
              <span>Pause</span>
            </button>
          )}
          
          <button
            onClick={resetTimer}
            className="px-4 py-2 bg-slate-600 hover:bg-slate-700 text-white rounded-lg transition-colors"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Subject Details */}
      <div className="space-y-2 mb-4 text-sm">
        <div className="flex items-center justify-between">
          <span className="text-slate-400">Hours Required:</span>
          <span className="text-slate-200 font-medium">{subject.hoursRequired}h</span>
        </div>
        {subject.examDate && (
          <div className="flex items-center justify-between">
            <span className="text-slate-400">Exam Date:</span>
            <span className="text-slate-200 font-medium">
              {new Date(subject.examDate).toLocaleDateString()}
            </span>
          </div>
        )}
      </div>

      {/* Action Buttons */}
      <div className="flex space-x-3">
        <button
          onClick={() => onOpenChecklist(subject)}
          className="flex-1 flex items-center justify-center space-x-2 btn-primary"
        >
          <CheckSquare className="w-4 h-4" />
          <span>Open Checklist</span>
        </button>
      </div>

      {/* Hover Glow Effect */}
      <div className="absolute inset-0 rounded-lg bg-gradient-to-r from-indigo-500/10 to-cyan-500/10 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none" />
    </motion.div>
  );
};

export default SubjectCard;
