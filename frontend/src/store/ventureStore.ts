import { create } from 'zustand';

// Type definitions
type VentureStatus = 'idle' | 'awaiting_refinement' | 'questing_for_visions' | 'visions_revealed' | 'forging_blueprint' | 'blueprint_revealed';
interface Vision { prophecy_id: string; title: string; one_line_pitch: string; business_model: string; evidence_tag: string; }
interface Blueprint { [key: string]: any; }
interface VentureBrief { business_model?: string; primary_strength?: string; investment_level?: string; }
interface SagaBriefContext {
  interest: string;
  subNiche?: string;
  toneText?: string;
  toneUrl?: string;
  targetCountry?: string;
}

interface VentureState {
  status: VentureStatus;
  error: string | null;
  ritualPromise: Promise<any> | null;
  sagaBrief: SagaBriefContext | null;
  visionsResult: { visions: Vision[] } & any | null;
  chosenVision: Vision | null;
  blueprint: Blueprint | null;
  enterSpire: (context: SagaBriefContext) => void;
  beginQuest: (ventureBrief: VentureBrief, sessionId: string) => void;
  chooseVision: (visionId: string, sessionId: string) => void;
  regenerateBlueprint: (sessionId: string) => void;
  returnToVisions: () => void;
}

const API_BASE_URL = process.env.NEXT_PUBLIC_SAGA_API_URL;

