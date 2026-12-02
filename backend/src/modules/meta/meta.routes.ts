import { Router } from 'express';

import {
  activityCategories,
  activityStatuses,
  emotionOptions,
  expenseCategories,
  mealRatings,
  mealTypes,
  missedReasons,
  moodOptions,
  paymentMethods,
} from '../../common/constants.js';

// Fixed option lists, so the app and API agree on every enum value
export const metaRouter = Router();

metaRouter.get('/', (_req, res) => {
  res.json({
    expenseCategories,
    paymentMethods,
    activityCategories,
    activityStatuses,
    missedReasons,
    moods: moodOptions,
    emotions: emotionOptions,
    mealTypes,
    mealRatings,
  });
});
