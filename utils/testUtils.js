const Task = require("../models/taskModel");
const User = require("../models/userModel");
const jwt = require("jsonwebtoken");
const bcrypt = require("bcryptjs");
const request = require("supertest");
const app = require("../App");

const mockValidSignup = () => {
    User.findOne.mockReturnValueOnce(null).mockReturnValueOnce(null);
    bcrypt.genSalt.mockResolvedValue("fakeSalt");
    bcrypt.hash.mockResolvedValue("hashedPassword");
};

const mockRequest = (data = {}) => ({
    body: {},
    params: {},
    query: {},
    ...data
});

const mockResponse = () => {
    return {
        status: jest.fn().mockReturnThis(),
        json: jest.fn()
    };
};

const createUser = async (overrides = {}) => {
    return User.create({
        name: "Yahia",
        email: "tryahia.208@gmail.com",
        password: await bcrypt.hash("yahiamo99", 10),
        role : "User",
        ...overrides
    });
};

const createTask = (userId, overrides = {}) => {
    return Task.create({
        title: "Sample Task",
        description: "task description",
        priority: "High",
        status: "Pending",
        dueDate: new Date(),
        user: userId,
        ...overrides
    });
};

const testToken = (userId, role = "User") =>
    jwt.sign({ userId, role }, process.env.JWT_SECRET || "testsecret");

const testSignupUser = (data) => request(app).post("/api/users/signup").send(data);
const testLoginUser = (data) => request(app).post("/api/users/login").send(data);


module.exports = {
    mockValidSignup,
    mockRequest,
    mockResponse,
    createUser,
    createTask,
    testToken,
    testSignupUser,
    testLoginUser
}