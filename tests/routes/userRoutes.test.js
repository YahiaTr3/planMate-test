const request = require("supertest");
const app = require("../../App");
const mongoose = require("mongoose");
const User = require("../../models/userModel");
const { createUser, mockResponse, mockRequest } = require("../../utils/testUtils");
const { EditUser } = require("../../controllers/userController");

const token =
    "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOiI2OGJkNmFlN2RmMWM1MThjMjZjZjljZDIiLCJyb2xlIjoiQWRtaW4iLCJpYXQiOjE3NTcyNDU5MjV9.Q2YLPhIJO2Ml6ogaa_jrqAkFoRwTL3XVyhBC_n6uTOY";

const fakeId = "64f8c0e1234567890abcd123";

beforeAll(async () => {
    await mongoose.connect("mongodb://127.0.0.1:27017/planmate_test");
});

beforeEach(async () => {
    await User.deleteMany({});
});

afterAll(async () => {
    await mongoose.connection.close();
});

describe("integration test - GetAllUsers", () => {
    it("should return 404 if no users found with role 'User'", async () => {
        const res = await request(app)
            .get("/api/users/all-users")
            .set("Authorization", `Bearer ${token}`);

        expect(res.status).toBe(404);
        expect(res.body).toEqual({ message: "There are no users with role 'User'" });
    });

    it("should return 200 and list of users with role 'User'", async () => {
        const user1 = await createUser({
            name: "User One",
            email: "user1@gmail.com"
        })

        const res = await request(app)
            .get("/api/users/all-users")
            .set("Authorization", `Bearer ${token}`);

        expect(res.status).toBe(200);
        expect(res.body.length).toBeGreaterThanOrEqual(1);
        expect(res.body).toEqual(
            expect.arrayContaining([
                expect.objectContaining({ _id: user1._id.toString() })
            ])
        );
    });
});

describe("integration test - DeleteUser", () => {
    let user;

    beforeEach(async () => {
        user = await createUser({
            name: "Test User",
            email: "testuser@example.com"
        })
    });

    it("should return 404 if user not found", async () => {
        const res = await request(app)
            .delete(`/api/users/${fakeId}`)
            .set("Authorization", `Bearer ${token}`);

        expect(res.status).toBe(404);
        expect(res.body).toEqual({ message: "user not found" });
    });

    it("should delete user successfully and return 200", async () => {
        const user = await createUser();
        const res = await request(app)
            .delete(`/api/users/${user._id}`)
            .set("Authorization", `Bearer ${token}`);

        expect(res.status).toBe(200);
        expect(res.body).toEqual({ message: "user deleted successfully" });

        const checkUser = await User.findById(user._id);
        expect(checkUser).toBeNull();
    });
});


describe("Integration Test - GetUser", () => {
    it("should return 200 and user if found", async () => {
        const user = await createUser({
            name: "Integration User",
            email: "integration@test.com"
        });

        const res = await request(app)
            .get(`/api/users/user/${user._id}`)
            .set("Authorization", `Bearer ${token}`);

        expect(res.status).toBe(200);
        expect(res.body).toHaveProperty("_id", user._id.toString());
        expect(res.body).toHaveProperty("email", "integration@test.com");
    });

    it("should return 404 if user not found", async () => {
        const res = await request(app)
            .get(`/api/users/user/${fakeId}`)
            .set("Authorization", `Bearer ${token}`);

        expect(res.status).toBe(404);
        expect(res.body).toEqual({ message: "user not found" });
    });
});

describe("Integration test - EditUser", () => {
    it("should return 400 if no fields provided", async () => {
        const user = await createUser({ email: "no-fields@gmail.com" });
        const res = await request(app)
            .put(`/api/users/update-user/${user._id}`)
            .set("Authorization", `Bearer ${token}`)
            .send({});
        expect(res.status).toBe(400);
        expect(res.body).toEqual({
            message: "At least one of name, email, or password is required",
        });
    });

    it("should return 400 if passwords do not match", async () => {
        const user = await createUser({ email: "pw-mismatch@gmail.com" });
        const res = await request(app)
            .put(`/api/users/update-user/${user._id}`)
            .set("Authorization", `Bearer ${token}`)
            .send({ password: "1234", passwordC: "5678" });
        expect(res.status).toBe(400);
        expect(res.body).toEqual({ passwordC: "Passwords do not match" });
    });

    it("should return 400 if email is already in use", async () => {
        await createUser({ email: "taken@gmail.com" });
        const user = await createUser({ email: "free@gmail.com" });

        const res = await request(app)
            .put(`/api/users/update-user/${user._id}`)
            .set("Authorization", `Bearer ${token}`)
            .send({ email: "taken@gmail.com" });

        expect(res.status).toBe(400);
        expect(res.body).toEqual({
            message: "Email is already in use by another user",
        });
    });

    it("should return 404 if user not found", async () => {
        const fakeId = "64f8c0e1234567890abcd123";
        const res = await request(app)
            .put(`/api/users/update-user/${fakeId}`)
            .set("Authorization", `Bearer ${token}`)
            .send({ name: "NotFound" });

        expect(res.status).toBe(404);
        expect(res.body).toEqual({ message: "User not found" });
    });

    it("should update user name successfully", async () => {
        const user = await createUser({ email: "update-name@gmail.com" });

        const res = await request(app)
            .put(`/api/users/update-user/${user._id}`)
            .set("Authorization", `Bearer ${token}`)
            .send({ name: "Updated Name" });

        expect(res.status).toBe(200);
        expect(res.body).toMatchObject({
            _id: user._id.toString(),
            name: "Updated Name",
        });
    });

    it("should update user password successfully", async () => {
        const user = await createUser({ email: "update-pass@gmail.com" });

        const res = await request(app)
            .put(`/api/users/update-user/${user._id}`)
            .set("Authorization", `Bearer ${token}`)
            .send({ password: "newpass123", passwordC: "newpass123" });

        expect(res.status).toBe(200);
        expect(res.body).toHaveProperty("_id", user._id.toString());

        const updatedUser = await User.findById(user._id);
        expect(updatedUser.password).not.toBe("newpass123");
    });
});
