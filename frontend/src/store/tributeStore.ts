import { create } from 'zustand';
import { persist } from 'zustand/middleware';

const TEN_MINUTES_IN_MS = 10 * 60 * 1000;

interface TributeState {
  ritualCount: number;
  lastGrandTributeTimestamp: number;
  recordRitual: () => void;
  shouldShowGrandTribute: () => boolean;
  resetGrandTribute: () => void;
}

export const useTributeStore = create<TributeState>()(
  persist(
    (set, get) => ({
      ritualCount: 0,
      lastGrandTributeTimestamp: 0,
      recordRitual: () => {
        set(state => ({ ritualCount: state.ritualCount + 1 }));
      },
      shouldShowGrandTribute: () => {
        const now = Date.now();
        const { ritualCount, lastGrandTributeTimestamp } = get();
        const timeSinceLast = now - lastGrandTributeTimestamp;
        
        return ritualCount >= 3 || timeSinceLast > TEN_MINUTES_IN_MS;
      },
      resetGrandTribute: () => {
        set({ ritualCount: 0, lastGrandTributeTimestamp: Date.now() });
      },
    }),
    {
      name: 'saga-tribute-ledger',
    }
  )
);
import { persist } from 'zustand/middleware';

const TEN_MINUTES_IN_MS = 10 * 60 * 1000;

interface TributeState {
  ritualCount: number;
  lastGrandTributeTimestamp: number;
  recordRitual: () => void;
  shouldShowGrandTribute: () => boolean;
  resetGrandTribute: () => void;
}

export const useTributeStore = create<TributeState>()(
  persist(
    (set, get) => ({
      ritualCount: 0,
      lastGrandTributeTimestamp: 0,
      recordRitual: () => {
        set(state => ({ ritualCount: state.ritualCount + 1 }));
      },
      shouldShowGrandTribute: () => {
        const now = Date.now();
        const { ritualCount, lastGrandTributeTimestamp } = get();
        const timeSinceLast = now - lastGrandTributeTimestamp;
        
        // If this is the first time (timestamp is 0), don't show grand tribute
        if (lastGrandTributeTimestamp === 0) {
          return false;
        }
        
        return ritualCount >= 3 || timeSinceLast > TEN_MINUTES_IN_MS;
      },
        const now = Date.now();
        const { ritualCount, lastGrandTributeTimestamp } = get();
        const timeSinceLast = now - lastGrandTributeTimestamp;
        
        return ritualCount >= 3 || timeSinceLast > TEN_MINUTES_IN_MS;
      },
      resetGrandTribute: () => {
        set({ ritualCount: 0, lastGrandTributeTimestamp: Date.now() });
      },
    }),
    {
      name: 'saga-tribute-ledger',
    }
  )
);
import { persist } from 'zustand/middleware';

const TEN_MINUTES_IN_MS = 10 * 60 * 1000;

interface TributeState {
  ritualCount: number;
  lastGrandTributeTimestamp: number;
  recordRitual: () => void;
  shouldShowGrandTribute: () => boolean;
  resetGrandTribute: () => void;
}

