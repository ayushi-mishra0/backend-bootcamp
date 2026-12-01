const app = require('./app');

// We keep app.js (the routes) separate from server.js (starting the server).
// Why? Later, tests can import the app WITHOUT opening a real port.
const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`HealthAera-lite API listening on http://localhost:${PORT}`);
});
