export const formatTime = (iso: string) =>
  new Date(iso).toLocaleTimeString('mn-MN', { hour: '2-digit', minute: '2-digit' });

export const formatDateTime = (iso: string) =>
  new Date(iso).toLocaleString('mn-MN', {
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  });

export const formatMoney = (n: number) => `${n.toLocaleString('mn-MN')}₮`;
