const router = require('express').Router();
const { pick } = require('lodash');
const { DEFAULT_PER_PAGE_COUNT } = require('../config/constants');
const { Images } = require('../models');

const { getPagingData, getPagination } = require('../helpers/pagination');


/**
 * @typedef {object} ImagesPaginated
 * @property {integer} totalCount
 * @property {integer} pageIndex
 * @property {array<Images>} data
 */

/**
 * GET /api/images
 * @summary Get Images list
 * @tags Images
 * @param {integer} pageIndex.query - eg: 0
 * @param {integer} perPageCount.query - eg: 20
 * @return {ImagesPaginated} 200 - Images paginated list
 */
router.get('/', (req, res, next) => {
  const sort = req.query.sort ?? ['id,asc'];
  const q = req.query.q ?? '';

 // Refine จะส่ง _page เริ่มจาก 1 → ต้องลบ 1 เพื่อใช้กับ offset
  const pageIndex = isNaN(Number(req.query._page)) ? 0 : Number(req.query._page) - 1;
  const perPageCount = isNaN(Number(req.query._limit)) ? DEFAULT_PER_PAGE_COUNT : Number(req.query._limit);

  const { limit, offset } = getPagination(pageIndex, perPageCount);
  
  Images.findAndCountAll({
    offset,
    limit,
  })
    .then(({ count, rows }) => {
      const response = getPagingData(rows, count, pageIndex, limit);
      res.json({
        pageIndex,
        ...response,
      });
    })
    .catch(next);
});

/**
 * @typedef {object} ImagesCreationData
 * @property {string} name
 * @property {string} ownerId
 */

/**
 * POST /api/images
 * @summary Create new Images
 * @tags Images
 * @param {ImagesCreationData} request.body.required - Images data
 * @return {Images} 200 - Created Images
 */
router.post('/', (req, res, next) => {
  Images.create(pick(req.body, [
    'name',
    'ownerId',
  ]))
    .then((images) => res.json(images))
    .catch(next);
});


/**
 * GET /api/images/{id}
 * @summary Get single Images
 * @tags Images
 * @param {integer} id.path.required
 * @return {Images} 200 - Images
 */
router.get('/:id', (req, res, next) =>
  Images.findByPk(req.params.id)
    .then((images) => res.json(images))
    .catch(next)
);

/**
 * PATCH /api/images/{id}
 * @summary Update single Images
 * @tags Images
 * @param {integer} id.path.required
 * @param {ImagesCreationData} request.body.required
 * @return {Images} 200 - Updated Images
 */
router.patch('/:id', (req, res, next) =>
  Images.update(
    pick(req.body, [
      'name',
      'ownerId',
    ]),
    {
      where: { id: req.params.id },
      returning: true,
    }
  )
    .then(([count, [images]]) => res.json(images))
    .catch(next)
);

/**
 * DELETE /api/images/{id}
 * @summary Delete single Images
 * @tags Images
 * @param {integer} id.path.required
 * @return {integer} 200 - Deleted count
 */
router.delete('/:id', (req, res, next) =>
  Images.destroy({
    where: { id: req.params.id },
  })
    .then((count) => res.json(count))
    .catch(next)
);

module.exports = router;
