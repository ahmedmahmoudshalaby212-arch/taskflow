export const cn = (...classes) => classes.filter(Boolean).join(' ');

export const truncate = (str, len = 50) =>
  str && str.length > len ? str.slice(0, len) + '...' : str;

export const getInitials = (name) =>
  name
    ?.split(' ')
    .map((w) => w[0])
    .join('')
    .toUpperCase()
    .slice(0, 2) || '?';

export const groupBy = (arr, key) =>
  arr.reduce((acc, item) => {
    const k = typeof key === 'function' ? key(item) : item[key];
    (acc[k] ||= []).push(item);
    return acc;
  }, {});

export const sortByDate = (arr, key = 'createdAt', order = 'desc') =>
  [...arr].sort((a, b) => {
    const diff = new Date(a[key]) - new Date(b[key]);
    return order === 'desc' ? -diff : diff;
  });

export const debounce = (fn, ms = 300) => {
  let timer;
  return (...args) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), ms);
  };
};

export const clamp = (val, min, max) => Math.max(min, Math.min(max, val));
