import { json } from '../../lib/http.js';

// Public, non-secret settings for the frontend.
export const onRequestGet = ({ env }) => json({ turnstileSiteKey: env.TURNSTILE_SITE_KEY });
