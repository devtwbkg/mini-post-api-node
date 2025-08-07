const convertOrder = (queryParam) => {
  // Convert from array format
  if (Array.isArray(queryParam)) {
    const orderArray = queryParam.map((item) => item.split(','));
    return orderArray;
  }

  // Convert from string format
  if (typeof queryParam === 'string') {
    const orderArray = [queryParam.split(',')];
    return orderArray;
  }
};

module.exports = {
  convertOrder,
};
