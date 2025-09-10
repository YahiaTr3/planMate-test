// const mongoose = require("mongoose");
// const app = require("./App");
// const ConnectDB = require("./config/config");

// ConnectDB()
// .then(() => {
//   app.listen(5000, () => console.log("Server running on port 5000"));
// })
// .catch(err => console.error(err));

const app = require("./App");
const ConnectDB = require("./config/config");

const PORT = process.env.PORT || 5000;

ConnectDB()
  .then(() => {
    app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
  })
  .catch(err => console.error(err));
