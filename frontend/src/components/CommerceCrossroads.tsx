'use client';
import React, { useCallback } from 'react';
import { motion } from 'framer-motion';
import { useCommerceStore, CommerceProphecyType } from '@/store/commerceStore';

const ANIMATION_DELAY_MULTIPLIER = 0.1;
const ANIMATION_DURATION = 0.5;

// SAGA UI: Defining the data for the four great prophecy cards.
const prophecyOptions: Array<{
  id: CommerceProphecyType;
  title: string;
  description: string;
  icon: string;
}> = [
  {
    id: 'Commerce Audit' as CommerceProphecyType,
    title: "Commerce Audit",
    description: "Receive a divine audit of your store, accounts, or predict future outcomes based on your data.",
    icon: "📊"
  },
  {
    id: 'Product Route' as CommerceProphecyType,
    title: "Product Route",
    description: "Let Saga divine a high-profit-margin product and reveal its complete route to market.",
    icon: "🗺️"
  },
  {
    id: 'Arbitrage Paths' as CommerceProphecyType,
    title: "Arbitrage Paths",
    description: "Unveil the hidden paths of profit. Discover opportunities to buy low and sell high across realms.",
    icon: "⚖️"
  },
  {
    id: 'Social Selling Saga' as CommerceProphecyType,
    title: "Social Selling Saga",
    description: "Forge a complete battle plan for selling a product on social media, based on your profit goals.",
    icon: "📱"
  }
];

/**
 * CommerceCrossroads: Displays the four main prophecy types for the user to choose from.
 * Each choice will invoke a sacred ritual.
 */
export default function CommerceCrossroads() {
  const chooseProphecy = useCommerceStore((state) => state.chooseProphecy);

  const handleProphecyChoice = useCallback((prophecyId: CommerceProphecyType) => {
    chooseProphecy(prophecyId);
  }, [chooseProphecy]);

  return (
    <motion.div
      className="max-w-6xl mx-auto px-4 py-12"
      key="commerce-crossroads"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: ANIMATION_DURATION }}
    >
      <header className="text-center mb-12">
        <h2 className="font-serif text-4xl font-bold text-white">
          Choose Your Prophecy
        </h2>
        <p className="mt-4 text-lg text-saga-text-dark">
          Select the commercial wisdom you seek from the Ledger. Each choice begins a new ritual.
        </p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {prophecyOptions.map((option, index) => (
          <motion.div
            key={option.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: ANIMATION_DURATION, delay: ANIMATION_DELAY_MULTIPLIER * index }}
          >
            <button
              onClick={() => handleProphecyChoice(option.id)}
              className="w-full h-full bg-saga-surface p-8 rounded-lg border border-white/10 shadow-lg text-left
                         hover:border-saga-primary hover:scale-105 transition-all duration-300 group"
            >
              <div className="text-5xl mb-4">{option.icon}</div>
              <h3 className="font-serif text-2xl font-bold text-saga-primary mb-2 group-hover:text-saga-secondary transition-colors">
                {option.title}
              </h3>
              <p className="text-saga-text-dark leading-relaxed">
                {option.description}
              </p>
            </button>
          </motion.div>
        ))}
      </div>
    </motion.div>
  );
}