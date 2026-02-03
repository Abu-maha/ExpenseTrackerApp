/**
 * OpenAPI 3.0 spec for the REST API. Pass port to set the server URL.
 */
function getSpec(port) {
  const base = `http://localhost:${port}`;
  return {
    openapi: "3.0.0",
    info: {
      title: "Expense Tracker API",
      version: "1.0.0",
      description: "REST API for expense tracking with Supabase backend.",
    },
    servers: [{ url: base }],
    paths: {
      "/": {
        get: {
          summary: "Root",
          description: "Welcome message and links to other resources.",
          responses: {
            "200": {
              description: "OK",
              content: {
                "application/json": {
                  schema: {
                    type: "object",
                    properties: {
                      message: { type: "string" },
                      _links: {
                        type: "object",
                        properties: {
                          self: { type: "string", format: "uri" },
                          health: { type: "string", format: "uri" },
                          time: { type: "string", format: "uri" },
                          openapi: { type: "string", format: "uri" },
                          "api-docs": { type: "string", format: "uri" },
                          expenses: { type: "string", format: "uri" },
                        },
                      },
                    },
                  },
                },
              },
            },
          },
        },
      },
      "/health": {
        get: {
          summary: "Health check",
          responses: {
            "200": {
              description: "OK",
              content: {
                "application/json": {
                  schema: {
                    type: "object",
                    properties: {
                      status: { type: "string", example: "ok" },
                      timestamp: { type: "string", format: "date-time" },
                    },
                  },
                },
              },
            },
          },
        },
      },
      "/api/time": {
        get: {
          summary: "Current time",
          responses: {
            "200": {
              description: "OK",
              content: {
                "application/json": {
                  schema: {
                    type: "object",
                    properties: {
                      iso: { type: "string", format: "date-time" },
                      unix: { type: "integer", description: "Unix ms" },
                    },
                  },
                },
              },
            },
          },
        },
      },
      "/api/expenses": {
        get: {
          summary: "List all expenses",
          description: "Retrieve all expenses for the authenticated user",
          responses: {
            "200": {
              description: "OK",
              content: {
                "application/json": {
                  schema: {
                    type: "object",
                    properties: {
                      data: {
                        type: "array",
                        items: { type: "object", properties: { id: { type: "string" }, amount: { type: "number" }, description: { type: "string" }, category: { type: "string" }, date: { type: "string" } } }
                      }
                    }
                  }
                }
              }
            }
          }
        },
        post: {
          summary: "Create expense",
          description: "Create a new expense entry",
          requestBody: {
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  required: ["amount", "description", "category", "date"],
                  properties: {
                    amount: { type: "number" },
                    description: { type: "string" },
                    category: { type: "string" },
                    date: { type: "string", format: "date" }
                  }
                }
              }
            }
          },
          responses: {
            "201": {
              description: "Created"
            }
          }
        }
      },
      "/api/expenses/{id}": {
        get: {
          summary: "Get expense",
          description: "Retrieve a single expense by ID",
          parameters: [
            { name: "id", in: "path", required: true, schema: { type: "string" } }
          ],
          responses: {
            "200": {
              description: "OK"
            },
            "404": {
              description: "Not found"
            }
          }
        },
        put: {
          summary: "Update expense",
          description: "Update an existing expense",
          parameters: [
            { name: "id", in: "path", required: true, schema: { type: "string" } }
          ],
          responses: {
            "200": {
              description: "OK"
            },
            "404": {
              description: "Not found"
            }
          }
        },
        delete: {
          summary: "Delete expense",
          description: "Delete an expense by ID",
          parameters: [
            { name: "id", in: "path", required: true, schema: { type: "string" } }
          ],
          responses: {
            "204": {
              description: "No content"
            },
            "404": {
              description: "Not found"
            }
          }
        }
      },
      "/api/expenses/summary": {
        get: {
          summary: "Get expense summary",
          description: "Get expense summary by category or time period",
          parameters: [
            { name: "groupBy", in: "query", schema: { type: "string", enum: ["category", "month"] } }
          ],
          responses: {
            "200": {
              description: "OK"
            }
          }
        }
      }
    },
    components: {
      schemas: {
        Error: {
          type: "object",
          properties: {
            error: { type: "string" },
            id: { type: "integer" },
            path: { type: "string" },
          },
        },
        Expense: {
          type: "object",
          properties: {
            id: { type: "string" },
            amount: { type: "number" },
            description: { type: "string" },
            category: { type: "string" },
            date: { type: "string", format: "date" },
            created_at: { type: "string", format: "date-time" }
          }
        }
      },
    },
  };
}

module.exports = { getSpec };
