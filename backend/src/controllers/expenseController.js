const { ExpenseModel } = require("../models/expenseModel");

const { getCurrentUser } = require("../lib/auth");

/**
 * Get user ID from request - uses auth token or falls back to header for development
 */
async function getUserId(req) {
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith("Bearer ")) {
    const user = await getCurrentUser(req);
    if (user) return user.id;
  }
  // Fallback for development without auth
  return req.headers["x-user-id"] || "user-1";
}

/**
 * Get all expenses
 */
async function getExpenses(req, res) {
  try {
    const userId = await getUserId(req);
    const { startDate, endDate } = req.query;
    
    const filters = {};
    if (startDate) filters.startDate = startDate;
    if (endDate) filters.endDate = endDate;
    
    const expenses = await ExpenseModel.findAll(userId, filters);
    res.status(200).json({ data: expenses });
  } catch (error) {
    console.error("Error fetching expenses:", error);
    res.status(500).json({ error: "Failed to fetch expenses" });
  }
}

/**
 * Get a single expense by ID
 */
async function getExpense(req, res) {
  try {
    const { id } = req.params;
    const userId = await getUserId(req);
    const expense = await ExpenseModel.findById(id, userId);

    if (!expense) {
      return res.status(404).json({ error: "Expense not found" });
    }

    res.status(200).json({ data: expense });
  } catch (error) {
    console.error("Error fetching expense:", error);
    res.status(500).json({ error: "Failed to fetch expense" });
  }
}

/**
 * Create a new expense
 */
async function createExpense(req, res) {
  try {
    const { amount, description, category, date } = req.body;

    if (!amount || !description || !category || !date) {
      return res.status(400).json({
        error: "Missing required fields: amount, description, category, date",
      });
    }

    const userId = await getUserId(req);
    const expense = await ExpenseModel.create(
      { amount, description, category, date },
      userId
    );

    res.status(201).json({ data: expense });
  } catch (error) {
    console.error("Error creating expense:", error);
    res.status(500).json({ error: "Failed to create expense" });
  }
}

/**
 * Update an expense
 */
async function updateExpense(req, res) {
  try {
    const { id } = req.params;
    const userId = await getUserId(req);
    const expense = await ExpenseModel.update(id, req.body, userId);

    if (!expense) {
      return res.status(404).json({ error: "Expense not found" });
    }

    res.status(200).json({ data: expense });
  } catch (error) {
    console.error("Error updating expense:", error);
    res.status(500).json({ error: "Failed to update expense" });
  }
}

/**
 * Delete an expense
 */
async function deleteExpense(req, res) {
  try {
    const { id } = req.params;
    const userId = await getUserId(req);
    await ExpenseModel.delete(id, userId);

    res.status(204).send();
  } catch (error) {
    console.error("Error deleting expense:", error);
    res.status(500).json({ error: "Failed to delete expense" });
  }
}

/**
 * Get expense summary
 */
async function getExpenseSummary(req, res) {
  try {
    const userId = await getUserId(req);
    const { groupBy } = req.query;

    if (groupBy === "category" || !groupBy) {
      const summary = await ExpenseModel.getSummaryByCategory(userId);
      res.status(200).json({ data: summary });
    } else {
      res.status(400).json({ error: "Invalid groupBy parameter" });
    }
  } catch (error) {
    console.error("Error fetching expense summary:", error);
    res.status(500).json({ error: "Failed to fetch expense summary" });
  }
}

module.exports = {
  getExpenses,
  getExpense,
  createExpense,
  updateExpense,
  deleteExpense,
  getExpenseSummary,
};
