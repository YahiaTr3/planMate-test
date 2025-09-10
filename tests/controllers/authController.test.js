const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../../models/userModel");
const { SignUpUser, LoginUser } = require("../../controllers/authController");
const { mockValidSignup, mockResponse, mockRequest } = require("../../utils/testUtils");

jest.mock("../../models/userModel");
jest.mock("bcryptjs");
jest.mock("jsonwebtoken");


let req, res;

beforeEach(() => {
    req = mockRequest({
        body: {
            name: "Yahia",
            email: "tryahia.208@gmail.com",
            password: "yahiamo99",
            passwordC: "yahiamo99"
        }
    })
    res = mockResponse();
})

describe("Auth Controller - SignupUser", () => {

    it("should fail if validation fail", async () => {
        req.body.passwordC = "diffrent";
        await SignUpUser(req, res);
        expect(res.status).toHaveBeenCalledWith(400);
        expect(res.json).toHaveBeenCalledWith({ passwordC: "passwords do not match" });
    })

    it("should return 400 if email is already used", async () => {
        User.findOne.mockResolvedValueOnce({ email: "tryahia.208@gmail.com" });
        await SignUpUser(req, res);
        expect(res.status).toHaveBeenCalledWith(400);
        expect(res.json).toHaveBeenCalledWith({ email: "email is used" });
    })

    it("should return 400 if name is already used", async () => {
        User.findOne.mockResolvedValueOnce(null).mockResolvedValueOnce({ name: "Yahia" });
        await SignUpUser(req, res);
        expect(res.status).toHaveBeenCalledWith(400);
        expect(res.json).toHaveBeenCalledWith({ name: "userName is used" });
    })

    it("should hash password with bcrypt", async () => {
        mockValidSignup();
        User.mockImplementation(() => ({
            save: jest.fn().mockReturnValue(true)
        }))
        jwt.sign.mockReturnValue("fakeToken");
        await SignUpUser(req, res);
        expect(bcrypt.genSalt).toHaveBeenCalledWith(10);
        expect(bcrypt.hash).toHaveBeenCalledWith("yahiamo99", "fakeSalt");
    })

    it("should save the user", async () => {
        mockValidSignup();
        const mock = jest.fn().mockResolvedValue(true)
        User.mockImplementation(() => ({
            save: mock
        }))
        await SignUpUser(req, res);
        expect(mock).toHaveBeenCalledWith();
    })

    it("should generate jwt token", async () => {
        mockValidSignup();
        User.mockImplementation(() => ({
            _id: "123",
            role: "user",
            save: jest.fn().mockReturnValue(true)
        }))

        jwt.sign.mockReturnValue("faked token");

        await SignUpUser(req, res);

        expect(jwt.sign).toHaveBeenCalledWith({
            userId: "123",
            role: "user"
        }, process.env.TOKEN_SECRET_KEY)
    })


    it("should return 200 with token and user if signup success", async () => {
        mockValidSignup();
        const fakeUser = {
            _id: "123",
            role: "user",
            name: "Yahia",
            email: "tryahia.208@gmail.com",
            save: jest.fn().mockReturnValue(true)
        }

        User.mockImplementation(() => fakeUser);

        jwt.sign.mockReturnValue("faked token");

        await SignUpUser(req, res);

        expect(res.status).toHaveBeenCalledWith(200);
        expect(res.json).toHaveBeenCalledWith({
            user: fakeUser,
            token: "faked token"
        });
    })
})


describe("Auth Controller - loginUser", () => {

    it("should return 400 if validation fails", async () => {
        req.body = {};
        await LoginUser(req, res);
        expect(res.status).toHaveBeenCalledWith(400);
        expect(res.json).toHaveBeenCalledWith(expect.any(Object))
    })

    it("should return 400 if user not found", async () => {
        User.findOne.mockResolvedValueOnce(null);
        await LoginUser(req, res);
        expect(res.status).toHaveBeenCalledWith(400);
        expect(res.json).toHaveBeenCalledWith({ invalidAuth: "invalid email or password" })
    })

    it("should return 400 if userName does not match", async () => {
        User.findOne.mockResolvedValueOnce({ name: "Moh" });
        await LoginUser(req, res);
        expect(res.status).toHaveBeenCalledWith(400);
        expect(res.json).toHaveBeenCalledWith({ name: "name is not found" });
    })

    it("should return 400 if password is invalid", async () => {
        User.findOne.mockResolvedValueOnce({ name: "Yahia", password: "yahiamo88" });
        await LoginUser(req, res);
        expect(res.status).toHaveBeenCalledWith(400);
        expect(res.json).toHaveBeenCalledWith({ invalidAuth: "invalid email or password" });
    })

    it("should return 200 with user and token on success", async () => {
        const user = {
            _id: "123",
            name: "Yahia",
            email: "tryahia.208@gmail.com",
            password: "123"
        }

        User.findOne.mockResolvedValueOnce(user);
        bcrypt.compare.mockResolvedValue(true);
        jwt.sign.mockReturnValue("fake token");

        await LoginUser(req, res);

        expect(res.status).toHaveBeenCalledWith(200);
        expect(res.json).toHaveBeenCalledWith({ user, token: "fake token" });
    })
})