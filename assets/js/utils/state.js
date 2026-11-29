/**
 * utils/state.js
 * A tiny state store, one per chapter, never shared between chapters (coding-plan §8).
 *   const state = createState({ year: 2021, sortBy: 'rate' }, { year: (v) => v >= 2011 });
 *   state.set({ year: 2015 });  state.subscribe((s, changed) => ...);  state.reset();
 * Controls call set(); charts subscribe. Invalid values are ignored (with a console warning), so a
 * bad control value can never break a chart. Subscribers only run when something really changed.
 *
 * AI-ASSISTED [Claude Sonnet 5.5, 2026-11-28]: drafted from coding-plan §6, §8; reviewed by K
 */

/**
 * @param {Record<string, any>} initial   the default state; reset() returns to it
 * @param {Record<string, (value: any) => boolean>} [validators]   optional per-key checks
 */
export function createState(initial, validators = {}) {
  const defaults = Object.freeze({ ...initial });
  let current = { ...defaults };
  const listeners = new Set();

  function notify(changed) {
    const snapshot = Object.freeze({ ...current });
    listeners.forEach((listener) => listener(snapshot, changed));
  }

  return {
    /** A frozen copy of the current state. */
    get: () => Object.freeze({ ...current }),

    /** Merge a partial state. Unknown keys and invalid values are ignored. */
    set(partial) {
      const changed = [];
      for (const [key, value] of Object.entries(partial)) {
        if (!(key in defaults)) { console.warn(`State: unknown key "${key}" ignored.`); continue; }
        const valid = validators[key] ? validators[key](value) : true;
        if (!valid) { console.warn(`State: invalid value for "${key}" ignored:`, value); continue; }
        if (current[key] !== value) { current[key] = value; changed.push(key); }
      }
      if (changed.length) notify(changed);
    },

    /** Call listener(state, changedKeys) after every change. Returns an unsubscribe function. */
    subscribe(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },

    /** Back to the defaults (the Reset button). */
    reset() {
      const changed = Object.keys(defaults).filter((key) => current[key] !== defaults[key]);
      current = { ...defaults };
      if (changed.length) notify(changed);
    }
  };
}
