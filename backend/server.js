const express = require("express");

const app = express();

app.use(express.json());

app.get("/", (req, res) => {
  res.send("Express server is working!");
});

app.get("/api/test", (req, res) => {
  res.json({
    message: "Port 5000 is working successfully!",
  });
});

const PORT = 5000;

const server = app.listen(PORT, "127.0.0.1", () => {
  console.log(`Server running at http://127.0.0.1:${PORT}`);
});

server.on("error", (error) => {
  console.log("Server error:", error);
});
