const { getSupabase } = require("./supabase");

/**
 * Verify JWT token and get user
 * @param {string} token - JWT token from Authorization header
 * @returns {Promise<object|null>} User object or null
 */
async function verifyToken(token) {
  if (!token) return null;
  
  try {
    const supabase = getSupabase();
    const { data: { user }, error } = await supabase.auth.getUser(token.replace("Bearer ", ""));
    
    if (error) {
      console.error("Token verification error:", error.message);
      return null;
    }
    
    return user;
  } catch (err) {
    console.error("Auth error:", err.message);
    return null;
  }
}

/**
 * Get current user from request
 * @param {object} req - Express request object
 * @returns {Promise<object|null>} User object or null
 */
async function getCurrentUser(req) {
  const authHeader = req.headers.authorization;
  if (!authHeader) return null;
  
  return verifyToken(authHeader);
}

module.exports = { verifyToken, getCurrentUser };
