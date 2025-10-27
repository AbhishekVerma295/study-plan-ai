import React, { useMemo } from 'react'
import { Calendar, momentLocalizer } from 'react-big-calendar'
import 'react-big-calendar/lib/css/react-big-calendar.css'
import { useQuery } from '@tanstack/react-query'
import { motion } from 'framer-motion'
import { 
  Calendar as CalendarIcon, 
  TrendingUp, 
  Clock, 
  Target, 
  BookOpen,
  Brain,
  Zap,
  CheckCircle2
} from 'lucide-react'
import api from '../services/api'
import { format } from 'date-fns'
import { storage } from '../utils/storage'
import ProgressBar from '../components/ProgressBar'

import moment from 'moment'
const localizer = momentLocalizer(moment)

export default function DashboardPage() {
  const { data: scheduleData, isLoading: scheduleLoading } = useQuery({
    queryKey: ['schedule'],
    queryFn: async () => (await api.get('/api/schedule')).data,
  })

  const { data: subjects = [] } = useQuery({
    queryKey: ['subjects'],
    queryFn: async () => (await api.get('/api/subjects')).data,
  })

  const events = useMemo(() => {
    if (!scheduleData) return []
    return scheduleData.map(item => ({
      id: item.id,
      title: `${item.subject?.name || 'Study'} • ${item.hoursAllocated}h`,
      start: new Date(item.date),
      end: new Date(item.date),
      allDay: true,
      resource: item
    }))
  }, [scheduleData])

  // Calculate dashboard stats
  const stats = useMemo(() => {
    const totalSubjects = subjects.length
    const totalTasks = subjects.reduce((sum, subject) => {
      const checklist = storage.getSubjectChecklist(subject.id)
      return sum + checklist.items.length
    }, 0)
    const completedTasks = subjects.reduce((sum, subject) => {
      const checklist = storage.getSubjectChecklist(subject.id)
      return sum + checklist.items.filter(item => item.completed).length
    }, 0)
    const totalStudyTime = subjects.reduce((sum, subject) => {
      return sum + storage.getTotalStudyTime(subject.id, 7)
    }, 0)
    const avgProgress = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0

    return {
      totalSubjects,
      totalTasks,
      completedTasks,
      totalStudyTime,
      avgProgress
    }
  }, [subjects])

  const todayEvents = useMemo(() => {
    const today = new Date().toDateString()
    return events.filter(event => event.start.toDateString() === today)
  }, [events])

  const upcomingExams = useMemo(() => {
    const now = new Date()
    return subjects
      .filter(subject => subject.examDate && new Date(subject.examDate) > now)
      .sort((a, b) => new Date(a.examDate) - new Date(b.examDate))
      .slice(0, 3)
  }, [subjects])

  const formatStudyTime = (seconds) => {
    const hours = Math.floor(seconds / 3600)
    const minutes = Math.floor((seconds % 3600) / 60)
    if (hours > 0) return `${hours}h ${minutes}m`
    return `${minutes}m`
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center"
      >
        <h1 className="text-4xl font-bold text-slate-100 mb-2">
          Study <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-cyan-400">Dashboard</span>
        </h1>
        <p className="text-slate-400 text-lg">
          {format(new Date(), 'EEEE, MMMM do, yyyy')}
        </p>
      </motion.div>

      {/* Stats Grid */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6"
      >
        <div className="card text-center">
          <div className="p-3 bg-indigo-500/20 rounded-lg w-fit mx-auto mb-3">
            <BookOpen className="w-6 h-6 text-indigo-400" />
          </div>
          <div className="text-2xl font-bold text-slate-100">{stats.totalSubjects}</div>
          <div className="text-sm text-slate-400">Active Subjects</div>
        </div>

        <div className="card text-center">
          <div className="p-3 bg-green-500/20 rounded-lg w-fit mx-auto mb-3">
            <CheckCircle2 className="w-6 h-6 text-green-400" />
          </div>
          <div className="text-2xl font-bold text-slate-100">{stats.completedTasks}/{stats.totalTasks}</div>
          <div className="text-sm text-slate-400">Tasks Completed</div>
        </div>

        <div className="card text-center">
          <div className="p-3 bg-cyan-500/20 rounded-lg w-fit mx-auto mb-3">
            <Clock className="w-6 h-6 text-cyan-400" />
          </div>
          <div className="text-2xl font-bold text-slate-100">{formatStudyTime(stats.totalStudyTime)}</div>
          <div className="text-sm text-slate-400">This Week</div>
        </div>

        <div className="card text-center">
          <div className="p-3 bg-yellow-500/20 rounded-lg w-fit mx-auto mb-3">
            <TrendingUp className="w-6 h-6 text-yellow-400" />
          </div>
          <div className="text-2xl font-bold text-slate-100">{stats.avgProgress}%</div>
          <div className="text-sm text-slate-400">Avg Progress</div>
        </div>
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Calendar */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="lg:col-span-2"
        >
          <div className="card">
            <div className="flex items-center space-x-3 mb-6">
              <div className="p-2 bg-gradient-to-r from-indigo-500 to-cyan-500 rounded-lg">
                <CalendarIcon className="w-5 h-5 text-white" />
              </div>
              <h2 className="text-xl font-semibold text-slate-100">Study Calendar</h2>
            </div>
            
            {scheduleLoading ? (
              <div className="flex items-center justify-center h-96">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-500"></div>
              </div>
            ) : (
              <div className="bg-slate-800/50 rounded-lg p-4 calendar-dark">
                <Calendar
                  localizer={localizer}
                  events={events}
                  startAccessor="start"
                  endAccessor="end"
                  style={{ height: 400 }}
                  eventPropGetter={(event) => ({
                    style: {
                      backgroundColor: '#6366f1',
                      borderColor: '#4f46e5',
                      color: 'white',
                      borderRadius: '6px',
                      border: 'none'
                    }
                  })}
                />
              </div>
            )}
          </div>
        </motion.div>

        {/* Sidebar */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.3 }}
          className="space-y-6"
        >
          {/* Today's Schedule */}
          <div className="card">
            <div className="flex items-center space-x-3 mb-4">
              <div className="p-2 bg-green-500/20 rounded-lg">
                <Zap className="w-5 h-5 text-green-400" />
              </div>
              <h3 className="text-lg font-semibold text-slate-100">Today's Focus</h3>
            </div>
            
            {todayEvents.length > 0 ? (
              <div className="space-y-3">
                {todayEvents.map(event => (
                  <div key={event.id} className="bg-slate-800/50 rounded-lg p-3">
                    <div className="font-medium text-slate-200">{event.resource.subject?.name}</div>
                    <div className="text-sm text-slate-400">{event.resource.hoursAllocated} hours planned</div>
                    {event.resource.notes && (
                      <div className="text-xs text-slate-500 mt-1 line-clamp-2">
                        {event.resource.notes}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-6">
                <div className="w-12 h-12 bg-slate-700 rounded-full flex items-center justify-center mx-auto mb-3">
                  <CalendarIcon className="w-6 h-6 text-slate-400" />
                </div>
                <p className="text-slate-400 text-sm">No study sessions scheduled for today</p>
              </div>
            )}
          </div>

          {/* Upcoming Exams */}
          <div className="card">
            <div className="flex items-center space-x-3 mb-4">
              <div className="p-2 bg-red-500/20 rounded-lg">
                <Target className="w-5 h-5 text-red-400" />
              </div>
              <h3 className="text-lg font-semibold text-slate-100">Upcoming Exams</h3>
            </div>
            
            {upcomingExams.length > 0 ? (
              <div className="space-y-3">
                {upcomingExams.map(subject => {
                  const daysLeft = Math.ceil((new Date(subject.examDate) - new Date()) / (1000 * 60 * 60 * 24))
                  const progress = storage.getCompletionPercentage(subject.id)
                  
                  return (
                    <div key={subject.id} className="bg-slate-800/50 rounded-lg p-3">
                      <div className="flex items-center justify-between mb-2">
                        <div className="font-medium text-slate-200">{subject.name}</div>
                        <div className={`text-xs px-2 py-1 rounded-full ${
                          daysLeft <= 7 ? 'bg-red-900/20 text-red-400' : 
                          daysLeft <= 30 ? 'bg-yellow-900/20 text-yellow-400' : 
                          'bg-green-900/20 text-green-400'
                        }`}>
                          {daysLeft} days
                        </div>
                      </div>
                      <ProgressBar 
                        percentage={progress} 
                        size="sm" 
                        showLabel={false}
                        color={progress >= 80 ? 'success' : progress >= 50 ? 'warning' : 'error'}
                      />
                    </div>
                  )
                })}
              </div>
            ) : (
              <div className="text-center py-6">
                <div className="w-12 h-12 bg-slate-700 rounded-full flex items-center justify-center mx-auto mb-3">
                  <Target className="w-6 h-6 text-slate-400" />
                </div>
                <p className="text-slate-400 text-sm">No upcoming exams scheduled</p>
              </div>
            )}
          </div>

          {/* AI Insights */}
          <div className="card">
            <div className="flex items-center space-x-3 mb-4">
              <div className="p-2 bg-purple-500/20 rounded-lg">
                <Brain className="w-5 h-5 text-purple-400" />
              </div>
              <h3 className="text-lg font-semibold text-slate-100">AI Insights</h3>
            </div>
            
            <div className="space-y-3 text-sm">
              <div className="bg-slate-800/50 rounded-lg p-3">
                <div className="text-slate-300 font-medium mb-1">Study Streak</div>
                <div className="text-slate-400">Keep up the momentum! 🔥</div>
              </div>
              
              <div className="bg-slate-800/50 rounded-lg p-3">
                <div className="text-slate-300 font-medium mb-1">Focus Time</div>
                <div className="text-slate-400">Best productivity: 2-4 PM</div>
              </div>
              
              <div className="bg-slate-800/50 rounded-lg p-3">
                <div className="text-slate-300 font-medium mb-1">Recommendation</div>
                <div className="text-slate-400">Review completed topics weekly</div>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  )
}
