import app from "./src/app.js";
import connectDB from "./src/config/database.js";

connectDB();

app.listen(5000, () => {
  console.log("Server running on port number:5000");
});
