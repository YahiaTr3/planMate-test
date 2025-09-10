const request = require("supertest");
const mongoose = require("mongoose");
const app = require("../../App");
const User = require("../../models/userModel");
const bcrypt = require("bcryptjs");
const { createUser, testSignupUser, testLoginUser } = require("../../utils/testUtils");

beforeAll(async () => {
    await mongoose.connect("mongodb://127.0.0.1:27017/planmate_test");
});

beforeEach(async () => {
    await User.deleteMany({});
});

afterAll(async () => {
    await mongoose.connection.close();
});

describe("integration - SignupUser", () => {
    it("should return 400 if passwords do not match", async () => {
        const res = await testSignupUser({
            name: "Yahiajj",
            email: "tryahia.208@gmail.com",
            password: "yahiamo99",
            passwordC: "yahiamo"
        });
        expect(res.status).toBe(400);
        expect(res.body).toEqual({ passwordC: "passwords do not match" });
    });

    it("should return 400 if name is already exits", async () => {
        await createUser({
            name: "Yahia",
            email: "tryahia.210@gmail.com"
        });

        const res = await testSignupUser({
            name: "Yahia",
            email: "tryahia.209@gmail.com",
            password: "yahiamo99",
            passwordC: "yahiamo99",
        });

        expect(res.status).toBe(400);
        expect(res.body).toEqual({ name: "userName is used" });
    });

    it("should return 400 if email is already exits", async () => {
        await createUser({
            name: "Yahiaiouu",
            email: "tryahia.200@gmail.com",
            password: "yahiamo99",
        });

        const res = await testSignupUser({
            name: "Yahiaio",
            email: "tryahia.200@gmail.com",
            password: "yahiamo99",
            passwordC: "yahiamo99"
        });

        expect(res.status).toBe(400);
        expect(res.body).toEqual({ email: "email is used" });
    });

    it("should return 200 and create user successfully", async () => {
        const res = await testSignupUser({
            name: "NewUser",
            email: "newuser@example.com",
            password: "password123",
            passwordC: "password123"
        });

        expect(res.status).toBe(200);

        expect(res.body).toHaveProperty("user");
        expect(res.body).toHaveProperty("token");

        const userInDb = await User.findOne({ email: "newuser@example.com" });
        expect(userInDb).not.toBeNull();
        expect(userInDb.password).not.toBe("password123");
    });
});

describe("integration - LoginUser", () => {
    it("should return 400 if validation fails", async () => {
        const res = await testLoginUser({
            name: "",
            email: "",
            password: ""
        });

        expect(res.status).toBe(400);
        expect(res.body).toEqual({
            name: "name is required",
            email: "email is required",
            password: "password is required",
        })
    })

    it("should return 400 if user not found", async () => {
        await createUser({
            email : "tryahia.100@gmail.com"
        });

        const res = await testLoginUser({
            name: "Yahia",
            email: "tryahia.209@gmail.com",
            password: "yahiamo99"
        });

        expect(res.status).toBe(400);
        expect(res.body).toEqual({ invalidAuth: "invalid email or password" })
    })

    it("should return 400 if userName does not match", async () => {
        await createUser();

        const res = await testLoginUser({
            name: "Mohi",
            email: "tryahia.208@gmail.com",
            password: "yahiamo99"
        });

        expect(res.status).toBe(400);
        expect(res.body).toEqual({ name: "name is not found" })
    })

    it("should return 400 if password is invalid", async () => {
        await createUser();

        const res = await testLoginUser({
            name: "Yahia",
            email: "tryahia.208@gmail.com",
            password: "yahiamo88"
        });

        expect(res.status).toBe(400);
        expect(res.body).toEqual({ invalidAuth: "invalid email or password" })
    })


it("should return 200 with user and token on success", async () => {
    const user = await createUser({
        name: "NewUser",
        email: "newuser@example.com",
    });

    const res = await testLoginUser({
        name: "NewUser",
        email: "newuser@example.com",
        password: "yahiamo99"
    });

    expect(res.status).toBe(200);
    expect(res.body).toHaveProperty("user");
    expect(res.body).toHaveProperty("token");
});

})

