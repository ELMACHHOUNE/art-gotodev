import { useCallback, useMemo, useReducer } from 'react'
import { MAX_HISTORY } from '../lib/constants'
import { sameSnapshot } from '../lib/utils'

function createState(value) {
  return { past: [], present: value, future: [], transient: false }
}

function pushPast(past, present) {
  if (past.length && sameSnapshot(past[past.length - 1], present)) return past
  return [...past.slice(-(MAX_HISTORY - 1)), present]
}

function reducer(state, action) {
  switch (action.type) {
    case 'set': {
      const next = typeof action.value === 'function' ? action.value(state.present) : action.value
      if (sameSnapshot(next, state.present)) return state
      return { past: pushPast(state.past, state.present), present: next, future: [], transient: false }
    }
    case 'transient': {
      const next = typeof action.value === 'function' ? action.value(state.present) : action.value
      if (sameSnapshot(next, state.present)) return state
      const past = state.transient ? state.past : pushPast(state.past, state.present)
      return { past, present: next, future: [], transient: true }
    }
    case 'end-transient':
      return state.transient ? { ...state, transient: false } : state
    case 'undo': {
      if (!state.past.length) return state
      const previous = state.past[state.past.length - 1]
      return {
        past: state.past.slice(0, -1),
        present: previous,
        future: [state.present, ...state.future].slice(0, MAX_HISTORY),
        transient: false,
      }
    }
    case 'redo': {
      if (!state.future.length) return state
      const next = state.future[0]
      return {
        past: pushPast(state.past, state.present),
        present: next,
        future: state.future.slice(1),
        transient: false,
      }
    }
    case 'reset': {
      if (sameSnapshot(action.value, state.present)) return state
      return { past: pushPast(state.past, state.present), present: action.value, future: [], transient: false }
    }
    default:
      return state
  }
}

export function useHistoryState(initialValue) {
  const [state, dispatch] = useReducer(reducer, initialValue, createState)

  const set = useCallback((value) => dispatch({ type: 'set', value }), [])
  const setTransient = useCallback((value) => dispatch({ type: 'transient', value }), [])
  const endTransient = useCallback(() => dispatch({ type: 'end-transient' }), [])
  const undo = useCallback(() => dispatch({ type: 'undo' }), [])
  const redo = useCallback(() => dispatch({ type: 'redo' }), [])
  const reset = useCallback((value) => dispatch({ type: 'reset', value }), [])

  return useMemo(
    () => ({
      value: state.present,
      set,
      setTransient,
      endTransient,
      undo,
      redo,
      reset,
      canUndo: state.past.length > 0,
      canRedo: state.future.length > 0,
    }),
    [state, set, setTransient, endTransient, undo, redo, reset],
  )
}
