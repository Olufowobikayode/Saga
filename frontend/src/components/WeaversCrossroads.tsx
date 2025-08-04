'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { useContentStore } from '@/store/contentStore';
import { useSession } from '@/hooks/useSession';

const contentTypes = [
  {
    id: 'Social Post',
    title: "Weave a Social Post",
    description: "Forge a platform-specific post, complete with visual prompts, to engage your audience.",
    icon: "📣"
  },
  {
    id: 'Comment',
    title: "Weave a Comment",
    description: "Craft an insightful, value-driven comment to build authority in online discussions.",
    icon: "💬"
  },
  {
    id: 'Blog Post',
    title: "Weave a Blog Post",
    description: "Inscribe a full, SEO-optimized scroll to establish yourself as a master of the topic.",
    icon: "✍️"
  }
];

/**
 * WeaversCrossroads: Displays the three main content type choices after a user
 * has selected a Content Spark.
 */
export default function WeaversCrossroads() {
  const { chooseContentType, chosenSpark } = useContentStore();
  const { sessionId, isLoading: isSessionLoading } = useSession();

  const handleContentTypeSelection = (type: 'Social Post' | 'Comment' | 'Blog Post') => {
    if (type === 'Blog Post') {
      if (isSessionLoading || !sessionId) {
        alert("Session is not yet ready. Please wait a moment.");
        return;
      }
    }
    
    if (!sessionId) {
      console.error('Session ID is required');
      return;
    }
    
    chooseContentType(type, sessionId);
  };

  if (!chosenSpark || !chosenSpark.title) {
    return <div className="text-center p-8">The chosen spark has faded. Please return and select a thread of inspiration.</div>;
  }

  return (
    <motion.div
      key="weavers-crossroads"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.5 }}
      className="p-8"
    >
      <header className="text-center mb-12">
        <h2 className="font-serif text-4xl md:text-5xl font-bold text-white">
          The Crossroads of Creation
        </h2>
        <p className="text-saga-text-dark text-lg mt-4">
          You have chosen the spark: "<span className="text-saga-secondary">{chosenSpark.title}</span>".
        </p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {contentTypes.map((type, index) => (
          <motion.div
            key={type.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 + index * 0.1 }}
          >
            <button
              onClick={() => handleContentTypeSelection(type.id as 'Social Post' | 'Comment' | 'Blog Post')}
              disabled={isSessionLoading}
              className="w-full h-full bg-saga-surface p-8 rounded-lg border border-white/10 shadow-lg text-left
                         hover:border-saga-primary hover:scale-105 transition-all duration-300 group disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <div className="text-5xl mb-4">{type.icon}</div>
              <h3 className="font-serif text-2xl font-bold text-saga-primary mb-2 group-hover:text-saga-secondary transition-colors">
                {type.title}
              </h3>
              <p className="text-saga-text-dark leading-relaxed">
                {type.description}
              </p>
            </button>
          </motion.div>
        ))}
      </div>
    </motion.div>
  );
}