import React, { createContext, useContext, useReducer, useEffect, useRef, useCallback, useState } from 'react';

import { applicationApi, databaseEnabled } from '../services/applicationApi';
import type { AppState, UserProfile, ApplicationStatus, JobAnalysis, TrackedApplication } from '../types';

type Action =
  | { type: 'LOAD_TRACKED_JOBS'; payload: TrackedApplication[] }
  | { type: 'SET_USER'; payload: UserProfile }
  | { type: 'SET_DEMO_MODE'; payload: boolean }
  | { type: 'TOGGLE_MILESTONE'; payload: string }
  | { type: 'SET_APPLICATION_STATUS'; payload: { id: string; status: ApplicationStatus } }
  | { type: 'UPSERT_TRACKED_JOB'; payload: TrackedApplication }
  | { type: 'REMOVE_TRACKED_JOB'; payload: string }
  | { type: 'TOGGLE_QUESTION_PRACTICED'; payload: string }
  | { type: 'SET_GITHUB_URL'; payload: { projectId: string; url: string } }
  | { type: 'SET_JOB_ANALYSIS'; payload: JobAnalysis }
  | { type: 'SET_ANALYSING'; payload: boolean }
  | { type: 'SET_THEME'; payload: 'dark' | 'light' }
  | { type: 'RESET_DEMO' };

const initialState: AppState = {
  user: null,
  isDemoMode: false,
  completedMilestones: [],
  applicationStatuses: {},
  trackedJobs: [],
  practicedQuestions: [],
  projectGithubUrls: {},
  jobAnalysis: null,
  isAnalysing: false,
  theme: 'light',
};

function reducer(state: AppState, action: Action): AppState {
  switch (action.type) {
    case 'LOAD_TRACKED_JOBS':
      return {...state, trackedJobs: action.payload, applicationStatuses: Object.fromEntries(action.payload.map(j => [j.id, j.status]))};
    case 'SET_USER':
      return { ...state, user: action.payload };
    case 'SET_DEMO_MODE':
      return { ...state, isDemoMode: action.payload };
    case 'TOGGLE_MILESTONE': {
      const id = action.payload;
      const already = state.completedMilestones.includes(id);
      return {
        ...state,
        completedMilestones: already
          ? state.completedMilestones.filter((m) => m !== id)
          : [...state.completedMilestones, id],
      };
    }
    case 'SET_APPLICATION_STATUS':
      return {
        ...state,
        applicationStatuses: {
          ...state.applicationStatuses,
          [action.payload.id]: action.payload.status,
        },
        trackedJobs: state.trackedJobs.map((j) =>
          j.id === action.payload.id ? { ...j, status: action.payload.status } : j
        ),
      };
    case 'UPSERT_TRACKED_JOB': {
      const exists = state.trackedJobs.some((j) => j.id === action.payload.id);
      const nextTracked = exists
        ? state.trackedJobs.map((j) => (j.id === action.payload.id ? { ...j, ...action.payload } : j))
        : [action.payload, ...state.trackedJobs];
      return {
        ...state,
        trackedJobs: nextTracked,
        applicationStatuses: {
          ...state.applicationStatuses,
          [action.payload.id]: action.payload.status,
        },
      };
    }
    case 'REMOVE_TRACKED_JOB': {
      const { [action.payload]: _removed, ...restStatuses } = state.applicationStatuses;
      return {
        ...state,
        trackedJobs: state.trackedJobs.filter((j) => j.id !== action.payload),
        applicationStatuses: restStatuses,
      };
    }
    case 'TOGGLE_QUESTION_PRACTICED': {
      const id = action.payload;
      const already = state.practicedQuestions.includes(id);
      return {
        ...state,
        practicedQuestions: already
          ? state.practicedQuestions.filter((q) => q !== id)
          : [...state.practicedQuestions, id],
      };
    }
    case 'SET_GITHUB_URL':
      return {
        ...state,
        projectGithubUrls: {
          ...state.projectGithubUrls,
          [action.payload.projectId]: action.payload.url,
        },
      };
    case 'SET_JOB_ANALYSIS':
      return { ...state, jobAnalysis: action.payload };
    case 'SET_ANALYSING':
      return { ...state, isAnalysing: action.payload };
    case 'SET_THEME':
      return { ...state, theme: action.payload };
    case 'RESET_DEMO':
      return { ...initialState, theme: state.theme };
    default:
      return state;
  }
}

const STORAGE_KEY = 'unemployed-misfits-state-v3';

function loadState(): AppState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return initialState;
    const parsed = JSON.parse(raw);
    return { ...initialState, ...parsed, theme: parsed.theme || 'light' };
  } catch {
    return initialState;
  }
}

function saveState(state: AppState) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // ignore
  }
}

const StateContext = createContext<AppState>(initialState);
const DispatchContext = createContext<React.Dispatch<Action>>(() => undefined);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(reducer, loadState());
  const queue = useRef<Promise<void>>(Promise.resolve());
  const [dbError, setDbError] = useState('');
  const refresh = useCallback(async () => {
    dispatch({type:'LOAD_TRACKED_JOBS', payload:await applicationApi.list()});
  }, []);
  const enqueue = useCallback((work: () => Promise<void>) => {
    queue.current = queue.current.then(async () => {
      try { await work(); setDbError(''); }
      catch (error) { setDbError(error instanceof Error ? error.message : 'Database request failed'); }
    });
  }, []);
  useEffect(() => { if (databaseEnabled) enqueue(refresh); }, [enqueue, refresh]);
  const integratedDispatch = useCallback((action: Action) => {
    if (!databaseEnabled) { dispatch(action); return; }
    switch (action.type) {
      case 'UPSERT_TRACKED_JOB': enqueue(async () => { await applicationApi.save(action.payload); await refresh(); }); break;
      case 'SET_APPLICATION_STATUS': enqueue(async () => { await applicationApi.update(action.payload.id, action.payload.status); await refresh(); }); break;
      case 'REMOVE_TRACKED_JOB': enqueue(async () => { await applicationApi.remove(action.payload); await refresh(); }); break;
      case 'RESET_DEMO': dispatch(action); enqueue(refresh); break;
      default: dispatch(action);
    }
  }, [enqueue, refresh]);

  useEffect(() => {
    saveState(state);
  }, [state]);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', state.theme);
  }, [state.theme]);

  return (
    <StateContext.Provider value={state}>
      <DispatchContext.Provider value={integratedDispatch}>
        {dbError && <div role="alert" style={{padding:12,background:'#fee2e2',color:'#991b1b'}}>MongoDB sync failed: {dbError}. <button onClick={() => enqueue(refresh)}>Retry loading</button></div>}
        {children}
      </DispatchContext.Provider>
    </StateContext.Provider>
  );
}

export function useAppStore(): AppState {
  return useContext(StateContext);
}

export function useAppDispatch(): React.Dispatch<Action> {
  return useContext(DispatchContext);
}