export const useTributeStore = create<TributeState>()(
  persist(
    (set, get) => ({
      ritualCount: 0,
      lastGrandTributeTimestamp: 0,
      recordRitual: () => {
        set(state => ({ ritualCount: state.ritualCount + 1 }));
      },
      shouldShowGrandTribute: () => {
        const now = Date.now();
        const { ritualCount, lastGrandTributeTimestamp } = get();
        const timeSinceLast = now - lastGrandTributeTimestamp;
import { create } from 'zustand';
import { persist } from 'zustand/middleware';

const TEN_MINUTES_IN_MS = 10 * 60 * 1000;

interface TributeState {
  ritualCount: number;
  lastGrandTributeTimestamp: number;
  recordRitual: () => void;
  shouldShowGrandTribute: () => boolean;
  resetGrandTribute: () => void;
}

export const useTributeStore = create<TributeState>()(
  persist(
    (set, get) => ({
      ritualCount: 0,
      lastGrandTributeTimestamp: 0,
      recordRitual: () => {
        set(state => ({ ritualCount: state.ritualCount + 1 }));
      },
      shouldShowGrandTribute: () => {
        const now = Date.now();
        const { ritualCount, lastGrandTributeTimestamp } = get();
        const timeSinceLast = now - lastGrandTributeTimestamp;
        
        return ritualCount >= 3 || timeSinceLast > TEN_MINUTES_IN_MS;
      },
      resetGrandTribute: () => {
        set({ ritualCount: 0, lastGrandTributeTimestamp: Date.now() });
      },
    }),
    {
      name: 'saga-tribute-ledger',
    }
  )
);
        return ritualCount >= 3 || timeSinceLast > TEN_MINUTES_IN_MS;
      },
      resetGrandTribute: () => {
        set({ ritualCount: 0, lastGrandTributeTimestamp: Date.now() });
      },
    }),
    {
      name: 'saga-tribute-ledger',
    }
  )
);
  ritualCount: number;
  lastGrandTributeTimestamp: number;
  resetGrandTribute: () => void;
      ritualCount: 0,
      lastGrandTributeTimestamp: 0,
      ritualCount: 0,
      lastGrandTributeTimestamp: 0,
create<TributeState>()()
recordRitual: () => {
        set(state => ({ ritualCount: state.ritualCount + 1 }));
      },
    (set, get) => ({
      ritualCount: 0,
      },
shouldShowGrandTribute: () => {
        const now = Date.now();
        const { ritualCount, lastGrandTributeTimestamp } = get();
        const timeSinceLast = now - lastGrandTributeTimestamp;
        
        return ritualCount >= 3 || timeSinceLast > TEN_MINUTES_IN_MS;
      },
      // This rite is called every time a ritual begins
        set(state => ({ ritualCount: state.ritualCount + 1 }));
      shouldShowGrandTribute: () => {
        const { ritualCount, lastGrandTributeTimestamp } = get();
        const timeSinceLast = now - lastGrandTributeTimestamp;
        const timeSinceLast = now - lastGrandTributeTimestamp;
        
        return ritualCount >= 3 || timeSinceLast > TEN_MINUTES_IN_MS;

      shouldShowGrandTribute: () => {
        const now = Date.now();
        const { ritualCount, lastGrandTributeTimestamp } = get();
        const timeSinceLast = now - lastGrandTributeTimestamp;
        
        return ritualCount >= 3 || timeSinceLast > TEN_MINUTES_IN_MS;
      },
      shouldShowGrandTribute: () => {
        const timeSinceLast = Date.now() - lastGrandTributeTimestamp;
      shouldShowGrandTribute: () => {
        const now = Date.now();
        const { ritualCount, lastGrandTributeTimestamp } = get();
        const timeSinceLast = now - lastGrandTributeTimestamp;
        // Logic: Show the interstitial ad if it's the 3rd ritual OR 10 minutes have passed.
        if (ritualCount >= 3 || timeSinceLast > TEN_MINUTES_IN_MS) {
        }
        // Logic: Show the interstitial ad if it's the 3rd ritual OR 10 minutes have passed.
        if (ritualCount >= 3 || timeSinceLast > TEN_MINUTES_IN_MS) {
          return true;
      shouldShowGrandTribute: () => {
        const now = Date.now();
        const { ritualCount, lastGrandTributeTimestamp } = get();
        const timeSinceLast = now - lastGrandTributeTimestamp;
        
        return ritualCount >= 3 || timeSinceLast > TEN_MINUTES_IN_MS;
        return false;
      },

      resetGrandTribute: () => {
        set({ ritualCount: 0, lastGrandTributeTimestamp: Date.now() });
      },
    }),
    {
      name: 'saga-tribute-ledger', // The name of the item in localStorage.
    }
  )
);