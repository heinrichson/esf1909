import { error } from '../../../lib/http.js';
import { isAuthenticated } from '../../../lib/auth.js';

export async function onRequest({ request, env, next }) {
  if (!(await isAuthenticated(request, env))) return error(401, 'Log venligst ind.');
  return next();
}
