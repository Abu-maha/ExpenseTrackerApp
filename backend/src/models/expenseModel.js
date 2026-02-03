const { getSupabase } = require("../lib/supabase");

/**
 * Expense model for Supabase operations
 */
class ExpenseModel {
  constructor() {
    this.supabase = getSupabase();
    this.tableName = "expenses";
  }

  /**
   * Get all expenses for a user with optional date filtering
   */
  async findAll(userId, filters = {}) {
    if (!this.supabase) {
      let mock = getMockExpenses();
      if (filters.startDate) {
        mock = mock.filter(e => e.date >= filters.startDate);
      }
      if (filters.endDate) {
        mock = mock.filter(e => e.date <= filters.endDate);
      }
      return mock;
    }

    let query = this.supabase
      .from(this.tableName)
      .select("*")
      .eq("user_id", userId);

    if (filters.startDate) {
      query = query.gte("date", filters.startDate);
    }
    if (filters.endDate) {
      query = query.lte("date", filters.endDate);
    }

    const { data, error } = await query.order("date", { ascending: false });

    if (error) throw error;
    return data;
  }

  /**
   * Get a single expense by ID
   */
  async findById(id, userId) {
    if (!this.supabase) {
      const mock = getMockExpenses().find((e) => e.id === id);
      return mock || null;
    }

    const { data, error } = await this.supabase
      .from(this.tableName)
      .select("*")
      .eq("id", id)
      .eq("user_id", userId)
      .single();

    if (error) {
      if (error.code === "PGRST116") return null;
      throw error;
    }
    return data;
  }

  /**
   * Create a new expense
   */
  async create(expenseData, userId) {
    if (!this.supabase) {
      const newExpense = {
        id: `mock-${Date.now()}`,
        ...expenseData,
        user_id: userId,
        created_at: new Date().toISOString(),
      };
      return newExpense;
    }

    const { data, error } = await this.supabase
      .from(this.tableName)
      .insert([{ ...expenseData, user_id: userId }])
      .select()
      .single();

    if (error) throw error;
    return data;
  }

  /**
   * Update an expense
   */
  async update(id, expenseData, userId) {
    if (!this.supabase) {
      const mock = getMockExpenses().find((e) => e.id === id);
      if (!mock) return null;
      return { ...mock, ...expenseData };
    }

    const { data, error } = await this.supabase
      .from(this.tableName)
      .update(expenseData)
      .eq("id", id)
      .eq("user_id", userId)
      .select()
      .single();

    if (error) {
      if (error.code === "PGRST116") return null;
      throw error;
    }
    return data;
  }

  /**
   * Delete an expense
   */
  async delete(id, userId) {
    if (!this.supabase) {
      return { success: true };
    }

    const { error } = await this.supabase
      .from(this.tableName)
      .delete()
      .eq("id", id)
      .eq("user_id", userId);

    if (error) throw error;
    return { success: true };
  }

  /**
   * Get expense summary by category
   */
  async getSummaryByCategory(userId) {
    if (!this.supabase) {
      return [
        { category: "Food", total: 150.0 },
        { category: "Transport", total: 50.0 },
        { category: "Entertainment", total: 75.0 },
      ];
    }

    const { data, error } = await this.supabase
      .from(this.tableName)
      .select("category, amount")
      .eq("user_id", userId);

    if (error) throw error;

    // Group by category
    const summary = {};
    data.forEach((item) => {
      if (!summary[item.category]) {
        summary[item.category] = 0;
      }
      summary[item.category] += item.amount;
    });

    return Object.entries(summary).map(([category, total]) => ({
      category,
      total: Math.round(total * 100) / 100,
    }));
  }
}

// Mock data for development without Supabase
function getMockExpenses() {
  return [
    {
      id: "1",
      user_id: "user-1",
      amount: 25.50,
      description: "Lunch at restaurant",
      category: "Food",
      date: "2024-01-15",
      created_at: "2024-01-15T12:00:00Z",
    },
    {
      id: "2",
      user_id: "user-1",
      amount: 45.00,
      description: "Monthly groceries",
      category: "Food",
      date: "2024-01-14",
      created_at: "2024-01-14T10:00:00Z",
    },
    {
      id: "3",
      user_id: "user-1",
      amount: 15.00,
      description: "Uber ride",
      category: "Transport",
      date: "2024-01-13",
      created_at: "2024-01-13T20:00:00Z",
    },
  ];
}

module.exports = { ExpenseModel: new ExpenseModel() };
