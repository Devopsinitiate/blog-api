const paginate = (query, page = 1, limit = 10) => {
  const parsedPage = parseInt(page, 10);
  const parsedLimit = parseInt(limit, 10);

  // Ensure minimum values
  const validPage = parsedPage > 0 ? parsedPage : 1;
  const validLimit = parsedLimit > 0 && parsedLimit <= 100 ? parsedLimit : 10;

  const skip = (validPage - 1) * validLimit;

  return {
    query: query.skip(skip).limit(validLimit),
    page: validPage,
    limit: validLimit,
    skip,
  };
};

const getPaginationMeta = async (model, filter, page, limit, total) => {
  const totalPages = Math.ceil(total / limit);

  return {
    total,
    page,
    limit,
    totalPages,
    hasNextPage: page < totalPages,
    hasPrevPage: page > 1,
  };
};

module.exports = { paginate, getPaginationMeta };
