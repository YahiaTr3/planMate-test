const { AddTask, DeleteTask, GetAllTasks, getTodayTasksByUser, EditTask } = require("../../controllers/taskController");
const Task = require("../../models/taskModel");
const User = require("../../models/userModel");
const { mockResponse, mockRequest } = require("../../utils/testUtils");

jest.mock("../../models/taskModel");
jest.mock("../../models/userModel");


beforeEach(() => {
    jest.clearAllMocks();
})

describe("unit test - AddTask", () => {
    let req, res;
    beforeEach(() => {
        req = mockRequest({
            query: { userId: "123" },
            body: {
                title: "new task",
                description: "task description",
                priority: "High",
                status: "Pending",
                dueDate: "2025-09-10"
            }
        });

        res = mockResponse();

       // jest.clearAllMocks();
    })

    it("should return 400 if validation fails", async () => {
        req.body.title = "";
        await AddTask(req, res);

        expect(res.status).toHaveBeenCalledWith(400);
        expect(res.json).toHaveBeenCalledWith({ title: "title is required" })
    })

    it("should return 404 if user not found", async () => {
        User.findById.mockResolvedValue(null);

        await AddTask(req, res);

        expect(res.status).toHaveBeenCalledWith(404);
        expect(res.json).toHaveBeenCalledWith({ message: "User not found" })
    })

    it("should save task and add to user tasks if user exits", async () => {
        const mockUser = { tasks: [], save: jest.fn() };
        const mockTask = { _id: "123", save: jest.fn() };

        User.findById.mockResolvedValue(mockUser);
        Task.mockImplementation(() => mockTask);
        await AddTask(req, res);
        expect(mockTask.save).toHaveBeenCalledWith();
        expect(mockUser.tasks).toContain(mockTask._id)
        expect(mockUser.save).toHaveBeenCalledWith();
        expect(res.status).toHaveBeenCalledWith(201);
        expect(res.json).toHaveBeenCalledWith(mockTask);
    })
})


describe("unit test - DeleteTask", () => {

    beforeEach(() => {
        req = mockRequest({
            params: { id: "123" }
        });

        res = mockResponse();
    });

    it("should return 404 if task not found", async () => {
        Task.findById.mockResolvedValue(null);
        await DeleteTask(req, res);
        expect(res.status).toHaveBeenCalledWith(404);
        expect(res.json).toHaveBeenCalledWith({ message: "Task not found" });
    })

    it("should delete task and update user tasks if found", async () => {
        const mockTask = { _id: "123", deleteOne: jest.fn() };
        Task.findById.mockResolvedValue(mockTask);
        User.updateOne.mockResolvedValue({});
        await DeleteTask(req, res);

        expect(Task.findById).toHaveBeenCalledWith("123");
        expect(mockTask.deleteOne).toHaveBeenCalledWith();
        expect(res.status).toHaveBeenCalledWith(200);
        expect(res.json).toHaveBeenCalledWith({ message: "Task deleted successfully" });
    })
})


describe("unit test - GetAllTasks", () => {
    let req, res;

    beforeEach(() => {
        req = mockRequest({
            query: { userId: "123" }
        });

        res = mockResponse();
       // jest.clearAllMocks();
    });

    it("should return 404 if user not found", async () => {
        User.findById.mockResolvedValue(null);

        await GetAllTasks(req, res);

        expect(res.status).toHaveBeenCalledWith(404);
        expect(res.json).toHaveBeenCalledWith({ message: "User not found" });
    });
});


describe("unit test - GetTodayTasksByUser", () => {
    let req, res;

    beforeEach(() => {
        req = mockRequest({
            params: { id: "user123" }
        });

        res = mockResponse();

       // jest.clearAllMocks();
    });

    it("should return 404 if no tasks found for today", async () => {
        Task.find.mockResolvedValue([]);
        await getTodayTasksByUser(req, res);


        expect(Task.find).toHaveBeenCalledWith(expect.objectContaining({
            user: "user123",
            dueDate: expect.any(Object)
        }))
        expect(res.status).toHaveBeenCalledWith(404);
        expect(res.json).toHaveBeenCalledWith({ message: "No tasks found for today" })
    })


    it("should return 200 and tasks if found", async () => {
        const mockTasks = [
            { _id: "1", title: "Task 1", dueDate: new Date() },
            { _id: "2", title: "Task 2", dueDate: new Date() }
        ];

        Task.find.mockResolvedValue(mockTasks);
        await getTodayTasksByUser(req, res);

        expect(Task.find).toHaveBeenCalledWith(expect.objectContaining({
            user: "user123",
            dueDate: expect.any(Object)
        }))

        expect(res.status).toHaveBeenCalledWith(200);
        expect(res.json).toHaveBeenCalledWith(mockTasks);
    })
})


describe("unit test - EditTask", () => {
    beforeEach(() => {
        req = mockRequest({
            params: { id: "task123" },
            body: {}
        });
        res = mockResponse();
       // jest.clearAllMocks();
    });

    it("should return 400 if no fields are provided", async () => {
        await EditTask(req, res);

        expect(res.status).toHaveBeenCalledWith(400);
        expect(res.json).toHaveBeenCalledWith({
            message: "At least one field is required to update"
        })
    })


    it("should return 404 if task not found", async () => {
        req.body = { title: "Updated title" };
        Task.findByIdAndUpdate.mockResolvedValue(null);

        await EditTask(req, res);

        expect(Task.findByIdAndUpdate).toHaveBeenCalledWith(
            "task123",
            { title: "Updated title" },
            { new: true }
        );

        expect(res.status).toHaveBeenCalledWith(404);
        expect(res.json).toHaveBeenCalledWith({ message: "Task not found" });
    })

    it("should return 200 and updated task if update succeeds", async () => {
        req.body = { status: "Pending" };
        const mockTask = { _id: "task123", status: "Pending" };
        Task.findByIdAndUpdate.mockResolvedValue(mockTask);

        await EditTask(req, res);

        expect(res.status).toHaveBeenCalledWith(200);
        expect(res.json).toHaveBeenCalledWith(mockTask);
    })
})
