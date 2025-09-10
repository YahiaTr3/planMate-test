const { GetAllUsers, DeleteUser, GetUser, EditUser } = require("../../controllers/userController");
const User = require("../../models/userModel");
const { mockRequest, mockResponse } = require("../../utils/testUtils");

jest.mock("../../models/userModel");

beforeEach(() => {
    jest.clearAllMocks();
})

describe("unit test - GetAllUsers", () => {
    let req, res;

    beforeEach(() => {
        req = mockRequest({});
        res = mockResponse();
    });

    it("should return 404 if no users found with role 'User'", async () => {
        User.find.mockResolvedValue([]);

        await GetAllUsers(req, res);

        expect(res.status).toHaveBeenCalledWith(404);
        expect(res.json).toHaveBeenCalledWith({ message: "There are no users with role 'User'" })
    })

    it("should return 200 and list of users if found", async () => {
        const mockUsers = [
            { _id: "1", name: "Yahia", role: "User" },
            { _id: "2", name: "Omar", role: "User" }
        ]

        User.find.mockResolvedValue(mockUsers);

        await GetAllUsers(req, res);

        expect(User.find).toHaveBeenCalledWith({ role: "User" });
        expect(res.status).toHaveBeenCalledWith(200);
        expect(res.json).toHaveBeenCalledWith(mockUsers);
    })
})

describe("unit test - DeleteUser", () => {
    let req, res;

    beforeEach(() => {
        req = mockRequest({ params: { id: "123" } });
        res = mockResponse();
    });

    it("should return 404 if user not found", async () => {
        User.findById.mockResolvedValue(null);

        await DeleteUser(req, res);

        expect(res.status).toHaveBeenCalledWith(404);
        expect(res.json).toHaveBeenCalledWith({ message: "user not found" });
    });

    it("should delete user successfully if user exists", async () => {
        const mockUser = { deleteOne: jest.fn().mockResolvedValue(true) };
        User.findById.mockResolvedValue(mockUser);

        await DeleteUser(req, res);

        expect(mockUser.deleteOne).toHaveBeenCalled();

        expect(res.status).toHaveBeenCalledWith(200);
        expect(res.json).toHaveBeenCalledWith({ message: "user deleted successfully" })
    });
})

describe("Unit Test - GetUser", () => {
    let req, res;

    beforeEach(() => {
        req = mockRequest({ params: { id: "123" } });
        res = mockResponse();
    });

    it("should return 200 and user if found", async () => {
        const fakeUser = { _id: "123", name: "Yahia" };
        User.findById.mockResolvedValue(fakeUser);

        await GetUser(req, res);

        expect(User.findById).toHaveBeenCalledWith("123");
        expect(res.status).toHaveBeenCalledWith(200);
        expect(res.json).toHaveBeenCalledWith(fakeUser);
    });

    it("should return 404 if user not found", async () => {
        User.findById.mockResolvedValue(null);

        await GetUser(req, res);

        expect(res.status).toHaveBeenCalledWith(404);
        expect(res.json).toHaveBeenCalledWith({ message: "user not found" });
    });

    it("should return 500 if an error occurs", async () => {
        User.findById.mockRejectedValue(new Error("DB error"));

        await GetUser(req, res);

        expect(res.status).toHaveBeenCalledWith(500);
        expect(res.json).toHaveBeenCalledWith({ message: "something went wrong while getting the user" });
    });
});

describe("Unit test - EditUser", () => {
    let req, res;

    beforeEach(() => {
        req = mockRequest({
            params: { id: "123" }, body: {}
        });
        res = mockResponse();
    });

    it("should return 400 if no fields provided", async () => {
        req.body = {};
        await EditUser(req, res);
        expect(res.status).toHaveBeenCalledWith(400);
        expect(res.json).toHaveBeenCalledWith({
            message: "At least one of name, email, or password is required"
        });
    });

    it("should return 400 if passwords do not match", async () => {
        req.body = { password: "123", passwordC: "456" };
        await EditUser(req, res);
        expect(res.status).toHaveBeenCalledWith(400);
        expect(res.json).toHaveBeenCalledWith({
            passwordC: "Passwords do not match"
        });
    });

    it("should return 400 if email is already in use", async () => {
        req.body = { email: "test@test.com" };
        User.findOne.mockResolvedValue({ _id: "999" });

        await EditUser(req, res);
        expect(res.status).toHaveBeenCalledWith(400);
        expect(res.json).toHaveBeenCalledWith({
            message: "Email is already in use by another user"
        });
    });

    it("should return 404 if user not found", async () => {
        req.body = { name: "Updated" };
        User.findOne.mockResolvedValue(null);
        User.findByIdAndUpdate.mockResolvedValue(null);

        await EditUser(req, res);
        expect(res.status).toHaveBeenCalledWith(404);
        expect(res.json).toHaveBeenCalledWith({ message: "User not found" });
    });

    it("should return 200 and updated user if success", async () => {
        req.body = { name: "Updated" };
        const fakeUser = { _id: "123", name: "Updated" };
        User.findOne.mockResolvedValue(null);
        User.findByIdAndUpdate.mockResolvedValue(fakeUser);

        await EditUser(req, res);
        expect(res.status).toHaveBeenCalledWith(200);
        expect(res.json).toHaveBeenCalledWith(fakeUser);
    });
});