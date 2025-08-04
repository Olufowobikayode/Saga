'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { useMarketingStore } from '@/store/marketingStore';

const assetTypes = [
  {
    id: 'Ad Copy',
    title: "Ad Copy",
    description: "Forge persuasive copy for social media and search engine ads.",
    icon: "🎯"
  },
  {
    id: 'Affiliate Review',
    title: "Affiliate Review",
    description: "Produce authentic, trustworthy reviews to promote affiliate products.",
    icon: "⭐"
  },
  {
    id: 'Affiliate Copy',
    title: "Affiliate Copy",
    description: "Craft compelling messages for your partners to share.",
    icon: "🤝"
  },
  {
    id: 'Funnel Page',
    title: "Funnel Page",
    description: "Generate the complete HTML for a high-converting funnel page.",
    icon: "🌊"
  },
  {
    id: 'Landing Page',
    title: "Landing Page",
    description: "Create the full HTML for a beautiful, persuasive landing page.",
    icon: "🏠"
  }
];

export default function HallOfAngles() {
  const { anglesResult, chooseAssetType } = useMarketingStore();

  if (!anglesResult?.marketing_angles || anglesResult.marketing_angles.length === 0) {
    return (
      <div className="text-center py-12">
        <h2 className="font-serif text-3xl text-red-400 mb-4">The Forge is Silent</h2>
        <p className="text-saga-text-dark">Saga could not divine any strategic angles for the provided artifact. Please return to the Anvil and try a different description or target audience.</p>
      </div>
    );
  }

  return (
    <motion.div
      key="hall-of-angles"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
    >
      <header className="text-center mb-12">
        <h2 className="font-serif text-4xl md:text-5xl font-bold text-white">
          Hall of Angles
        </h2>
        <p className="mt-4 text-lg text-saga-text-dark">
          The core strategies have been forged. Now, choose the form your weapon shall take.
        </p>
      </header>
      
      <div className="mb-8">
        <div className="grid gap-4">
          {anglesResult.marketing_angles.map((angle) => (
            <div key={angle.angle_id} className="bg-saga-bg p-4 rounded-lg border border-saga-surface">
              <h3 className="font-semibold text-lg text-saga-primary">{angle.title}</h3>
              <p className="text-sm text-saga-text-dark">{angle.description}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {assetTypes.map((asset, index) => (
          <motion.div
            key={asset.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: index * 0.1 }}
          >
            <button
              onClick={() => chooseAssetType(asset.id)}
              className="w-full h-full bg-saga-surface p-6 rounded-lg border border-white/10 shadow-lg text-left
                         hover:border-saga-primary hover:scale-105 transition-all duration-300"
            >
              <div className="text-4xl mb-4">{asset.icon}</div>
              <h3 className="font-serif text-2xl font-bold text-saga-secondary mb-2">
                {asset.title}
              </h3>
              <p className="text-saga-text-dark leading-relaxed">
                {asset.description}
              </p>
            </button>
          </motion.div>
        ))}
      </div>
    </motion.div>
  );
}