// Polling Helper
const pollProphecy = (taskId: string, onComplete: (result: any) => void, onError: (error: any) => void) => {
  if (!API_BASE_URL) {
    onError({ error: "API base URL is not configured" });
    return () => {};
  }
  
  const interval = setInterval(async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/prophesy/status/${taskId}`);
      if (!res.ok) throw new Error("Failed to get prophecy status.");
      const data = await res.json();
      if (data.status === 'SUCCESS') {
        clearInterval(interval);
        if (data.result?.error) onError(data.result);
        else onComplete(data.result);
      } else if (data.status === 'FAILURE') {
        clearInterval(interval);
        onError(data.result || { error: "Prophecy failed without a reason." });
      }
    } catch (err) {
      clearInterval(interval);
      onError({ error: "Network error while checking prophecy status.", details: err });
    }
  }, 4000);
  return () => clearInterval(interval);
};

export const useVentureStore = create<VentureState>((set, get) => ({
  status: 'idle',
  error: null,
  ritualPromise: null,
  sagaBrief: null,
  visionsResult: null,
  chosenVision: null,
  blueprint: null,

  enterSpire: (context: SagaBriefContext) => {
    set({ status: 'awaiting_refinement', sagaBrief: context });
  },

  beginQuest: (ventureBrief, sessionId) => {
    if (!sessionId) return set({ error: "Session ID missing." });
    if (!API_BASE_URL) return set({ error: "API base URL is not configured." });
    
    const brief = get().sagaBrief;
    if (!brief) return set({ error: "Saga context is missing." });
    
    set({ status: 'questing_for_visions', error: null });

    const promise = new Promise(async (resolve, reject) => {
        try {
            const res = await fetch(`${API_BASE_URL}/prophesy/new-venture-visions`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                  session_id: sessionId,
                  interest: brief.interest,
                  sub_niche: brief.subNiche,
                  user_content_text: brief.toneText,
                  user_content_url: brief.toneUrl,
                  target_country_name: brief.targetCountry,
                  venture_brief: ventureBrief
                }),
            });
            if (!res.ok) {
                const err = await res.json();
                throw new Error(err.detail);
            }
            const { task_id } = await res.json();
      
            pollProphecy(task_id,
              (result) => {
                set({ status: 'visions_revealed', visionsResult: result });
                resolve(result);
              },
              (error) => {
                const errorMessage = error.details || error.error;
                set({ status: 'awaiting_refinement', error: errorMessage });
                reject(new Error(errorMessage));
              }
            );
        } catch (err: any) {
            set({ status: 'awaiting_refinement', error: err.message });
            reject(err);
        }
    });
    set({ ritualPromise: promise });
  },

  chooseVision: (visionId, sessionId) => {
    if (!sessionId) return set({ error: "Session ID missing." });
    if (!API_BASE_URL) return set({ error: "API base URL is not configured." });

    const { visionsResult } = get();
    const chosenVision = visionsResult?.visions.find(v => v.prophecy_id === visionId) || null;
    if (!visionsResult || !chosenVision) return set({ error: "Session is missing critical context." });
    
    set({ status: 'forging_blueprint', error: null, chosenVision });

    const promise = new Promise(async (resolve, reject) => {
        try {
            const res = await fetch(`${API_BASE_URL}/prophesy/new-venture-blueprint`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    session_id: sessionId,
                    chosen_vision: chosenVision,
                    retrieved_histories: visionsResult.retrieved_histories,
                    user_tone_instruction: visionsResult.user_tone_instruction,
                    country_name: visionsResult.country_name,
                }),
            });
            if (!res.ok) {
                const err = await res.json();
                throw new Error(err.detail);
            }
            const { task_id } = await res.json();
      
            pollProphecy(task_id,
              (result) => {
                set({ status: 'blueprint_revealed', blueprint: result });
                resolve(result);
              },
              (error) => {
                const errorMessage = error.details || error.error;
                set({ status: 'visions_revealed', error: errorMessage });
                reject(new Error(errorMessage));
              }
            );
        } catch (err: any) {
            set({ status: 'visions_revealed', error: err.message });
            reject(err);
        }
    });
    set({ ritualPromise: promise });
  },

  regenerateBlueprint: (sessionId) => {
    const { chosenVision } = get();
    if (chosenVision) {
      get().chooseVision(chosenVision.prophecy_id, sessionId);
    }
  },

  returnToVisions: () => {
    set({ status: 'visions_revealed', blueprint: null, chosenVision: null, error: null });
  },
}));

// Type definitions
type VentureStatus = 'idle' | 'awaiting_refinement' | 'questing_for_visions' | 'visions_revealed' | 'forging_blueprint' | 'blueprint_revealed';
interface Vision { prophecy_id: string; title: string; one_line_pitch: string; business_model: string; evidence_tag: string; }
interface Blueprint { [key: string]: any; }
interface VentureBrief { business_model?: string; primary_strength?: string; investment_level?: string; }
interface SagaBriefContext {
  interest: string;
  subNiche?: string;
  toneText?: string;
  toneUrl?: string;
  targetCountry?: string;
}

interface VentureState {
  status: VentureStatus;
  error: string | null;
  ritualPromise: Promise<any> | null;
  sagaBrief: SagaBriefContext | null;
  visionsResult: { visions: Vision[] } & any | null;
  chosenVision: Vision | null;
  blueprint: Blueprint | null;
  enterSpire: (context: SagaBriefContext) => void;
  beginQuest: (ventureBrief: VentureBrief, sessionId: string) => void;
  chooseVision: (visionId: string, sessionId: string) => void;
  regenerateBlueprint: (sessionId: string) => void;
  returnToVisions: () => void;
}

const API_BASE_URL = process.env.NEXT_PUBLIC_SAGA_API_URL;

// Polling Helper
const pollProphecy = (taskId: string, onComplete: (result: any) => void, onError: (error: any) => void) => {
  if (!API_BASE_URL) {
    onError({ error: "API base URL is not configured" });
    return () => {};
  }
  
  const interval = setInterval(async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/prophesy/status/${taskId}`);
      if (!res.ok) throw new Error("Failed to get prophecy status.");
      const data = await res.json();
      if (data.status === 'SUCCESS') {
  return () => clearInterval(interval);
};
        if (data.result?.error) onError(data.result);
      } else if (data.status === 'FAILURE') {
        onError(data.result || { error: "Prophecy failed without a reason." });
      }
    } catch (err) {
      clearInterval(interval);
      onError({ error: "Network error while checking prophecy status.", details: err });
    }
  }, 4000);
  return () => clearInterval(interval);

