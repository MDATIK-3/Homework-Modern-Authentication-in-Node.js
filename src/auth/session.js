function getSessionUserId(req) {
  if (!req || !req.session) return null;
  return req.session.userId || null;
}

function setSessionUserId(req, userId) {
  if (!req.session) return;
  req.session.userId = userId;
}

async function destroySession(req) {
  return new Promise((resolve) => {
    if (!req.session) return resolve();
    req.session.destroy(() => resolve());
  });
}

module.exports = { getSessionUserId, setSessionUserId, destroySession };

