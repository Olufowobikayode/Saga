'use client';

import React from 'react';
import { AnimatePresence } from 'framer-motion';
import { useCommerceStore } from '@/store/commerceStore';
import CommerceInputForm from './CommerceInputForm';
import CommerceProphecyScroll from './CommerceProphecyScroll';
import HallOfScales from './HallOfScales';
import CommerceCrossroads from './CommerceCrossroads';
import RitualScreen from './RitualScreen';

/**
 * LedgerManager component that handles different stages of the commerce flow.
 * It reads the status from the commerceStore and renders the appropriate UI.
 * Ritual completion acknowledged - state transitions handled by store.
 */
export default function LedgerManager() {
  const status = useCommerceStore((state) => state.status);
  const ritualPromise = useCommerceStore((state) => state.ritualPromise);

  const handleRitualComplete = () => {
    console.log("LedgerManager acknowledges ritual completion.");
  };

  const renderCurrentStage = () => {
    switch (status) {
      case 'performing_entry_rite':
      case 'performing_choice_rite':
      case 'forging_prophecy':
        return ritualPromise ? (
          <RitualScreen
            key={`ledger-ritual-${status}`}
            ritualPromise={ritualPromise}
            onRitualComplete={handleRitualComplete}
          />
        ) : (
          <div className="text-center p-8">Preparing ritual...</div>
        );
      case 'crossroads':
        return <CommerceCrossroads />;
      case 'awaiting_audit_type':
        return <HallOfScrutiny />;
      case 'awaiting_arbitrage_mode':
        return <HallOfScales />;
      case 'awaiting_commerce_input':
        return <CommerceInputForm />;
      case 'prophecy_revealed':
        return <CommerceProphecyScroll />;
      default:
        return <div className="text-center p-8">Opening the Merchant's Ledger...</div>;
    }
  };

  return (
    <div>
      <AnimatePresence mode="wait">
        {renderCurrentStage()}
      </AnimatePresence>
    </div>
  );
}