export const useVentureStore = create<VentureState>((set, get) => ({
  status: 'idle',
  error: null,
  ritualPromise: null,
  sagaBrief: null,
  visionsResult: null,
  chosenVision: null,
  blueprint: null,

  enterSpire: (context: SagaBriefContext) => {
    set({ status: 'awaiting_refinement', sagaBrief: context });
  },

  beginQuest: (ventureBrief, sessionId) => {
    if (!sessionId) return set({ error: "Session ID missing." });
    if (!API_BASE_URL) return set({ error: "API base URL is not configured." });
    
    const brief = get().sagaBrief;
    if (!brief) return set({ error: "Saga context is missing." });
    
    set({ status: 'questing_for_visions', error: null });

    const promise = new Promise(async (resolve, reject) => {
        try {
            const res = await fetch(`${API_BASE_URL}/prophesy/new-venture-visions`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                  session_id: sessionId,
                  interest: brief.interest,
                  sub_niche: brief.subNiche,
                  user_content_text: brief.toneText,
    const promise = new Promise(async (resolve, reject) => {
        try {
            const res = await fetch(`${API_BASE_URL}/prophesy/new-venture-visions`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                  session_id: sessionId,
                  interest: brief.interest,
                  sub_niche: brief.subNiche,
                  user_content_text: brief.toneText,
                  user_content_url: brief.toneUrl,
                  target_country_name: brief.targetCountry,
                  venture_brief: ventureBrief
                }),
            });
            if (!res.ok) {
                const err = await res.json();
                throw new Error(err.detail);
            }
            const { task_id } = await res.json();
      
            pollProphecy(task_id,
              (result) => {
                set({ status: 'visions_revealed', visionsResult: result });
                resolve(result);
              },
              (error) => {
                const errorMessage = error.details || error.error;
                set({ status: 'awaiting_refinement', error: errorMessage });
                reject(new Error(errorMessage));
              }
            );
        } catch (err: any) {
            set({ status: 'awaiting_refinement', error: err.message });
            reject(err);
        }
    });
    set({ ritualPromise: promise });
                  target_country_name: brief.targetCountry,
                  venture_brief: ventureBrief
                }),
            });
            if (!res.ok) {
                const err = await res.json();
                throw new Error(err.detail);
            }
            const { task_id } = await res.json();
      
            pollProphecy(task_id,
              (result) => {
                set({ status: 'visions_revealed', visionsResult: result });
                resolve(result);
              },
              (error) => {
                const errorMessage = error.details || error.error;
                set({ status: 'awaiting_refinement', error: errorMessage });
                reject(new Error(errorMessage));
              }
            );
        } catch (err: any) {
            set({ status: 'awaiting_refinement', error: err.message });
            reject(err);
        }
    });
  },

  chooseVision: (visionId, sessionId) => {
    if (!sessionId) return set({ error: "Session ID missing." });
  chooseVision: (visionId, sessionId) => {
    if (!sessionId) return set({ error: "Session ID missing." });
    if (!API_BASE_URL) return set({ error: "API base URL is not configured." });

    const { visionsResult } = get();
    const chosenVision = visionsResult?.visions.find(v => v.prophecy_id === visionId) || null;
    if (!visionsResult || !chosenVision) return set({ error: "Session is missing critical context." });

    const { visionsResult } = get();
    const chosenVision = visionsResult?.visions.find(v => v.prophecy_id === visionId) || null;
    if (!visionsResult || !chosenVision) return set({ error: "Session is missing critical context." });
    
    set({ status: 'forging_blueprint', error: null, chosenVision });

    const promise = new Promise(async (resolve, reject) => {
        try {
            const res = await fetch(`${API_BASE_URL}/prophesy/new-venture-blueprint`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    session_id: sessionId,
                    chosen_vision: chosenVision,
                    retrieved_histories: visionsResult.retrieved_histories,
                    user_tone_instruction: visionsResult.user_tone_instruction,
                    country_name: visionsResult.country_name,
                }),
            });
            if (!res.ok) {
                const err = await res.json();
                throw new Error(err.detail);
            }
            const { task_id } = await res.json();
      
            pollProphecy(task_id,
              (result) => {
                set({ status: 'blueprint_revealed', blueprint: result });
                resolve(result);
              },
              (error) => {
                const errorMessage = error.details || error.error;
                set({ status: 'visions_revealed', error: errorMessage });
                reject(new Error(errorMessage));
              }
            );
        } catch (err: any) {
            set({ status: 'visions_revealed', error: err.message });
            reject(err);
        }
    });
  },

  regenerateBlueprint: (sessionId) => {
    const { chosenVision } = get();
    if (chosenVision) {
      get().chooseVision(chosenVision.prophecy_id, sessionId);
    }
  },

  returnToVisions: () => {
    set({ status: 'visions_revealed', blueprint: null, chosenVision: null, error: null });
}));
import { create } from 'zustand';

