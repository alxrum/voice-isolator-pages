'use strict';
// Filled after publication by the authorized forms_create.py step, never guessed.
const FORMS = {
  uninstall: {id: '1FAIpQLScxDeGZsrzVUwnQtdbw7qxy0ISa1yVZcIpEOMeEEtGpiLq-Fw', reason: 'entry.120657242', details: 'entry.1969445338'},
  feedback: {id: '1FAIpQLSclUi7UIp3lQ4T3FarPfLGpupYyYqIOut7yE_EfJQzPr3Uxeg', details: 'entry.1684545653'},
};

const form = document.querySelector('form[data-form]');
const status = document.getElementById('form-status');
const details = document.getElementById('details');
const button = form.querySelector('button[type="submit"]');
let sending = false;
details.addEventListener('input', () => details.setCustomValidity(''));

form.addEventListener('submit', async event => {
  event.preventDefault();
  if (sending) return;
  const kind = form.dataset.form;
  const comment = details.value.trim();
  if (kind === 'feedback' && !comment) {
    details.setCustomValidity('Please tell us what should be better.');
    details.reportValidity();
    return;
  }
  if (!form.reportValidity()) return;
  const reason = form.querySelector('input[name="reason"]:checked')?.value || '';
  const config = FORMS[kind];
  if (!config?.id || !config.details || (kind === 'uninstall' && !config.reason)) {
    status.textContent = 'Feedback isn’t available yet. Please try again later.';
    return;
  }
  const data = new FormData();
  if (config.reason && reason) data.append(config.reason, reason);
  if (comment) data.append(config.details, comment);
  sending = true;
  button.disabled = true;
  status.textContent = 'Sending…';
  try {
    // Google Forms has no cross-origin read access. Resolve only proves dispatch,
    // not a readable server receipt; setup checks verify actual responses via API.
    await fetch(`https://docs.google.com/forms/d/e/${encodeURIComponent(config.id)}/formResponse`, {
      method: 'POST', mode: 'no-cors', credentials: 'omit', referrerPolicy: 'no-referrer', body: data,
    });
    form.hidden = true;
    status.textContent = 'Thank you for helping improve Voice Isolator.';
  } catch {
    status.textContent = 'Couldn’t send your feedback. Please try again. Your comment is still here.';
  } finally {
    sending = false;
    button.disabled = false;
  }
});
