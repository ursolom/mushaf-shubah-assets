// Small persisted preferences (localStorage; silently ignored where storage is blocked).
export const getPref = (k, fallback) => { try { const v = localStorage.getItem('mushaf.' + k); return v === null ? fallback : JSON.parse(v); } catch { return fallback; } };
export const setPref = (k, v) => { try { localStorage.setItem('mushaf.' + k, JSON.stringify(v)); } catch { /* ignore */ } };
