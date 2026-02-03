function getRoot(req, res) {
  const base = `${req.protocol}://${req.get("host")}`;

  res.status(200).json({
    message: "Welcome to Expense Tracker API",
    _links: {
      self: base + "/",
      health: base + "/health",
      time: base + "/api/time",
      openapi: base + "/openapi.json",
      "api-docs": base + "/api-docs",
      expenses: base + "/api/expenses",
      "expenses-summary": base + "/api/expenses/summary",
    },
  });
}

module.exports = { getRoot };

