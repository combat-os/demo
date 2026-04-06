const formatDate = (date, locale = 'id-ID') => {
  if (!date) return '-';
  return new Date(date).toLocaleDateString(locale, {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  });
};

const formatDateTime = (date, locale = 'id-ID') => {
  if (!date) return '-';
  return new Date(date).toLocaleString(locale, {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
};

const formatTime = (date, locale = 'id-ID') => {
  if (!date) return '-';
  return new Date(date).toLocaleTimeString(locale, {
    hour: '2-digit',
    minute: '2-digit',
  });
};

const formatDuration = (startDate, endDate) => {
  if (!startDate || !endDate) return '-';
  const diff = new Date(endDate) - new Date(startDate);
  const hours = Math.floor(diff / 3600000);
  const minutes = Math.floor((diff % 3600000) / 60000);
  if (hours > 0) return `${hours} jam ${minutes} menit`;
  return `${minutes} menit`;
};

const formatNRP = (nrp) => nrp || '-';

const capitalizeFirst = (str) => {
  if (!str) return '';
  return str.charAt(0).toUpperCase() + str.slice(1).toLowerCase();
};

module.exports = { formatDate, formatDateTime, formatTime, formatDuration, formatNRP, capitalizeFirst };
