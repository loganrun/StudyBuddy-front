import { useEffect, useState } from 'react';

// Shared look for the student pages (dashboard, study).
// Theme tokens are applied as CSS variables on each page's root element.
export const THEMES = {
  light: {
    '--bg': '#F5F6FA', '--surface': '#FFFFFF', '--ink': '#0F172A', '--muted': '#475569',
    '--line': '#E2E8F0', '--accent': '#4F46E5', '--accent-hover': '#4338CA', '--accent-soft': '#EEF2FF',
    '--accent-ink': '#4338CA', '--flame': '#EA580C', '--flame-soft': '#FFF1E6', '--flame-ink': '#9A3412',
    '--dot-off': '#E2E8F0', '--danger': '#DC2626', '--danger-soft': '#FEF2F2',
    '--hover': '#F8FAFC', '--chip': '#E2E8F0', '--bot-bg': '#F1F5F9', '--input-bg': '#FFFFFF',
    '--overlay': 'rgba(15, 23, 42, 0.55)',
    '--ok-soft': '#DCFCE7', '--ok-ink': '#166534', '--row-sel': '#F5F7FF', '--surface-2': '#F8FAFC',
  },
  dark: {
    '--bg': '#0B1120', '--surface': '#141C2F', '--ink': '#F1F5F9', '--muted': '#A6B3C7',
    '--line': '#26324B', '--accent': '#4F46E5', '--accent-hover': '#6366F1', '--accent-soft': '#272A5C',
    '--accent-ink': '#C7D2FE', '--flame': '#EA580C', '--flame-soft': '#3B1E0E', '--flame-ink': '#FDBA74',
    '--dot-off': '#26324B', '--danger': '#FCA5A5', '--danger-soft': '#3B1414',
    '--hover': '#1A2338', '--chip': '#26324B', '--bot-bg': '#1A2338', '--input-bg': '#0F172A',
    '--overlay': 'rgba(2, 6, 23, 0.7)',
    '--ok-soft': '#0F3321', '--ok-ink': '#86EFAC', '--row-sel': '#1B2342', '--surface-2': '#18213A',
  },
};

// Solid subject colors. Each passes 4.5:1 contrast with white text.
export const SUBJECT_COLORS = {
  Math: '#2563EB', Mathematics: '#2563EB', Algebra: '#2563EB', Calculus: '#2563EB',
  Geometry: '#0369A1', Statistics: '#4F46E5',
  Reading: '#C2410C', Literature: '#C2410C', English: '#C2410C', 'Language Arts': '#BE123C',
  'Foreign Language': '#DC2626', Spanish: '#DC2626', French: '#1D4ED8', German: '#B45309',
  Science: '#7C3AED', Chemistry: '#7C3AED', Physics: '#4338CA', Biology: '#15803D',
  Anatomy: '#BE123C', Botany: '#047857', Geography: '#0F766E',
  History: '#B45309', 'Social Studies': '#B45309', Civics: '#1D4ED8', Government: '#475569',
  Art: '#BE185D', Drawing: '#A21CAF', Painting: '#BE185D', Photography: '#475569',
  Music: '#6D28D9', Band: '#6D28D9', Orchestra: '#7E22CE',
  'Computer Science': '#0E7490', Programming: '#047857', Technology: '#0369A1',
  'Physical Education': '#C2410C', PE: '#C2410C', Health: '#047857', Fitness: '#B91C1C',
  Games: '#6D28D9', Recreation: '#0F766E',
};
export const DEFAULT_SUBJECT_COLOR = '#475569';
export const subjectColor = (subject) => SUBJECT_COLORS[subject] || DEFAULT_SUBJECT_COLOR;

export const iconButton =
  'grid h-11 w-11 flex-none place-items-center rounded-xl border border-[var(--line)] bg-[var(--surface)] text-[var(--muted)] ' +
  'transition-colors hover:text-[var(--ink)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]';
export const primaryButton =
  'inline-flex items-center gap-2 rounded-xl bg-[var(--accent)] font-semibold text-white no-underline transition-colors ' +
  'hover:bg-[var(--accent-hover)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]';

const THEME_KEY = 'sb-theme';

const initialDarkMode = () => {
  try {
    const saved = localStorage.getItem(THEME_KEY);
    if (saved) return saved === 'dark';
    return window.matchMedia?.('(prefers-color-scheme: dark)').matches ?? false;
  } catch {
    return false;
  }
};

/** Light/dark choice shared by the student pages, saved in localStorage. */
export function useDarkMode() {
  const [darkMode, setDarkMode] = useState(initialDarkMode);
  useEffect(() => {
    try {
      localStorage.setItem(THEME_KEY, darkMode ? 'dark' : 'light');
    } catch {
      /* storage unavailable: theme just won't persist */
    }
  }, [darkMode]);
  return [darkMode, setDarkMode];
}
