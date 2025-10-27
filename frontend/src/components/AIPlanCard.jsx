import React from 'react'
import { FaBrain } from 'react-icons/fa'

export default function AIPlanCard({ plan }) {
  if (!plan) return null
  return (
    <div className="bg-gradient-to-br from-indigo-50 to-purple-50 rounded-lg shadow p-4 border border-indigo-200">
      <div className="flex items-center gap-2 mb-3">
        <FaBrain className="text-indigo-600 text-xl" />
        <h3 className="font-semibold text-indigo-900">AI Study Plan</h3>
      </div>
      <div className="space-y-2 text-sm">
        <div className="flex justify-between">
          <span className="text-gray-600">Provider:</span>
          <span className="font-medium">{plan.provider || 'N/A'}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-gray-600">Model:</span>
          <span className="font-medium">{plan.model || 'N/A'}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-gray-600">Days:</span>
          <span className="font-medium">{plan.days || 0}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-gray-600">Hours/Day:</span>
          <span className="font-medium">{plan.hoursPerDay || 0}</span>
        </div>
        {plan.note && (
          <div className="mt-3 p-2 bg-white/60 rounded text-xs text-gray-700">
            {plan.note}
          </div>
        )}
      </div>
    </div>
  )
}
