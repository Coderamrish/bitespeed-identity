function validateIdentifyBody(req, res, next) {
  const { email, phoneNumber } = req.body;

  const cleanEmail =
    email !== undefined && email !== null && String(email).trim() !== ""
      ? String(email).trim()
      : null;

  const cleanPhone =
    phoneNumber !== undefined &&
    phoneNumber !== null &&
    String(phoneNumber).trim() !== ""
      ? String(phoneNumber).trim()
      : null;

  if (cleanEmail === null && cleanPhone === null) {
    return res.status(400).json({
      error: "At least one of email or phoneNumber must be provided.",
    });
  }
  // Pass sanitised values to next handler
  req.body = { email: cleanEmail, phoneNumber: cleanPhone };
  next();
}
module.exports = { validateIdentifyBody };