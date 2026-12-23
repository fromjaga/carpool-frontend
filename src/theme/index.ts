// Замдаа дизайны токенууд (Дизайнер, 2026-12-23).
export const colors = {
  primary: '#0F6E56',
  primaryDark: '#085041',
  primaryLight: '#E1F5EE',
  accent: '#1D9E75',
  warningBg: '#FAEEDA',
  warningText: '#854F0B',
  star: '#BA7517',
  logoDot: '#FAC775',
  error: '#D85A30',
  danger: '#D85A30',
  background: '#FFFFFF',
  surface: '#F5F7F6',
  text: '#1A1F1D',
  muted: '#6B7570',
  border: '#E3E8E6',
  white: '#FFFFFF',
} as const;

export const radius = { card: 12, sheet: 24, pill: 999 } as const;

export const font = {
  small: 13,
  body: 14,
  large: 15,
  title: 20,
  regular: '400',
  medium: '500',
} as const;

export const spacing = { xs: 4, sm: 8, md: 16, lg: 24, xl: 32 } as const;

// Үүнээс өргөн дэлгэцийг таблет гэж үзнэ.
export const TABLET_MIN_WIDTH = 768;

export const APP_NAME = 'Замдаа';
export const APP_SLOGAN = 'Замдаа хамт явъя';
