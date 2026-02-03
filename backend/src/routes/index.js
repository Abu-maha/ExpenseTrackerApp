const express = require("express");

const { getRoot } = require("../controllers/rootController");
const { getHealth } = require("../controllers/healthController");
const { getTime } = require("../controllers/timeController");
const { getOpenApiSpec, getApiDocs } = require("../controllers/docsController");
const expenseRoutes = require("./expenses");
const authRoutes = require("./auth");

const router = express.Router();

router.get("/", getRoot);
router.get("/health", getHealth);
router.get("/api/time", getTime);
router.get("/openapi.json", getOpenApiSpec);
router.get("/api-docs", getApiDocs);
router.use("/api/auth", authRoutes);
router.use("/api/expenses", expenseRoutes);

module.exports = router;

