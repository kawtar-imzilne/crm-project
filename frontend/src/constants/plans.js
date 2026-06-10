/**
 * Available subscription plan names.
 *
 * refactor-later: Replace this static list with an API call to
 * a `plans` database table.  The shape (value array) should stay
 * the same so consuming components do not need changes.
 */
const PLANS = [
  'basic',
  'starter',
  'standard',
  'professional',
  'business',
  'premium',
  'advanced',
  'enterprise',
  'vip',
  'custom',
];

export default PLANS;
