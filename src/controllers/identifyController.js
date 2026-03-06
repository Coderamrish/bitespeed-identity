const { identifyContact } = require("../services/identityService");

function identify(req, res, next) {
  try {
    const { email, phoneNumber } = req.body;
    const contact = identifyContact(email || null, phoneNumber || null);
    res.status(200).json({ contact });
  } catch (err) {
    next(err);
  }
}

module.exports = { identify };