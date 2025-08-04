'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { usePodStore } from '@/store/podStore';
import { useSession } from '@/hooks/useSession';

interface DesignPrompt {
  title: string;
  content: string;
}

const PackageCard = ({ title, content, sessionId, isSessionLoading }: {
  title: string;
  content: string;
  sessionId: string | null;
  isSessionLoading: boolean;
}) => {
  const { regeneratePackage, status } = usePodStore();

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(content);
    } catch (err) {
      const textArea = document.createElement('textarea');
      textArea.value = content;
      document.body.appendChild(textArea);
      textArea.select();
      document.execCommand('copy');
      document.body.removeChild(textArea);
    }
  };

  const handleRegenerate = () => {
    if (isSessionLoading || !sessionId) {
      alert("Session is not yet ready. Please wait a moment.");
      return;
    }
    regeneratePackage(sessionId);
  };

  return (
    <div className="bg-saga-card p-6 rounded-lg shadow-lg">
      <h3 className="font-serif text-xl font-bold text-saga-secondary mb-4">{title}</h3>
      <p className="text-saga-text-dark whitespace-pre-wrap font-sans text-lg">{content}</p>
      <div className="flex gap-4 mt-4">
        <button onClick={handleCopy} className="text-sm font-semibold text-saga-primary hover:text-saga-secondary">Copy</button>
        <button 
          onClick={handleRegenerate}
          disabled={status === 'loading' || isSessionLoading}
          className="text-sm font-semibold text-saga-primary hover:text-saga-secondary flex items-center disabled:opacity-50"
        >
          {status === 'loading' ? 'Regenerating...' : 'Regenerate'}
          {status !== 'loading' && <span className="ml-1">✨</span>}
        </button>
      </div>
    </div>
  );
};

export default function DesignPackageScroll() {
  const { designPackage, chosenConcept, resetAnvil, error } = usePodStore();
  const { sessionId, isLoading: isSessionLoading } = useSession();

  if (error) {
    return <div className="text-center p-8 text-red-400">{error}</div>;
  }

  if (!designPackage) {
    return <div className="text-center p-8">The prophecy is faint... No design package was found.</div>;
  }

  const { design_prompts, listing_copy } = designPackage;

  return (
    <motion.div
      key="design-package-scroll"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="max-w-7xl mx-auto px-4"
    >
      <header className="text-center mb-12">
        <h2 className="font-serif text-4xl md:text-5xl font-bold text-white">
          Design & Listing Package
        </h2>
        <p className="mt-4 text-lg text-saga-text-dark max-w-2xl mx-auto">
          The prophecy for "<span className="text-saga-secondary">{chosenConcept?.title}</span>" is complete. Wield these runes of creation and commerce.
        </p>
      </header>

      <div className="grid gap-12 lg:gap-16">
        <div className="space-y-8">
          <h3 className="font-serif text-3xl text-saga-primary text-center lg:text-left">AI Design Prompts</h3>
          {design_prompts?.map((prompt: DesignPrompt) => (
            <PackageCard key={prompt.title} title={prompt.title} content={prompt.content} sessionId={sessionId} isSessionLoading={isSessionLoading} />
          ))}
        </div>

        <div className="space-y-8">
          <h3 className="font-serif text-3xl text-saga-primary text-center lg:text-left">E-commerce Listing Copy</h3>
          {listing_copy?.product_title && <PackageCard title={listing_copy.product_title.title} content={listing_copy.product_title.content} sessionId={sessionId} isSessionLoading={isSessionLoading} />}
          {listing_copy?.product_description && <PackageCard title={listing_copy.product_description.title} content={listing_copy.product_description.content} sessionId={sessionId} isSessionLoading={isSessionLoading} />}
          {listing_copy?.product_tags && <PackageCard title={listing_copy.product_tags.title} content={listing_copy.product_tags.content} sessionId={sessionId} isSessionLoading={isSessionLoading} />}
        </div>
      </div>

      <div className="text-center mt-16">
        <button 
          onClick={resetAnvil}
          className="font-serif text-lg text-saga-text-dark hover:text-saga-primary transition-colors"
        >
          ← Return to the Hall of Concepts
        </button>
      </div>
    </motion.div>
  );
}