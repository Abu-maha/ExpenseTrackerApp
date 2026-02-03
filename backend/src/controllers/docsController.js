const { getSpec } = require("../openapi");
const { getSwaggerHtml } = require("../lib/swagger-ui-html");

function getOpenApiSpec(req, res) {
  const port = req.socket?.localPort || process.env.PORT || 3000;
  res.status(200).json(getSpec(port));
}

function getApiDocs(req, res) {
  res.status(200).type("html").send(getSwaggerHtml());
}

module.exports = { getOpenApiSpec, getApiDocs };

