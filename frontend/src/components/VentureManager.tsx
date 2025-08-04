'use client';

import React, { useEffect, useCallback } from 'react';
import { AnimatePresence } from 'framer-motion';
import { useVentureStore } from '@/store/ventureStore';
import RitualScreen from './RitualScreen';
import RefinementChamber from './RefinementChamber';
import HallOfVisions from './HallOfVisions';
import BlueprintScroll from './BlueprintScroll';
import HallOfVisionsSkeleton from './skeletons/HallOfVisionsSkeleton';
import BlueprintScrollSkeleton from './skeletons/BlueprintScrollSkeleton';

/**
 * VentureManager: The master controller for the entire New Ventures workflow.
 */
export default function VentureManager() {
  const { status, visionsResult, blueprint, enterSpire, ritualPromise } = useVentureStore();

  const handleRitualComplete = useCallback(() => {
    console.log("VentureManager acknowledges ritual completion.");
  }, []);

  useEffect(() => {
    if (status === 'idle') {
      enterSpire();
    }
  }, [status, enterSpire]);

  const renderCurrentStage = useCallback(() => {
    switch (status) {
      case 'awaiting_refinement':
        return <RefinementChamber />;

      case 'questing_for_visions':
      case 'forging_blueprint':
        return (
          <RitualScreen
            key={`venture-ritual-${status}`}
            ritualPromise={ritualPromise}
            onRitualComplete={handleRitualComplete}
          />
        );

      case 'visions_revealed':
        return visionsResult ? <HallOfVisions /> : <HallOfVisionsSkeleton />;

      case 'blueprint_revealed':
        return blueprint ? <BlueprintScroll /> : <BlueprintScrollSkeleton />;

      default:
        return <div className="text-center p-8">Ascending the Seer's Spire...</div>;
    }
  }, [status, handleRitualComplete, visionsResult, blueprint, ritualPromise]);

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