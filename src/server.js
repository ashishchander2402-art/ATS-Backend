require("dotenv").config();
const connectDB = require("./config/database");
const {
  verifyEmailConnection,
} = require("./services/email.service");
const app = require("./app");

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  await connectDB();
  await verifyEmailConnection();

  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });
};

startServer();