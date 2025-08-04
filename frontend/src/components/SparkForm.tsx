'use client';

import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useContentStore } from '@/store/contentStore';
import { useSession } from '@/hooks/useSession';
import InputRune from './InputRune';
import SagaButton from './SagaButton';

/**
 * SparkForm: The component where a user inputs or confirms the topic
 * for which Saga will generate "Content Sparks".
 */
export default function SparkForm() {
  const { tacticalInterest, generateSparks, status } = useContentStore();
  const { sessionId, isLoading: isSessionLoading } = useSession();
  const [topic, setTopic] = useState('');
  const isLoading = status === 'weaving_sparks';

  useEffect(() => {
    if (tacticalInterest) {
      setTopic(tacticalInterest);
    }
  }, [tacticalInterest]);

  const handleSubmit = () => {
    if (!topic.trim()) {
      alert("The Weaver requires a topic to find the threads of inspiration.");
      return;
    }
    if (isSessionLoading || !sessionId) {
      alert("Session is not yet ready. Please wait a moment.");
      return;
    }
    generateSparks(sessionId, topic);
  };

  return (
    <motion.div
      key="spark-form"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.5 }}
    >
      <div className="bg-saga-surface p-8 md:p-12 rounded-lg border border-white/10 shadow-lg">
        <header className="text-center border-b border-saga-primary/20 pb-6 mb-8">
          <h2 className="font-serif text-3xl text-saga-primary">The Seed of Wisdom</h2>
          <p className="text-saga-text-dark mt-2">
            Confirm or refine the topic for which Saga shall divine content ideas.
          </p>
        </header>

        <form 
          onSubmit={(e: React.FormEvent<HTMLFormElement>) => { e.preventDefault(); handleSubmit(); }}
        >
          <InputRune
            id="topic"
            name="topic"
            label="Content Topic"
            placeholder="Enter the core topic for your content..."
            value={topic}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) => setTopic(e.target.value)}
          />

          <div className="pt-4 text-center">
            <SagaButton 
              type="submit"
              className="py-3 px-8 text-lg"
              disabled={isLoading || isSessionLoading}
            >
              {isSessionLoading ? "Awaiting Session..." : (isLoading ? "Observing Ritual..." : "Generate Content Sparks")}
            </SagaButton>
          </div>
        </form>
      </div>
    </motion.div>
  );
}