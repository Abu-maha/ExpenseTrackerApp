const express = require("express");
const cors = require("cors");
const morgan = require("morgan");

const apiRouter = require("./routes");
const { notFound } = require("./middleware/notFound");
const { errorHandler } = require("./middleware/errorHandler");

const app = express();

app.disable("x-powered-by");
app.use(cors());
app.use(express.json({ limit: "1mb" }));
app.use(morgan("dev"));

app.use("/", apiRouter);

app.use(notFound);
app.use(errorHandler);

module.exports = app;

