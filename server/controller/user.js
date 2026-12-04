export async function createUser(req, res) {
  res.json({ apiData: req.apiData });
}

export async function userLimitReferences(req, res) {
  res.json({ message: 'Plan currently available' });
}

export async function userLimitQuotes(req, res) {
  res.json({ message: 'Plan currently available' });
}
