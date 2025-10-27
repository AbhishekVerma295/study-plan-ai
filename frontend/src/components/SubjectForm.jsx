import React, { useState } from 'react'
import { motion } from 'framer-motion'
import { BookOpen, TrendingUp, Clock, Calendar, Plus, Loader2 } from 'lucide-react'

export default function SubjectForm({ onSubmit, isLoading }) {
  const [form, setForm] = useState({ name: '', difficulty: 3, hoursRequired: 10, examDate: '' })

  const update = (e) => setForm({ ...form, [e.target.name]: e.target.value })
  const submit = (e) => {
    e.preventDefault()
    const payload = {
      name: form.name,
      difficulty: Number(form.difficulty),
      hoursRequired: Number(form.hoursRequired),
      examDate: form.examDate || null,
    }
    onSubmit?.(payload)
    setForm({ name: '', difficulty: 3, hoursRequired: 10, examDate: '' })
  }

  const getDifficultyColor = (difficulty) => {
    const colors = {
      1: 'text-green-400',
      2: 'text-lime-400',
      3: 'text-yellow-400',
      4: 'text-orange-400',
      5: 'text-red-400'
    }
    return colors[difficulty] || colors[3]
  }

  const getDifficultyLabel = (difficulty) => {
    const labels = {
      1: 'Very Easy',
      2: 'Easy',
      3: 'Medium',
      4: 'Hard',
      5: 'Very Hard'
    }
    return labels[difficulty] || labels[3]
  }

  return (
    <motion.form 
      onSubmit={submit} 
      className="space-y-6"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.3 }}
    >
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Subject Name */}
        <div className="md:col-span-2">
          <label className="flex items-center space-x-2 text-sm font-medium text-slate-300 mb-2">
            <BookOpen className="w-4 h-4" />
            <span>Subject Name</span>
          </label>
          <input 
            name="name" 
            value={form.name} 
            onChange={update} 
            required 
            placeholder="e.g., Advanced Mathematics"
            className="input"
          />
        </div>

        {/* Difficulty */}
        <div>
          <label className="flex items-center space-x-2 text-sm font-medium text-slate-300 mb-2">
            <TrendingUp className="w-4 h-4" />
            <span>Difficulty Level</span>
          </label>
          <div className="space-y-3">
            <input 
              type="range" 
              min="1" 
              max="5" 
              name="difficulty" 
              value={form.difficulty} 
              onChange={update}
              className="w-full h-2 bg-slate-700 rounded-lg appearance-none cursor-pointer slider"
            />
            <div className="flex items-center justify-between text-xs text-slate-400">
              <span>Very Easy</span>
              <span className={`font-semibold ${getDifficultyColor(form.difficulty)}`}>
                {form.difficulty}/5 - {getDifficultyLabel(form.difficulty)}
              </span>
              <span>Very Hard</span>
            </div>
          </div>
        </div>

        {/* Hours Required */}
        <div>
          <label className="flex items-center space-x-2 text-sm font-medium text-slate-300 mb-2">
            <Clock className="w-4 h-4" />
            <span>Hours Required</span>
          </label>
          <div className="relative">
            <input 
              type="number" 
              min="1" 
              max="200"
              name="hoursRequired" 
              value={form.hoursRequired} 
              onChange={update}
              className="input pr-12"
            />
            <span className="absolute right-3 top-1/2 transform -translate-y-1/2 text-slate-400 text-sm">
              hours
            </span>
          </div>
        </div>

        {/* Exam Date */}
        <div className="md:col-span-2">
          <label className="flex items-center space-x-2 text-sm font-medium text-slate-300 mb-2">
            <Calendar className="w-4 h-4" />
            <span>Exam Date (Optional)</span>
          </label>
          <input 
            type="date" 
            name="examDate" 
            value={form.examDate} 
            onChange={update}
            min={new Date().toISOString().split('T')[0]}
            className="input"
          />
        </div>
      </div>

      {/* Submit Button */}
      <motion.button 
        type="submit"
        disabled={isLoading || !form.name.trim()}
        className="w-full btn-primary disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center space-x-2"
        whileHover={{ scale: isLoading ? 1 : 1.02 }}
        whileTap={{ scale: isLoading ? 1 : 0.98 }}
      >
        {isLoading ? (
          <>
            <Loader2 className="w-4 h-4 animate-spin" />
            <span>Adding Subject...</span>
          </>
        ) : (
          <>
            <Plus className="w-4 h-4" />
            <span>Add Subject</span>
          </>
        )}
      </motion.button>

      {/* Form Preview */}
      {form.name && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-slate-800/50 rounded-lg p-4 border border-slate-600"
        >
          <h4 className="text-sm font-medium text-slate-300 mb-2">Preview:</h4>
          <div className="text-sm text-slate-400 space-y-1">
            <div><strong className="text-slate-300">{form.name}</strong></div>
            <div>Difficulty: <span className={getDifficultyColor(form.difficulty)}>{form.difficulty}/5</span></div>
            <div>Study Time: {form.hoursRequired} hours</div>
            {form.examDate && (
              <div>Exam: {new Date(form.examDate).toLocaleDateString()}</div>
            )}
          </div>
        </motion.div>
      )}
    </motion.form>
  )
}
