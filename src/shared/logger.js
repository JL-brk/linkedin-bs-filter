export function createLogger(getDebugEnabled = () => false) {
  const prefix = '[linkedin-bs-filter]';

  return {
    debug(...args) {
      if (getDebugEnabled()) console.debug(prefix, ...args);
    },
    info(...args) {
      if (getDebugEnabled()) console.info(prefix, ...args);
    },
    warn(...args) {
      console.warn(prefix, ...args);
    }
  };
}
