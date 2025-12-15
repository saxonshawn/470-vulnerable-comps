const express = require("express");
const _ = require("lodash");
const { FLAG } = require("./flag");

const app = express();
app.use(express.json());
app.use(express.static("public"));

// IMPORTANT: do NOT define isAdmin as an own property initially
let users = {
  guest: { role: "guest" }
};

app.get("/api/profile", (req, res) => {
  res.json({ user: users.guest });
});

app.post("/api/update", (req, res) => {
  // Expect: { "keys": ["a.b.c"], "vals": ["value"] }
  // Vulnerability: lodash.zipObjectDeep() can write to __proto__ paths in old versions
  const body = req.body || {};
  const keys = body.keys || [];
  const vals = body.vals || [];

  _.zipObjectDeep(keys, vals); // <-- pollution happens HERE if keys include "__proto__.isAdmin"

  res.json({ status: "updated" });
});

app.get("/api/admin", (req, res) => {
  // This is the intentional vulnerability: trusting prototype-inherited isAdmin
  const isAdmin = !!users.guest.isAdmin; // if polluted prototype sets it true, this becomes true

  if (isAdmin) {
    return res.json({ flag: FLAG });
  }
  return res.status(403).json({ error: "Admins only" });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`CTF running on http://localhost:${PORT}`);
});

