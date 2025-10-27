import React from 'react'
import { NavLink } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Calendar, BookOpen, Clock, Brain, Sparkles } from 'lucide-react'

export default function Navbar() {
  const linkBase = 'px-4 py-2 rounded-lg font-medium transition-all duration-200 flex items-center space-x-2'
  const active = ({ isActive }) => 
    isActive 
      ? `${linkBase} bg-gradient-to-r from-indigo-500 to-cyan-500 text-white shadow-lg` 
      : `${linkBase} text-slate-300 hover:text-white hover:bg-slate-700/50`

  return (
    <motion.header 
      className="glass-effect sticky top-0 z-50 border-b border-slate-600/50"
      initial={{ y: -100 }}
      animate={{ y: 0 }}
      transition={{ type: "spring", stiffness: 300, damping: 30 }}
    >
      <div className="max-w-7xl mx-auto flex items-center justify-between p-4">
        {/* Logo */}
        <motion.div 
          className="flex items-center space-x-3"
          whileHover={{ scale: 1.05 }}
          transition={{ type: "spring", stiffness: 400 }}
        >
          <div className="relative">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-500 to-cyan-400 flex items-center justify-center">
              <Brain className="w-6 h-6 text-white" />
            </div>
            <motion.div
              className="absolute -top-1 -right-1 w-4 h-4 bg-yellow-400 rounded-full flex items-center justify-center"
              animate={{ rotate: 360 }}
              transition={{ duration: 3, repeat: Infinity, ease: "linear" }}
            >
              <Sparkles className="w-2 h-2 text-slate-900" />
            </motion.div>
          </div>
          <div>
            <h1 className="font-bold text-xl text-slate-100">StudyMate AI</h1>
            <p className="text-xs text-slate-400">Intelligent Study Companion</p>
          </div>
        </motion.div>

        {/* Navigation */}
        <nav className="flex space-x-1">
          <NavLink to="/" className={active}>
            <Calendar className="w-4 h-4" />
            <span>Dashboard</span>
          </NavLink>
          <NavLink to="/subjects" className={active}>
            <BookOpen className="w-4 h-4" />
            <span>Subjects</span>
          </NavLink>
          <NavLink to="/schedule" className={active}>
            <Clock className="w-4 h-4" />
            <span>Schedule</span>
          </NavLink>
        </nav>

        {/* Status Indicator */}
        <div className="flex items-center space-x-3">
          <div className="flex items-center space-x-2 px-3 py-1 bg-green-900/20 border border-green-500/30 rounded-full">
            <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse" />
            <span className="text-xs text-green-400 font-medium">AI Online</span>
          </div>
        </div>
      </div>
    </motion.header>
  )
}
