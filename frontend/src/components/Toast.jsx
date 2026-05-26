import React from 'react';
import { motion } from 'framer-motion';

export function Toast({ message, type = 'success' }) {
  const bgColor = type === 'success' ? 'bg-green-500' : 'bg-red-500';
  const icon = type === 'success' ? '✓' : '✕';

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 20 }}
      className={`fixed bottom-4 right-4 ${bgColor} text-white px-4 py-3 rounded-lg flex items-center gap-2 shadow-lg`}
    >
      <span className="text-xl">{icon}</span>
      <span>{message}</span>
    </motion.div>
  );
}
