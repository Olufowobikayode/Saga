'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { useContentStore } from '@/store/contentStore';
import { useSession } from '@/hooks/useSession';

const lengthOptions = [
  {
    id: 'Short',
    title: "Short & Punchy",
    description: "Ideal for social media feeds, quick ads, and capturing immediate attention.",
    icon: "⚡"
  },
  {
    id: 'Medium',
    title: "Medium & Detailed",
    description: "Great for detailed posts, moderate-length articles, and informative content.",
    icon: "📄"
  },
  {
    id: 'Long/Thread',
    title: "Long / Thread",
    description: "Perfect for comprehensive articles, detailed guides, and threaded content.",
    icon: "📜"
  }
];

const LoomScribesChamber = React.memo(function LoomScribesChamber() {
  const chooseLength = useContentStore((state) => state.chooseLength);
  const chosenRealm = useContentStore((state) => state.chosenRealm);
  const { sessionId, isLoading: isSessionLoading } = useSession();

  const handleLengthSelection = (lengthId: string) => {
    if (isSessionLoading || !sessionId) {
      alert("Session is not yet ready. Please wait a moment.");
      return;
    }
    chooseLength(lengthId, sessionId);
  };

  return (
    <motion.div
      key="loom-scribes-chamber"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
    >
      <header className="text-center mb-12">
        <h2 className="font-serif text-4xl md:text-5xl font-bold text-white">
          Choose the Scroll's Length
        </h2>
        <p className="mt-4 text-lg text-saga-text-dark">
          How shall this saga be inscribed upon the realm of <span className="text-saga-secondary">{chosenRealm}</span>?
        </p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {lengthOptions.map((option, index) => (
          <motion.div
            key={option.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: index * 0.1 }}
          >
            <button
              onClick={() => handleLengthSelection(option.id)}
              disabled={isSessionLoading}
              className="w-full h-full bg-saga-surface p-6 rounded-lg border border-white/10 shadow-lg text-left hover:border-saga-primary hover:scale-105 transition-all duration-300 group disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <h3 className="font-serif text-2xl font-bold text-saga-primary mb-2 group-hover:text-saga-secondary transition-colors">
                {option.title}
              </h3>
              <p className="text-saga-text-dark leading-relaxed">
                {option.description}
              </p>
              <span className="font-mono text-sm bg-saga-bg px-2 py-1 rounded-md text-saga-primary">
                Suggested Format: {option.id}
              </span>
            </button>
          </motion.div>
        ))}
      </div>
    </motion.div>
  );
});

export default LoomScribesChamber;