import React, { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  Calendar, 
  Clock, 
  Sparkles, 
  Trash2, 
  BookOpen, 
  Brain,
  Zap,
  Settings,
  Play,
  RotateCcw
} from 'lucide-react'
import api from '../services/api'
import ScheduleTable from '../components/ScheduleTable'
import toast from 'react-hot-toast'

export default function SchedulePage() {
  const qc = useQueryClient()
  const [days, setDays] = useState(7)
  const [hoursPerDay, setHoursPerDay] = useState(4)
  const [showAdvanced, setShowAdvanced] = useState(false)

  const { data, isLoading } = useQuery({
    queryKey: ['schedule'],
    queryFn: async () => (await api.get('/api/schedule')).data,
  })

  const gen = useMutation({
    mutationFn: async ({ days, hoursPerDay }) => (await api.post(`/api/schedule/generate?days=${days}&hoursPerDay=${hoursPerDay}`)).data,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['schedule'] })
      toast.success('🎉 AI Schedule generated successfully!')
    },
    onError: () => {
      toast.error('Failed to generate schedule')
    }
  })

  const del = useMutation({
    mutationFn: async (id) => (await api.delete(`/api/schedule/${id}`)).data,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['schedule'] })
      toast.success('Schedule item deleted')
    },
    onError: () => {
      toast.error('Failed to delete schedule item')
    }
  })

  const clearAll = useMutation({
    mutationFn: async () => {
      // Delete all schedule items
      const promises = data?.map(item => api.delete(`/api/schedule/${item.id}`)) || []
      await Promise.all(promises)
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['schedule'] })
      toast.success('All schedule items cleared')
    },
    onError: () => {
      toast.error('Failed to clear schedule')
    }
  })

  const onGenerate = (e) => {
    e.preventDefault()
    gen.mutate({ days, hoursPerDay })
  }

  const handleClearAll = () => {
    if (window.confirm('Are you sure you want to clear all schedule items? This action cannot be undone.')) {
      clearAll.mutate()
    }
  }

  const quickPresets = [
    { label: 'Light Week', days: 7, hours: 2, icon: '🌱' },
    { label: 'Balanced', days: 7, hours: 4, icon: '⚖️' },
    { label: 'Intensive', days: 7, hours: 6, icon: '🔥' },
    { label: 'Exam Prep', days: 14, hours: 8, icon: '🎯' },
  ]

  return (
    <div className="space-y-8">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center"
      >
        <h1 className="text-4xl font-bold text-slate-100 mb-2">
          AI Study <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-cyan-400">Schedule</span>
        </h1>
        <p className="text-slate-400 text-lg">
          Generate personalized study schedules powered by AI
        </p>
      </motion.div>

      {/* Schedule Generator */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="card"
      >
        <div className="flex items-center space-x-3 mb-6">
          <div className="p-2 bg-gradient-to-r from-indigo-500 to-cyan-500 rounded-lg">
            <Brain className="w-5 h-5 text-white" />
          </div>
          <h2 className="text-xl font-semibold text-slate-100">Generate New Schedule</h2>
        </div>

        {/* Quick Presets */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
          {quickPresets.map((preset) => (
            <button
              key={preset.label}
              onClick={() => {
                setDays(preset.days)
                setHoursPerDay(preset.hours)
              }}
              className="p-3 bg-slate-800/50 hover:bg-slate-700/50 border border-slate-600 hover:border-indigo-500 rounded-lg transition-all text-center group"
            >
              <div className="text-2xl mb-1">{preset.icon}</div>
              <div className="text-sm font-medium text-slate-200 group-hover:text-indigo-300">
                {preset.label}
              </div>
              <div className="text-xs text-slate-400">
                {preset.days}d • {preset.hours}h/day
              </div>
            </button>
          ))}
        </div>

        <form onSubmit={onGenerate} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Days Input */}
            <div>
              <label className="flex items-center space-x-2 text-sm font-medium text-slate-300 mb-3">
                <Calendar className="w-4 h-4" />
                <span>Planning Period</span>
              </label>
              <div className="space-y-3">
                <div className="flex items-center space-x-3">
                  <input
                    type="range"
                    min="1"
                    max="30"
                    value={days}
                    onChange={(e) => setDays(Number(e.target.value))}
                    className="flex-1 h-2 bg-slate-700 rounded-lg appearance-none cursor-pointer"
                  />
                  <div className="w-16 text-right">
                    <input
                      type="number"
                      min="1"
                      max="30"
                      value={days}
                      onChange={(e) => setDays(Number(e.target.value))}
                      className="input w-full text-center"
                    />
                  </div>
                </div>
                <div className="flex justify-between text-xs text-slate-400">
                  <span>1 day</span>
                  <span className="font-medium text-indigo-400">{days} {days === 1 ? 'day' : 'days'}</span>
                  <span>30 days</span>
                </div>
              </div>
            </div>

            {/* Hours Per Day Input */}
            <div>
              <label className="flex items-center space-x-2 text-sm font-medium text-slate-300 mb-3">
                <Clock className="w-4 h-4" />
                <span>Daily Study Time</span>
              </label>
              <div className="space-y-3">
                <div className="flex items-center space-x-3">
                  <input
                    type="range"
                    min="1"
                    max="12"
                    value={hoursPerDay}
                    onChange={(e) => setHoursPerDay(Number(e.target.value))}
                    className="flex-1 h-2 bg-slate-700 rounded-lg appearance-none cursor-pointer"
                  />
                  <div className="w-16 text-right">
                    <input
                      type="number"
                      min="1"
                      max="12"
                      value={hoursPerDay}
                      onChange={(e) => setHoursPerDay(Number(e.target.value))}
                      className="input w-full text-center"
                    />
                  </div>
                </div>
                <div className="flex justify-between text-xs text-slate-400">
                  <span>1 hour</span>
                  <span className="font-medium text-cyan-400">{hoursPerDay} {hoursPerDay === 1 ? 'hour' : 'hours'}/day</span>
                  <span>12 hours</span>
                </div>
              </div>
            </div>
          </div>

          {/* Advanced Options */}
          <div>
            <button
              type="button"
              onClick={() => setShowAdvanced(!showAdvanced)}
              className="flex items-center space-x-2 text-sm text-slate-400 hover:text-slate-300 transition-colors"
            >
              <Settings className="w-4 h-4" />
              <span>Advanced Options</span>
              <motion.div
                animate={{ rotate: showAdvanced ? 180 : 0 }}
                transition={{ duration: 0.2 }}
              >
                ⌄
              </motion.div>
            </button>

            <AnimatePresence>
              {showAdvanced && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  className="mt-4 p-4 bg-slate-800/30 rounded-lg border border-slate-600"
                >
                  <div className="text-sm text-slate-400">
                    <p className="mb-2">🤖 <strong>AI Features:</strong></p>
                    <ul className="space-y-1 ml-4">
                      <li>• Prioritizes subjects based on difficulty and exam dates</li>
                      <li>• Optimizes time allocation using smart algorithms</li>
                      <li>• Provides personalized study recommendations</li>
                      <li>• Adapts to your learning patterns over time</li>
                    </ul>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row gap-3">
            <button
              type="submit"
              disabled={gen.isPending}
              className="flex-1 btn-primary disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center space-x-2"
            >
              {gen.isPending ? (
                <>
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  <span>Generating...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4" />
                  <span>Generate AI Schedule</span>
                </>
              )}
            </button>

            {data && data.length > 0 && (
              <button
                type="button"
                onClick={handleClearAll}
                disabled={clearAll.isPending}
                className="btn-secondary flex items-center justify-center space-x-2"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Clear All</span>
              </button>
            )}
          </div>

          {/* Schedule Preview */}
          <div className="bg-slate-800/30 rounded-lg p-4 border border-slate-600">
            <div className="flex items-center space-x-2 mb-2">
              <Zap className="w-4 h-4 text-yellow-400" />
              <span className="text-sm font-medium text-slate-300">Schedule Preview</span>
            </div>
            <div className="text-sm text-slate-400">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <span className="text-slate-300">Duration:</span> {days} {days === 1 ? 'day' : 'days'}
                </div>
                <div>
                  <span className="text-slate-300">Daily Time:</span> {hoursPerDay} {hoursPerDay === 1 ? 'hour' : 'hours'}
                </div>
                <div>
                  <span className="text-slate-300">Total Hours:</span> {days * hoursPerDay} hours
                </div>
                <div>
                  <span className="text-slate-300">AI Powered:</span> ✨ Yes
                </div>
              </div>
            </div>
          </div>
        </form>
      </motion.div>

      {/* Schedule Table */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="card"
      >
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-green-500/20 rounded-lg">
              <BookOpen className="w-5 h-5 text-green-400" />
            </div>
            <h2 className="text-xl font-semibold text-slate-100">Your Study Schedule</h2>
          </div>
          {data && data.length > 0 && (
            <div className="text-sm text-slate-400">
              {data.length} {data.length === 1 ? 'session' : 'sessions'} planned
            </div>
          )}
        </div>

        {isLoading ? (
          <div className="flex items-center justify-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-500"></div>
          </div>
        ) : data && data.length > 0 ? (
          <ScheduleTable rows={data} onDelete={(id) => del.mutate(id)} deleting={del.isPending} />
        ) : (
          <div className="text-center py-16">
            <div className="w-24 h-24 bg-slate-700 rounded-full flex items-center justify-center mx-auto mb-6">
              <Calendar className="w-12 h-12 text-slate-400" />
            </div>
            <h3 className="text-xl font-semibold text-slate-300 mb-2">No Schedule Yet</h3>
            <p className="text-slate-400 mb-6">
              Generate your first AI-powered study schedule to get started!
            </p>
            <button
              onClick={() => gen.mutate({ days, hoursPerDay })}
              disabled={gen.isPending}
              className="btn-primary"
            >
              Generate Your First Schedule
            </button>
          </div>
        )}
      </motion.div>
    </div>
  )
}
