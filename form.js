// Static site, no server: turn the inquiry into a pre-filled email in the visitor's mail app.
// shortcut: relies on the visitor having a mail app; point the form at a form service (e.g. Formspree) to receive submissions directly.
const form = document.getElementById('contact-form');
form.addEventListener('submit', (e) => {
  e.preventDefault();
  const d = Object.fromEntries(new FormData(form));
  const subject = 'Introductory call request' + (d.organization ? ' — ' + d.organization : '');
  const body = `Name: ${d.name}\nEmail: ${d.email}\nOrganization: ${d.organization || '-'}\nTopic: ${d.topic}\n\n${d.message}`;
  location.href = `mailto:${form.dataset.to}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  document.getElementById('form-status').textContent =
    `Your email app should open with your message ready to send. If it doesn't, email us at ${form.dataset.to}.`;
});
