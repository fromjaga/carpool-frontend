// Түр загвар. Эцсийн өнгө, үсгийг дизайнер өгнө.
export const colors = {
  primary: '#1E6FD9',
  background: '#FFFFFF',
  surface: '#F4F6F8',
  text: '#111827',
  muted: '#6B7280',
  border: '#E5E7EB',
  danger: '#DC2626',
} as const;

export const spacing = { xs: 4, sm: 8, md: 16, lg: 24, xl: 32 } as const;

// Үүнээс өргөн дэлгэцийг таблет гэж үзнэ.
export const TABLET_MIN_WIDTH = 768;
