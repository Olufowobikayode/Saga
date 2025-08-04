'use client';

import React, { useEffect } from 'react';
import { useVentureStore } from '@/store/ventureStore';
import { AnimatePresence } from 'framer-motion';
import RitualScreen from './RitualScreen';
import HallOfVisions from './HallOfVisions';
import RefinementChamber from './RefinementChamber';
import BlueprintScroll from './BlueprintScroll';

/**
 * SeerManager: The master controller for the entire New Ventures workflow.
 */
export default function SeerManager() {
  const { status, enterSpire } = useVentureStore();

  // When the manager first appears, it invokes the entry rite.
  useEffect(() => {
    if (status === 'idle') {
      enterSpire();
    }
  }, [status, enterSpire]);

  // This function will decide which component to show based on the prophecy's stage.
  const renderCurrentStage = () => {
    switch (status) {
      case 'seeking_blueprint':
        return <RitualScreen />;
      case 'awaiting_refinement':
        return <RefinementChamber />;
      case 'questing_for_visions':
        return <RitualScreen />;
      case 'visions_revealed':
        return <HallOfVisions />;
      case 'blueprint_revealed':
        return <BlueprintScroll />;
      default:
        return <div className="text-center p-8">Preparing the Seer's Spire...</div>;
    }
  };

  return (
    <div>
      <AnimatePresence mode="wait">
        <div key={status}>
          {renderCurrentStage()}
        </div>
      </AnimatePresence>
    </div>
  );
}