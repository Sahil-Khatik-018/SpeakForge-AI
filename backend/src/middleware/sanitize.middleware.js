const DANGEROUS_KEYS = new Set(["__proto__", "constructor", "prototype"]);

/**
 * Recursively strips MongoDB operators (`$...`), dotted keys (`a.b`),
 * and prototype-pollution keys from parsed request objects in place.
 */
const stripDangerousKeys = (value) => {
  if (Array.isArray(value)) {
    for (const item of value) {
      stripDangerousKeys(item);
    }
    return value;
  }

  if (value && typeof value === "object") {
    for (const key of Object.keys(value)) {
      if (key.startsWith("$") || key.includes(".") || DANGEROUS_KEYS.has(key)) {
        delete value[key];
      } else {
        stripDangerousKeys(value[key]);
      }
    }
  }

  return value;
};

export const sanitizeInput = (req, _res, next) => {
  if (req.body && typeof req.body === "object") {
    stripDangerousKeys(req.body);
  }
  if (req.query && typeof req.query === "object") {
    stripDangerousKeys(req.query);
  }
  if (req.params && typeof req.params === "object") {
    stripDangerousKeys(req.params);
  }
  next();
};
