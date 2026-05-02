export const getTimeAgo = (date) => {
  if (!date) return 'Not updated yet';

  const value = new Date(date);
  if (Number.isNaN(value.getTime())) return 'Not updated yet';

  const seconds = Math.max(0, Math.floor((Date.now() - value.getTime()) / 1000));
  const minutes = Math.floor(seconds / 60);
  const hours = Math.floor(minutes / 60);
  const days = Math.floor(hours / 24);
  const months = Math.floor(days / 30);

  if (months > 0) return `${months} month${months > 1 ? 's' : ''} ago`;
  if (days > 0) return `${days} day${days > 1 ? 's' : ''} ago`;
  if (hours > 0) return `${hours} hour${hours > 1 ? 's' : ''} ago`;
  if (minutes > 0) return `${minutes} minute${minutes > 1 ? 's' : ''} ago`;
  return 'Just now';
};

export const getDaysDifference = (date1, date2 = new Date()) => {
  if (!date1 || !date2) return null;

  const first = new Date(date1);
  const second = new Date(date2);
  if (Number.isNaN(first.getTime()) || Number.isNaN(second.getTime())) return null;

  return Math.abs(Math.floor((second.getTime() - first.getTime()) / (1000 * 60 * 60 * 24)));
};
