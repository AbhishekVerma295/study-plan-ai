import { motion } from 'framer-motion';

const ProgressBar = ({ 
  percentage = 0, 
  size = 'md', 
  showLabel = true, 
  animated = true,
  color = 'primary',
  className = '' 
}) => {
  const sizeClasses = {
    sm: 'h-2',
    md: 'h-3',
    lg: 'h-4'
  };

  const colorClasses = {
    primary: 'from-indigo-500 to-cyan-500',
    success: 'from-green-500 to-emerald-500',
    warning: 'from-yellow-500 to-orange-500',
    error: 'from-red-500 to-pink-500'
  };

  const textSizeClasses = {
    sm: 'text-xs',
    md: 'text-sm',
    lg: 'text-base'
  };

  return (
    <div className={`w-full ${className}`}>
      {showLabel && (
        <div className="flex justify-between items-center mb-2">
          <span className={`font-medium text-slate-300 ${textSizeClasses[size]}`}>
            Progress
          </span>
          <span className={`font-semibold text-slate-200 ${textSizeClasses[size]}`}>
            {percentage}%
          </span>
        </div>
      )}
      
      <div className={`progress-bar ${sizeClasses[size]} bg-slate-700 rounded-full overflow-hidden`}>
        {animated ? (
          <motion.div
            className={`progress-fill bg-gradient-to-r ${colorClasses[color]} rounded-full`}
            initial={{ width: 0 }}
            animate={{ width: `${Math.min(100, Math.max(0, percentage))}%` }}
            transition={{ 
              duration: 0.8, 
              ease: "easeOut",
              delay: 0.2 
            }}
          />
        ) : (
          <div
            className={`progress-fill bg-gradient-to-r ${colorClasses[color]} rounded-full transition-all duration-300`}
            style={{ width: `${Math.min(100, Math.max(0, percentage))}%` }}
          />
        )}
      </div>
      
      {percentage === 100 && (
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          className="flex items-center justify-center mt-2"
        >
          <div className="flex items-center space-x-1 text-green-400 text-sm font-medium">
            <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
            </svg>
            <span>Complete!</span>
          </div>
        </motion.div>
      )}
    </div>
  );
};

export default ProgressBar;
