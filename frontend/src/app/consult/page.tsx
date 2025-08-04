'use client';

import React, { useEffect } from 'react';
import AltarManager from '@/components/AltarManager';
import { useSagaStore } from '@/store/sagaStore';

export default function ConsultPage() {
  const beginGrandRitual = useSagaStore((state) => state.beginGrandRitual);
  const status = useSagaStore((state) => state.status);

  useEffect(() => {
    if (status === 'idle') {
      beginGrandRitual();
    }
  }, [status, beginGrandRitual]);

  return (
    <div className="bg-cosmic-gradient min-h-screen py-12 md:py-20 px-4">
      <div className="max-w-3xl mx-auto">
        <AltarManager />
      </div>
    </div>
  );
}