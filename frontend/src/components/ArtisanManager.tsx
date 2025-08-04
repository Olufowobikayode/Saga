'use client';

import React from 'react';
import { usePodStore } from '@/store/podStore';
import { AnimatePresence, motion } from 'framer-motion';
import RitualScreen from './RitualScreen';
import StyleChamber from './StyleChamber';
import HallOfConcepts from './HallOfConcepts';
import DesignPackageScroll from './DesignPackageScroll';

/**
 * ArtisanManager: The master controller for the entire Print-on-Demand workflow.
 * It reads the status from the podStore and renders the appropriate UI.
 */
const ArtisanManager: React.FC = () => {
  const handleRitualComplete = React.useCallback(() => {
    console.log("ArtisanManager acknowledges ritual completion.");
    // The store manages its own state transitions upon promise resolution.
  }, []);

  const status = usePodStore((state) => state.status);
  const ritualPromise = usePodStore((state) => state.ritualPromise);

  const renderCurrentStage = () => {
    switch (status) {
      // Phase 1: The Opportunity Hunt
      case 'awaiting_style':
        return <StyleChamber />;
      
      case 'concepts_revealed':
        return <HallOfConcepts />;

      // Phase 2: The Design Package
      case 'package_revealed':
        return <DesignPackageScroll />;

      case 'hunting_opportunities':
      case 'forging_package':
        return ritualPromise ? (
          <RitualScreen
            key={`artisan-ritual-${status}`}
            ritualPromise={ritualPromise}
            onRitualComplete={handleRitualComplete}
          />
        ) : (
          <div className="text-center p-8">Preparing ritual...</div>
        );

      // Default/Idle State
      default:
        return <div className="text-center p-8">Preparing the Artisan's Anvil...</div>;
    }
  };

  return (
    <div>
      <AnimatePresence mode="wait">
        <motion.div 
          key={status}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.3 }}
        >
          {renderCurrentStage()}
        </motion.div>
      </AnimatePresence>
    </div>
  );
};

export default ArtisanManager;