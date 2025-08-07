const { DEFAULT_PER_PAGE_COUNT } = require('../config/constants');

const getPagingData = (data, count, page, limit) => {
  const currentPage = page ? +page : 0;
  const totalPages = isNaN(Math.ceil(count / limit))
    ? 0
    : Math.ceil(count / limit);

  return { totalItems: count, totalPages, currentPage, data };
};

const getPagination = (page, size) => {
  const limit = size ? +size : DEFAULT_PER_PAGE_COUNT;
  const offset = page ? page * limit : 0;

  return { limit, offset };
};

module.exports = {
  getPagingData,
  getPagination,
};
