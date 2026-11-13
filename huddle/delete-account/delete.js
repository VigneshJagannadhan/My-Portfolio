(function () {
  // TODO before merging / deploying (see PR #5 checklist):
  // 1. Set API_BASE to the real Huddle API base URL, no trailing slash.
  //    Until then every submit fails with "Could not reach the server".
  // 2. The API must allow CORS from the portfolio origin for
  //    POST /api/account/delete-request (Content-Type: application/json).
  // 3. Test end to end: success, 400, 401, 429 responses.
  // 4. Only then point the Play Console data deletion URL at this page.
  var API_BASE = 'https://REPLACE_WITH_API_BASE_URL';
  var ENDPOINT = '/api/account/delete-request';

  var form = document.getElementById('delete-form');
  var button = document.getElementById('delete-submit');
  var status = document.getElementById('delete-status');

  function show(message, isError) {
    status.textContent = message;
    status.style.color = isError ? '#fb7185' : 'var(--accent)';
  }

  form.addEventListener('submit', function (event) {
    event.preventDefault();

    var identifier = form.identifier.value.trim();
    var password = form.password.value;
    var confirm = form.confirm.value.trim();

    if (!identifier || !password) {
      show('Enter your email or phone number and your password.', true);
      return;
    }
    if (confirm !== 'DELETE') {
      show('Type DELETE in capital letters to confirm.', true);
      return;
    }

    button.disabled = true;
    show('Deleting your account...', false);

    fetch(API_BASE + ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ identifier: identifier, password: password, confirm: confirm }),
      credentials: 'omit',
      cache: 'no-store'
    })
      .then(function (res) {
        if (res.ok) {
          form.reset();
          form.hidden = true;
          show('Your Huddle account and data have been deleted.', false);
          return;
        }
        if (res.status === 429) {
          show('Too many attempts. Please try again later.', true);
        } else if (res.status === 401) {
          show('Invalid credentials. Check your details and try again. If you use a phone number shared with another account, email us instead (see below).', true);
        } else if (res.status === 400) {
          show('Check that your email or phone number is valid and that you typed DELETE.', true);
        } else {
          show('Something went wrong. Please try again later.', true);
        }
        button.disabled = false;
      })
      .catch(function () {
        show('Could not reach the server. Please try again later.', true);
        button.disabled = false;
      });
  });
})();
