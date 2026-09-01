import { Router } from 'express';
import { asyncHandler } from '../../utils/async-handler.js';
import { getCategory, getPriceGuide, listCategories, listCategorySkills } from './service-category.controller.js';

export const serviceCategoryRoutes = Router();
serviceCategoryRoutes.get('/', asyncHandler(listCategories));
// Must stay above '/:slug', which would otherwise capture it.
serviceCategoryRoutes.get('/price-guide', asyncHandler(getPriceGuide));
serviceCategoryRoutes.get('/:categoryId/skills', asyncHandler(listCategorySkills));
serviceCategoryRoutes.get('/:slug', asyncHandler(getCategory));
