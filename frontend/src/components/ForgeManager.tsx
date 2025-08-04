import React, { useEffect, useMemo, useCallback } from 'react';
import { useMarketingStore } from '@/store/marketingStore';
import { AnimatePresence } from 'framer-motion';
import RitualScreen from './RitualScreen';
import AnvilForm from './AnvilForm';
import HallOfAngles from './HallOfAngles';
import ScribesChamber from './ScribesChamber';
import PlatformChamber from './PlatformChamber';
import TextPlatformChamber from './TextPlatformChamber';
import FinalScroll from './FinalScroll';
import PromptUnveiled from './PromptUnveiled';
import ScrollUnfurled from './ScrollUnfurled';

/**
 * ForgeManager: The master controller for the entire Skald's Forge workflow.
 * It reads the status from the marketingStore and renders the appropriate UI.
 */
export default function ForgeManager() {
  const { 
    status,
    invokeForge,
    unveiledPrompt,
    unfurledScroll,
    returnToScroll,
    ritualPromise
  } = useMarketingStore();

  const handleRitualComplete = useCallback(() => {
    console.log("ForgeManager acknowledges ritual completion.");
  }, []);

  const platformDetails = useMemo(() => 
    unveiledPrompt?.type === 'Image' 
      ? { name: 'Midjourney', url: 'https://www.midjourney.com/', instructions: 'Copy the prompt below and paste it into the Midjourney Discord bot.' }
      : { name: 'RunwayML', url: 'https://runwayml.com/', instructions: 'Copy the prompt below and use it in a text-to-video generator.' }, 
    [unveiledPrompt?.type]);

  useEffect(() => {
    if (status === 'idle') {
      invokeForge();
    }
  }, [status, invokeForge]);

  const renderCurrentStage = () => {
    switch (status) {
      case 'awaiting_anvil':
        return <AnvilForm />;
      case 'angles_revealed':
        return <HallOfAngles />;
      case 'awaiting_platform_html':
        return <PlatformChamber />;
      case 'awaiting_scribe':
        return <ScribesChamber />;
      case 'awaiting_platform_text':
        return <TextPlatformChamber />;
      case 'asset_revealed':
        return <FinalScroll />;
        
      case 'scroll_unfurled':
        if (!unfurledScroll) return <div className="text-center p-8">Error: The scroll content was lost.</div>;
        return (
            <ScrollUnfurled 
                title={unfurledScroll.title}
                content={unfurledScroll.content}
                onBack={returnToScroll}
            />
        );

      case 'prompt_unveiled':
        if (!unveiledPrompt) return <div className="text-center p-8">Error: The prompt was lost in the ether.</div>;
        return (
          <PromptUnveiled
            promptType={unveiledPrompt.type}
            promptTitle={unveiledPrompt.title}
            promptContent={unveiledPrompt.content}
            platformName={platformDetails.name}
            platformUrl={platformDetails.url}
            instructions={platformDetails.instructions}
            onBack={returnToScroll}
          />
        );

      case 'forging_angles':
      case 'forging_asset':
        return (
          <RitualScreen
            key={`forge-ritual-${status}`}
            ritualPromise={ritualPromise}
            onRitualComplete={handleRitualComplete}
          />
        );
      
      default:
        return <div className="text-center p-8">Preparing the Forge...</div>;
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