// --- Polling Helper ---
const pollProphecy = (taskId: string, onComplete: (result: any) => void, onError: (error: any) => void) => {
  const API_BASE_URL = process.env.NEXT_PUBLIC_SAGA_API_URL;
  if (!API_BASE_URL) {
    onError({ error: "API base URL is not configured" });
    return () => {};
  }
  
  const interval = setInterval(async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/prophesy/status/${taskId}`);
      if (!res.ok) throw new Error("Failed to get prophecy status.");
      const data = await res.json();
      if (data.status === 'SUCCESS') {
        clearInterval(interval);
        if (data.result?.error) onError(data.result);
        else onComplete(data.result);
      } else if (data.status === 'FAILURE') {
        clearInterval(interval);
        onError(data.result || { error: "Prophecy failed without a reason." });
      }
    } catch (err) {
      clearInterval(interval);
      onError({ error: "Network error while checking prophecy status.", details: err });
    }
  }, 4000);
  
  return () => clearInterval(interval);
};
  const API_BASE_URL = process.env.NEXT_PUBLIC_SAGA_API_URL;
  if (!API_BASE_URL) {
    onError({ error: "API base URL is not configured" });
    return () => {};
  }
  
  const interval = setInterval(async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/prophesy/status/${taskId}`);
      if (!res.ok) throw new Error("Failed to get prophecy status.");
      const data = await res.json();
      if (data.status === 'SUCCESS') {
        clearInterval(interval);
        if (data.result?.error) onError(data.result);
        else onComplete(data.result);
      } else if (data.status === 'FAILURE') {
        clearInterval(interval);
        onError(data.result || { error: "Prophecy failed without a reason." });
      }
      onError({ error: "Network error while checking prophecy status.", details: err });
    }
  }, 4000);
  
