const express = require("express");
const router = express.Router();

const MOCK_DATABASE = {
  javascript: [
    {
      title: "MDN Web Docs - JavaScript",
      url: "https://developer.mozilla.org/en-US/docs/Web/JavaScript",
      snippet: "JavaScript (JS) is a lightweight, interpreted, or just-in-time compiled programming language with first-class functions.",
    },
    {
      title: "JavaScript.info",
      url: "https://javascript.info",
      snippet: "The Modern JavaScript Tutorial. How it's done now. From the basics to advanced topics with simple, but detailed explanations.",
    },
  ],
  nodejs: [
    {
      title: "Node.js Official Documentation",
      url: "https://nodejs.org/en/docs",
      snippet: "Node.js is a JavaScript runtime built on Chrome's V8 JavaScript engine for building scalable network applications.",
    },
    {
      title: "Node.js Best Practices",
      url: "https://github.com/goldbergyoni/nodebestpractices",
      snippet: "The largest Node.js best practices list. Covers error handling, code style, testing, security and more.",
    },
  ],
  python: [
    {
      title: "Python Official Documentation",
      url: "https://docs.python.org/3/",
      snippet: "Python is a versatile, high-level programming language known for its simplicity and readability.",
    },
  ],
  react: [
    {
      title: "React Documentation",
      url: "https://react.dev",
      snippet: "React is the library for web and native user interfaces. Build user interfaces out of individual pieces called components.",
    },
  ],
  express: [
    {
      title: "Express.js Documentation",
      url: "https://expressjs.com",
      snippet: "Fast, unopinionated, minimalist web framework for Node.js. Provides a robust set of features for web and mobile applications.",
    },
  ],
};

function searchMock(query) {
  const lowerQuery = query.toLowerCase();
  let results = [];

  for (const [keyword, data] of Object.entries(MOCK_DATABASE)) {
    if (lowerQuery.includes(keyword)) {
      results = results.concat(data);
    }
  }

  if (results.length === 0) {
    results = [
      {
        title: `Search results for: "${query}"`,
        url: `https://www.google.com/search?q=${encodeURIComponent(query)}`,
        snippet: `No mock results found for "${query}". In production, this would return real search results via a search API.`,
      },
      {
        title: `Stack Overflow - ${query}`,
        url: `https://stackoverflow.com/search?q=${encodeURIComponent(query)}`,
        snippet: `Community answers related to "${query}" on Stack Overflow.`,
      },
    ];
  }

  return results;
}

router.post("/", (req, res) => {
  const { query, limit = 5 } = req.body;

  if (!query || typeof query !== "string" || query.trim() === "") {
    return res.status(400).json({ error: "Field 'query' is required and must be a non-empty string." });
  }

  const results = searchMock(query.trim()).slice(0, limit);

  res.json({
    success: true,
    query: query.trim(),
    total: results.length,
    source: "mock",
    results,
  });
});

module.exports = router;
