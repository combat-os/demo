const buildPaginationMeta = (total, page, limit) => ({
  total,
  page,
  limit,
  totalPages: Math.ceil(total / limit),
  hasNextPage: page * limit < total,
  hasPrevPage: page > 1,
});

const buildPaginationQuery = (query) => {
  const page = parseInt(query.page, 10) || 1;
  const limit = Math.min(parseInt(query.limit, 10) || 10, 100);
  const skip = (page - 1) * limit;
  return { page, limit, skip };
};

const sanitizeSearch = (search) => {
  if (!search) return undefined;
  return search.trim().replace(/[%_\\]/g, '\\$&');
};

module.exports = { buildPaginationMeta, buildPaginationQuery, sanitizeSearch };