const pollProphecy = (taskId: string, onComplete: (result: any) => void, onError: (error: any) => void) => {
  const API_BASE_URL = process.env.NEXT_PUBLIC_SAGA_API_URL;
  if (!API_BASE_URL) {
    onError({ error: "API base URL is not configured" });
    return () => {};
  }
  
  const interval = setInterval(async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/prophesy/status/${taskId}`);
      if (!res.ok) throw new Error("Failed to get prophecy status.");
      const data = await res.json();
      if (data.status === 'SUCCESS') {
        clearInterval(interval);
        if (data.result?.error) onError(data.result);
        else onComplete(data.result);
      } else if (data.status === 'FAILURE') {
        clearInterval(interval);
        onError(data.result || { error: "Prophecy failed without a reason." });
      }
    } catch (err) {
      clearInterval(interval);
      onError({ error: "Network error while checking prophecy status.", details: err });
    }
  }, 4000);
  
  return () => clearInterval(interval);
};
const pollProphecy = (taskId: string, onComplete: (result: any) => void, onError: (error: any) => void) => {
  const API_BASE_URL = process.env.NEXT_PUBLIC_SAGA_API_URL;
  if (!API_BASE_URL) {
    onError({ error: "API base URL is not configured" });
    return () => {};
  }
  
  const interval = setInterval(async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/prophesy/status/${taskId}`);
      if (!res.ok) throw new Error("Failed to get prophecy status.");
      const data = await res.json();
      if (data.status === 'SUCCESS') {
        clearInterval(interval);
        if (data.result?.error) onError(data.result);
        else onComplete(data.result);
      } else if (data.status === 'FAILURE') {
        clearInterval(interval);
        onError(data.result || { error: "Prophecy failed without a reason." });
      }
    } catch (err) {
      clearInterval(interval);
      onError({ error: "Network error while checking prophecy status.", details: err });
    }
  }, 4000);
  
  return () => clearInterval(interval);
};
const pollProphecy = (taskId: string, onComplete: (result: any) => void, onError: (error: any) => void) => {
  const API_BASE_URL = process.env.NEXT_PUBLIC_SAGA_API_URL;
  const interval = setInterval(async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/prophesy/status/${taskId}`);
      if (!res.ok) throw new Error("Failed to get prophecy status.");
      const data = await res.json();
      if (data.status === 'SUCCESS') {
        clearInterval(interval);
        else onComplete(data.result);
        clearInterval(interval);
        onError(data.result || { error: "Prophecy failed without a reason." });
      }
    } catch (err) {
      clearInterval(interval);
      onError({ error: "Network error while checking prophecy status.", details: err });
    }
  }, 4000);
  
  return () => clearInterval(interval);
};
  const API_BASE_URL = process.env.NEXT_PUBLIC_SAGA_API_URL;
  if (!API_BASE_URL) {
    return () => {};
  }
    try {
      const res = await fetch(`${API_BASE_URL}/prophesy/status/${taskId}`);
      if (!res.ok) throw new Error("Failed to get prophecy status.");
  enterSpire: (context: SagaBriefContext) => {
    set({ status: 'awaiting_refinement', sagaBrief: context });
  },
      if (data.status === 'SUCCESS') {
  beginQuest: (ventureBrief, sessionId) => {
interface VentureState {
  status: VentureStatus;
  error: string | null;
  ritualPromise: Promise<any> | null;
  
  sagaBrief: SagaBriefContext | null;
  visionsResult: { visions: Vision[] } & any | null;
  chosenVision: Vision | null;
  blueprint: Blueprint | null;

  enterSpire: (context: SagaBriefContext) => void;
  beginQuest: (ventureBrief: VentureBrief, sessionId: string) => void;
  chooseVision: (visionId: string, sessionId: string) => void;
  regenerateBlueprint: (sessionId: string) => void;
  returnToVisions: () => void;
}
    if (!API_BASE_URL) return set({ error: "API base URL is not configured." });
export const useVentureStore = create<VentureState>((set, get) => ({
  status: 'idle',
  error: null,
  ritualPromise: null,
  sagaBrief: null,
  visionsResult: null,
export const useVentureStore = create<VentureState>((set, get) => ({
  status: 'idle',
  error: null,
  ritualPromise: null,
  sagaBrief: null,
  visionsResult: null,
  chosenVision: null,
  blueprint: null,

  enterSpire: (context: SagaBriefContext) => {
    set({ status: 'awaiting_refinement', sagaBrief: context });
  },

  beginQuest: (ventureBrief, sessionId) => {
    if (!sessionId) return set({ error: "Session ID missing." });
    if (!API_BASE_URL) return set({ error: "API base URL is not configured." });
    
    const brief = get().sagaBrief;
    if (!brief) return set({ error: "Saga context is missing." });
    
    set({ status: 'questing_for_visions', error: null });

    const promise = new Promise(async (resolve, reject) => {
        try {
            const res = await fetch(`${API_BASE_URL}/prophesy/new-venture-visions`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                  session_id: sessionId,
                  interest: brief.interest,
                  sub_niche: brief.subNiche,
                  user_content_text: brief.toneText,
                  user_content_url: brief.toneUrl,
                  target_country_name: brief.targetCountry,
                  venture_brief: ventureBrief
                }),
            });
            if (!res.ok) {
                const err = await res.json();
                throw new Error(err.detail);
            }
            const { task_id } = await res.json();
      
            pollProphecy(task_id,
              (result) => {
                set({ status: 'visions_revealed', visionsResult: result });
                resolve(result);
              },
              (error) => {
                const errorMessage = error.details || error.error;
                set({ status: 'awaiting_refinement', error: errorMessage });
                reject(new Error(errorMessage));
              }
            );
        } catch (err: any) {
            set({ status: 'awaiting_refinement', error: err.message });
            reject(err);
        }
    });
    set({ ritualPromise: promise });
  },

  chooseVision: (visionId, sessionId) => {
    if (!sessionId) return set({ error: "Session ID missing." });
    if (!API_BASE_URL) return set({ error: "API base URL is not configured." });

    const { visionsResult } = get();
    const chosenVision = visionsResult?.visions.find(v => v.prophecy_id === visionId) || null;
    if (!visionsResult || !chosenVision) return set({ error: "Session is missing critical context." });
    
    set({ status: 'forging_blueprint', error: null, chosenVision });

    const promise = new Promise(async (resolve, reject) => {
        try {
            const res = await fetch(`${API_BASE_URL}/prophesy/new-venture-blueprint`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    session_id: sessionId,
                    chosen_vision: chosenVision,
                    retrieved_histories: visionsResult.retrieved_histories,
                    user_tone_instruction: visionsResult.user_tone_instruction,
                    country_name: visionsResult.country_name,
                }),
            });
            if (!res.ok) {
                const err = await res.json();
                throw new Error(err.detail);
            }
            const { task_id } = await res.json();
      
            pollProphecy(task_id,
              (result) => {
                set({ status: 'blueprint_revealed', blueprint: result });
                resolve(result);
              },
              (error) => {
                const errorMessage = error.details || error.error;
                set({ status: 'visions_revealed', error: errorMessage });
                reject(new Error(errorMessage));
              }
            );
        } catch (err: any) {
            set({ status: 'visions_revealed', error: err.message });
            reject(err);
        }
    });
    set({ ritualPromise: promise });
  },

  regenerateBlueprint: (sessionId) => {
    const { chosenVision } = get();
    if (chosenVision) {
      get().chooseVision(chosenVision.prophecy_id, sessionId);
    }
  },

  returnToVisions: () => {
    set({ status: 'visions_revealed', blueprint: null, chosenVision: null, error: null });
  },
}));
  blueprint: null,
    const brief = get().sagaBrief;
    if (!brief) return set({ error: "Saga context is missing." });
        else onComplete(data.result);
      } else if (data.status === 'FAILURE') {
        clearInterval(interval);
        onError(data.result || { error: "Prophecy failed without a reason." });
      }
      clearInterval(interval);
      onError({ error: "Network error while checking prophecy status.", details: err });
    }
  }, 4000);
};

interface VentureState {
  status: VentureStatus;
  error: string | null;
  ritualPromise: Promise<any> | null;
  
  sagaBrief: SagaBriefContext | null;
  visionsResult: { visions: Vision[] } & any | null;
  chosenVision: Vision | null;
  blueprint: Blueprint | null;

  enterSpire: (context: SagaBriefContext) => void;
  beginQuest: (ventureBrief: VentureBrief, sessionId: string) => void;
  chooseVision: (visionId: string, sessionId: string) => void;
  regenerateBlueprint: (sessionId: string) => void;
  returnToVisions: () => void;
}
type VentureStatus = 'idle' | 'awaiting_refinement' | 'questing_for_visions' | 'visions_revealed' | 'forging_blueprint' | 'blueprint_revealed';
interface Vision { prophecy_id: string; title: string; one_line_pitch: string; business_model: string; evidence_tag: string; }
interface Blueprint { [key: string]: any; }
interface VentureBrief { business_model?: string; primary_strength?: string; investment_level?: string; }
interface SagaBriefContext { // Define the structure of the context we need
    interest: string;
    subNiche?: string;
    toneText?: string;
    toneUrl?: string;
    targetCountry?: string;
}

interface VentureState {
  status: VentureStatus;
  error: string | null;
  ritualPromise: Promise<any> | null;
  
  sagaBrief: SagaBriefContext | null; // <-- To store the context
  visionsResult: { visions: Vision[] } & any | null;
  chosenVision: Vision | null;

  // Rites of the Spire
  enterSpire: (context: SagaBriefContext) => void; // <-- MODIFIED to accept context
  beginQuest: (ventureBrief: VentureBrief, sessionId: string) => void;
  chooseVision: (visionId: string, sessionId: string) => void;
  regenerateBlueprint: (sessionId: string) => void;
  returnToVisions: () => void;
}

const API_BASE_URL = process.env.NEXT_PUBLIC_SAGA_API_URL;

  status: 'idle', error: null, ritualPromise: null,
  sagaBrief: null,
  visionsResult: null, chosenVision: null, blueprint: null,

  beginQuest: (ventureBrief, sessionId) => {
    if (!sessionId) return set({ error: "Session ID missing." });
    if (!API_BASE_URL) return set({ error: "API base URL is not configured." });
    
    const brief = get().sagaBrief;
    // FIX: Sanitize user input before rendering
    const sanitized = escapeHtml(searchTerm);
    res.send(`<h1>Search results for: ${sanitized}</h1>`);
    set({ status: 'awaiting_refinement', sagaBrief: context });
  },

  beginQuest: (ventureBrief, sessionId) => {
    if (!sessionId) return set({ error: "Session ID missing." });
    
    const brief = get().sagaBrief; // <-- Use the stored context
    if (!brief) return set({ error: "Saga context is missing." });
    
    set({ status: 'questing_for_visions', error: null });

    const promise = new Promise(async (resolve, reject) => {
        try {
            const res = await fetch(`${API_BASE_URL}/prophesy/new-venture-visions`, {
                method: 'POST', headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                  session_id: sessionId,
                  interest: brief.interest, sub_niche: brief.subNiche,
                  user_content_text: brief.toneText, user_content_url: brief.toneUrl,
                  target_country_name: brief.targetCountry, venture_brief: ventureBrief
                }),
            });
            if (!res.ok) { const err = await res.json(); throw new Error(err.detail); }
            const { task_id } = await res.json();
      
            pollProphecy(task_id,
              (result) => {
                set({ status: 'visions_revealed', visionsResult: result });
  chooseVision: (visionId, sessionId) => {
    if (!sessionId) return set({ error: "Session ID missing." });
    if (!API_BASE_URL) return set({ error: "API base URL is not configured." });
              },
              (error) => {
                const errorMessage = error.details || error.error;
                set({ status: 'awaiting_refinement', error: errorMessage });
  chooseVision: (visionId, sessionId) => {
    if (!sessionId) return set({ error: "Session ID missing." });
    if (!API_BASE_URL) return set({ error: "API base URL is not configured." });

    const { visionsResult } = get();
              }
            );
        } catch (err: any) {
            set({ status: 'awaiting_refinement', error: err.message });
            reject(err);
        }
    });
    set({ ritualPromise: promise });
  },

  chooseVision: (visionId, sessionId) => {
    // ... (This function remains unchanged)
    if (!sessionId) return set({ error: "Session ID missing." });

    const { visionsResult } = get();
    const chosenVision = visionsResult?.visions.find(v => v.prophecy_id === visionId) || null;
    if (!visionsResult || !chosenVision) return set({ error: "Session is missing critical context." });
    
    set({ status: 'forging_blueprint', error: null, chosenVision });

    const promise = new Promise(async (resolve, reject) => {
        try {
            const res = await fetch(`${API_BASE_URL}/prophesy/new-venture-blueprint`, {
                method: 'POST', headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    session_id: sessionId,
                    chosen_vision: chosenVision,
                    retrieved_histories: visionsResult.retrieved_histories,
                    user_tone_instruction: visionsResult.user_tone_instruction,
                    country_name: visionsResult.country_name,
                }),
            });
            if (!res.ok) { const err = await res.json(); throw new Error(err.detail); }
            const { task_id } = await res.json();
      
            pollProphecy(task_id,
              (result) => {
                set({ status: 'blueprint_revealed', blueprint: result });
                resolve(result);
              },
              (error) => {
                const errorMessage = error.details || error.error;
                set({ status: 'visions_revealed', error: errorMessage });
                reject(new Error(errorMessage));
              }
            );
        } catch (err: any) {
            set({ status: 'visions_revealed', error: err.message });
            reject(err);
        }
    });
    set({ ritualPromise: promise });
  },

  regenerateBlueprint: (sessionId) => {
    // ... (This function remains unchanged)
    const { chosenVision } = get();
    if (chosenVision) {
      get().chooseVision(chosenVision.prophecy_id, sessionId);
    }
  },

  returnToVisions: () => {
    // ... (This function remains unchanged)
    set({ status: 'visions_revealed', blueprint: null, chosenVision: null, error: null });
  },
}));
// --- END OF REFACTORED FILE frontend/src/store/ventureStore.ts ---