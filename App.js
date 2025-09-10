// const express = require("express");
// require("dotenv").config();
// const connectDB = require("./config/config");
// const authRoutes = require("./routes/authRoutes");
// const userRoutes = require("./routes/userRoutes");
// const taskRoutes = require("./routes/taskRoutes");
// const cors = require("cors");

// const app = express();
// app.use(cors({
//     origin : process.env.BASE_API_URL,
//     Credential : true
// }));
// // connectDB();
// // const port = process.env.Port;

// app.use(express.json());


// app.use("/api/users" , authRoutes);
// app.use("/api/users" , userRoutes);
// app.use("/api/tasks" , taskRoutes);

// // app.listen(port , ()=> {
// //     console.log(`server is running on port ${port}`);
// // }) 

const express = require("express");
require("dotenv").config();
const authRoutes = require("./routes/authRoutes");
const userRoutes = require("./routes/userRoutes");
const taskRoutes = require("./routes/taskRoutes");
const cors = require("cors");
// const ConnectDB = require("./config/config");

const app = express();
// ConnectDB();
app.use(cors({
    origin: process.env.BASE_API_URL,
    credentials: true
}));

app.use(express.json());

// const PORT = 5000 || process.env.PORT

// app.listen(PORT, () => console.log(`Server running on port ${PORT}`));

// Routes
app.use("/api/users", authRoutes);
app.use("/api/users", userRoutes);
app.use("/api/tasks", taskRoutes);

module.exports = app; 
