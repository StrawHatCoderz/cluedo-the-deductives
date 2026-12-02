const DIGITS_ONLY = /^\d+$/;

export const parseId = (raw) => {
  const value = String(raw);
  return DIGITS_ONLY.test(value) ? Number(value) : NaN;
};
