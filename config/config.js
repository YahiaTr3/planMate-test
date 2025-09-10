const mongoose = require("mongoose");

const ConnectDB = async() => {
    try{
    await mongoose.connect(process.env.CONNECT_DB_URL);
    console.log("connected to mongodb");

    }catch(error){
        console.log("failed to connect to mongodb");
    }

}

module.exports = ConnectDB;