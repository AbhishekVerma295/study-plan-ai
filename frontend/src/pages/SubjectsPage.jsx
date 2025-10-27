import React, { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { motion, AnimatePresence } from 'framer-motion'
import { Search, Plus, BookOpen, TrendingUp, Clock, Target } from 'lucide-react'
import api from '../services/api'
import SubjectForm from '../components/SubjectForm'
import SubjectCard from '../components/SubjectCard'
import ChecklistModal from '../components/ChecklistModal'
import { storage } from '../utils/storage'
import toast from 'react-hot-toast'

export default function SubjectsPage() {
  const queryClient = useQueryClient()
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedSubject, setSelectedSubject] = useState(null)
  const [isChecklistOpen, setIsChecklistOpen] = useState(false)
  const [showAddForm, setShowAddForm] = useState(false)

  const { data: subjects = [], isLoading } = useQuery({
    queryKey: ['subjects'],
    queryFn: async () => (await api.get('/api/subjects')).data,
  })

  const addMutation = useMutation({
    mutationFn: async (subject) => (await api.post('/api/subjects', subject)).data,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['subjects'] })
      setShowAddForm(false)
      toast.success('Subject added successfully! 🎉')
    },
    onError: () => {
      toast.error('Failed to add subject')
    }
  })

  const deleteMutation = useMutation({
    mutationFn: async (id) => await api.delete(`/api/subjects/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['subjects'] })
      toast.success('Subject deleted')
    },
    onError: () => {
      toast.error('Failed to delete subject')
    }
  })

  const handleDeleteSubject = (id) => {
    if (window.confirm('Are you sure you want to delete this subject? This will also delete all associated checklists.')) {
      deleteMutation.mutate(id)
    }
  }

  const handleOpenChecklist = (subject) => {
    setSelectedSubject(subject)
    setIsChecklistOpen(true)
  }

  const filteredSubjects = subjects.filter(subject =>
    subject.name.toLowerCase().includes(searchTerm.toLowerCase())
  )

  // Calculate stats
  const totalSubjects = subjects.length
  const totalHours = subjects.reduce((sum, subject) => sum + subject.hoursRequired, 0)
  const avgDifficulty = subjects.length > 0 
    ? (subjects.reduce((sum, subject) => sum + subject.difficulty, 0) / subjects.length).toFixed(1)
    : 0
  const completedTasks = subjects.reduce((sum, subject) => {
    const checklist = storage.getSubjectChecklist(subject.id)
    return sum + checklist.items.filter(item => item.completed).length
  }, 0)

  return (
    <div className="space-y-8">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center"
      >
        <h1 className="text-4xl font-bold text-slate-100 mb-2">
          Your Study <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-cyan-400">Subjects</span>
        </h1>
        <p className="text-slate-400 text-lg">
          Manage your subjects, track progress, and stay organized
        </p>
      </motion.div>

      {/* Stats Dashboard */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="grid grid-cols-1 md:grid-cols-4 gap-6"
      >
        <div className="card text-center">
          <div className="p-3 bg-indigo-500/20 rounded-lg w-fit mx-auto mb-3">
            <BookOpen className="w-6 h-6 text-indigo-400" />
          </div>
          <div className="text-2xl font-bold text-slate-100">{totalSubjects}</div>
          <div className="text-sm text-slate-400">Total Subjects</div>
        </div>

        <div className="card text-center">
          <div className="p-3 bg-cyan-500/20 rounded-lg w-fit mx-auto mb-3">
            <Clock className="w-6 h-6 text-cyan-400" />
          </div>
          <div className="text-2xl font-bold text-slate-100">{totalHours}h</div>
          <div className="text-sm text-slate-400">Total Hours Required</div>
        </div>

        <div className="card text-center">
          <div className="p-3 bg-yellow-500/20 rounded-lg w-fit mx-auto mb-3">
            <TrendingUp className="w-6 h-6 text-yellow-400" />
          </div>
          <div className="text-2xl font-bold text-slate-100">{avgDifficulty}</div>
          <div className="text-sm text-slate-400">Avg Difficulty</div>
        </div>

        <div className="card text-center">
          <div className="p-3 bg-green-500/20 rounded-lg w-fit mx-auto mb-3">
            <Target className="w-6 h-6 text-green-400" />
          </div>
          <div className="text-2xl font-bold text-slate-100">{completedTasks}</div>
          <div className="text-sm text-slate-400">Tasks Completed</div>
        </div>
      </motion.div>

      {/* Controls */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="flex flex-col sm:flex-row gap-4 items-center justify-between"
      >
        {/* Search */}
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 w-4 h-4" />
          <input
            type="text"
            placeholder="Search subjects..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="input pl-10"
          />
        </div>

        {/* Add Subject Button */}
        <button
          onClick={() => setShowAddForm(!showAddForm)}
          className="btn-primary flex items-center space-x-2"
        >
          <Plus className="w-4 h-4" />
          <span>Add Subject</span>
        </button>
      </motion.div>

      {/* Add Subject Form */}
      <AnimatePresence>
        {showAddForm && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="card"
          >
            <h3 className="text-xl font-semibold text-slate-100 mb-4">Add New Subject</h3>
            <SubjectForm 
              onSubmit={(values) => addMutation.mutate(values)} 
              isLoading={addMutation.isPending} 
            />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Subjects Grid */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.3 }}
      >
        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="card animate-pulse">
                <div className="h-4 bg-slate-700 rounded mb-4"></div>
                <div className="h-3 bg-slate-700 rounded mb-2"></div>
                <div className="h-3 bg-slate-700 rounded mb-4"></div>
                <div className="h-8 bg-slate-700 rounded"></div>
              </div>
            ))}
          </div>
        ) : filteredSubjects.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <AnimatePresence>
              {filteredSubjects.map((subject, index) => (
                <SubjectCard
                  key={subject.id}
                  subject={subject}
                  index={index}
                  onDelete={handleDeleteSubject}
                  onOpenChecklist={handleOpenChecklist}
                />
              ))}
            </AnimatePresence>
          </div>
        ) : (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="text-center py-16"
          >
            <div className="w-24 h-24 bg-slate-700 rounded-full flex items-center justify-center mx-auto mb-6">
              <BookOpen className="w-12 h-12 text-slate-400" />
            </div>
            <h3 className="text-xl font-semibold text-slate-300 mb-2">
              {searchTerm ? 'No subjects found' : 'No subjects yet'}
            </h3>
            <p className="text-slate-400 mb-6">
              {searchTerm 
                ? `No subjects match "${searchTerm}". Try a different search term.`
                : 'Add your first subject to get started with your study journey!'
              }
            </p>
            {!searchTerm && (
              <button
                onClick={() => setShowAddForm(true)}
                className="btn-primary"
              >
                Add Your First Subject
              </button>
            )}
          </motion.div>
        )}
      </motion.div>

      {/* Checklist Modal */}
      <ChecklistModal
        isOpen={isChecklistOpen}
        onClose={() => setIsChecklistOpen(false)}
        subject={selectedSubject}
      />
    </div>
  )
}
