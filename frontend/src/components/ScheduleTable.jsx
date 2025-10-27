import React from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Calendar, BookOpen, Clock, MessageSquare, Trash2, Loader2 } from 'lucide-react'

export default function ScheduleTable({ rows, onDelete, deleting }) {
  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      weekday: 'short',
      month: 'short',
      day: 'numeric'
    })
  }

  const getDifficultyColor = (difficulty) => {
    const colors = {
      1: 'text-green-400 bg-green-900/20',
      2: 'text-lime-400 bg-lime-900/20',
      3: 'text-yellow-400 bg-yellow-900/20',
      4: 'text-orange-400 bg-orange-900/20',
      5: 'text-red-400 bg-red-900/20'
    }
    return colors[difficulty] || colors[3]
  }

  return (
    <div className="overflow-x-auto">
      <div className="min-w-full">
        {/* Header */}
        <div className="grid grid-cols-12 gap-4 p-4 bg-slate-800/50 rounded-t-lg border-b border-slate-600">
          <div className="col-span-2 flex items-center space-x-2 text-sm font-medium text-slate-300">
            <Calendar className="w-4 h-4" />
            <span>Date</span>
          </div>
          <div className="col-span-3 flex items-center space-x-2 text-sm font-medium text-slate-300">
            <BookOpen className="w-4 h-4" />
            <span>Subject</span>
          </div>
          <div className="col-span-2 flex items-center space-x-2 text-sm font-medium text-slate-300">
            <Clock className="w-4 h-4" />
            <span>Hours</span>
          </div>
          <div className="col-span-4 flex items-center space-x-2 text-sm font-medium text-slate-300">
            <MessageSquare className="w-4 h-4" />
            <span>AI Notes</span>
          </div>
          <div className="col-span-1 text-sm font-medium text-slate-300 text-right">
            Action
          </div>
        </div>

        {/* Body */}
        <div className="bg-slate-800/30 rounded-b-lg">
          <AnimatePresence>
            {rows && rows.length > 0 ? (
              rows.map((row, index) => (
                <motion.div
                  key={row.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  transition={{ delay: index * 0.05 }}
                  className="grid grid-cols-12 gap-4 p-4 border-b border-slate-700/50 hover:bg-slate-700/30 transition-colors group"
                >
                  {/* Date */}
                  <div className="col-span-2">
                    <div className="text-slate-200 font-medium">
                      {formatDate(row.date)}
                    </div>
                    <div className="text-xs text-slate-400">
                      {new Date(row.date).toLocaleDateString() === new Date().toLocaleDateString() ? 'Today' : ''}
                    </div>
                  </div>

                  {/* Subject */}
                  <div className="col-span-3">
                    <div className="flex items-center space-x-2">
                      <div className="text-slate-200 font-medium">
                        {row.subject?.name || 'Unknown Subject'}
                      </div>
                      {row.subject?.difficulty && (
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${getDifficultyColor(row.subject.difficulty)}`}>
                          {row.subject.difficulty}/5
                        </span>
                      )}
                    </div>
                    {row.subject?.examDate && (
                      <div className="text-xs text-slate-400 mt-1">
                        Exam: {new Date(row.subject.examDate).toLocaleDateString()}
                      </div>
                    )}
                  </div>

                  {/* Hours */}
                  <div className="col-span-2">
                    <div className="flex items-center space-x-2">
                      <div className="text-lg font-bold text-indigo-400">
                        {row.hoursAllocated}
                      </div>
                      <div className="text-sm text-slate-400">
                        {row.hoursAllocated === 1 ? 'hour' : 'hours'}
                      </div>
                    </div>
                  </div>

                  {/* Notes */}
                  <div className="col-span-4">
                    <div className="text-sm text-slate-300 line-clamp-2">
                      {row.notes || 'No notes available'}
                    </div>
                    {row.notes && row.notes.length > 100 && (
                      <button className="text-xs text-indigo-400 hover:text-indigo-300 mt-1">
                        Read more...
                      </button>
                    )}
                  </div>

                  {/* Action */}
                  <div className="col-span-1 text-right">
                    <button
                      onClick={() => onDelete?.(row.id)}
                      disabled={deleting}
                      className="opacity-0 group-hover:opacity-100 p-2 text-slate-400 hover:text-red-400 hover:bg-red-900/20 rounded-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                      title="Delete schedule item"
                    >
                      {deleting ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      ) : (
                        <Trash2 className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                </motion.div>
              ))
            ) : (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="p-12 text-center"
              >
                <div className="w-16 h-16 bg-slate-700 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Calendar className="w-8 h-8 text-slate-400" />
                </div>
                <h3 className="text-lg font-medium text-slate-300 mb-2">No Schedule Items</h3>
                <p className="text-slate-400 text-sm">
                  Generate a study schedule to see your planned sessions here.
                </p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  )
}
