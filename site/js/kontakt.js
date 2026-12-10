import { api, notice } from './common.js';

const form = document.getElementById('contact-form');
const status = document.getElementById('contact-status');
const button = form.querySelector('button');
let widgetId;

// Turnstile loads with render=explicit; wait for it, then render with the site key from the API.
const { turnstileSiteKey } = await api('/api/config');
await new Promise((resolve) => {
  const check = () => (window.turnstile ? resolve() : setTimeout(check, 50));
  check();
});
widgetId = turnstile.render('#turnstile', { sitekey: turnstileSiteKey, language: 'da' });

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  if (!form.reportValidity()) return;
  const data = Object.fromEntries(new FormData(form));
  data.turnstile = turnstile.getResponse(widgetId);
  if (!data.turnstile) return notice(status, 'Vent venligst på robot-tjekket.', false);
  button.disabled = true;
  try {
    await api('/api/contact', { method: 'POST', body: data });
    form.reset();
    notice(status, 'Tak for din besked! Vi vender tilbage hurtigst muligt.', true);
  } catch (err) {
    notice(status, err.message, false);
  } finally {
    button.disabled = false;
    turnstile.reset(widgetId);
  }
});
