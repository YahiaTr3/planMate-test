const request = require("supertest");
const app = require("../../App");
const Task = require("../../models/taskModel");
const mongoose = require("mongoose");
const User = require("../../models/userModel");
const { createUser, testToken, createTask } = require("../../utils/testUtils");
const token = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOiI2OGJlYzcxMTE0MDBiNDQ2MjcxMzVlM2QiLCJyb2xlIjoiVXNlciIsImlhdCI6MTc1NzMzMzI2NX0.yc32d791mhu3Z0EsVdbjh5ghiwj-4zSxQfn4t7HaXjk";

beforeAll(async () => {
    await mongoose.connect("mongodb://127.0.0.1:27017/planmate_test");
});

beforeEach(async () => {
    await Promise.all([Task.deleteMany({}), User.deleteMany({})]);
});

afterAll(async () => {
    await mongoose.connection.close();
});

describe("integration test - AddTask", () => {
    it("should return 400 if validation fails", async () => {
        const user = await createUser({
            email : "tryahiakk@gmail.com"
        });
        const res = await request(app).post("/api/tasks/add-task").send({
            title: "",
            description: "task description",
            priority: "High",
            status: "Pending",
            dueDate: "2025-01-10"
        }).set("Authorization", `Bearer ${token}`)

        expect(res.status).toBe(400);
        expect(res.body).toEqual({ title: "title is required" })

    })


    it("should return 400 if user not found", async () => {
        const user = await createUser();
        const res = await request(app).post("/api/tasks/add-task?userId=64f8c0e1234567890abcd123").send({
            title: "new task",
            description: "task description",
            priority: "High",
            status: "Pending",
            dueDate: "2025-01-10"
        }).set("Authorization", `Bearer ${token}`)

        expect(res.status).toBe(404);
        expect(res.body).toEqual({ message: "User not found" })
    })

    it("should save task and add to user tasks if user exits", async () => {

        const user = await createUser({
            name: "You",
            email: "you@gmail.com",
            password: "yahiamo99"
        })

        const res = await request(app).post(`/api/tasks/add-task?userId=${user._id}`).send({
            title: "new task",
            description: "task description",
            priority: "High",
            status: "Pending",
            dueDate: "2025-01-10"
        }).set("Authorization", `Bearer ${token}`)

        expect(res.status).toBe(201);

        expect(res.body).toMatchObject({
            title: "new task",
            description: "task description",
            priority: "High",
            status: "Pending",
            dueDate: "2025-01-10T00:00:00.000Z",
            user: user._id.toString()
        })

        const savedTask = await Task.findById(res.body._id);
        expect(savedTask).not.toBeNull();
        expect(savedTask.title).toBe("new task");

        const isTaskExisting = await User.findById(user._id).populate("tasks");
        expect(isTaskExisting.tasks.length).toBe(1);
    })
})

describe("integration test - DeleteTask", () => {
    it("should return 404 if task not found", async () => {
        const user = await createUser();
        const res = await request(app).delete("/api/tasks/delete-task/64f8c0e1234567890abcd123").set("Authorization", `Bearer ${token}`);

        expect(res.status).toBe(404);
        expect(res.body).toEqual({ message: "Task not found" })
    })

    it("should delete task and update user tasks if found", async () => {
        const user = await createUser({
            name: "Yahiaio",
            email: "yahiaio@gmail.com",
        })

        const task = await createTask(user._id);

        user.tasks.push(task._id);
        await user.save();

        const res = await request(app).delete(`/api/tasks/delete-task/${task._id}`).set("Authorization", `Bearer ${token}`);

        expect(res.status).toBe(200);
        expect(res.body).toEqual({ message: "Task deleted successfully" });

        const deletedTask = await Task.findById(task._id);
        expect(deletedTask).toBeNull();

        // const updatedUser = await User.findById(user._id).populate("tasks");
        // expect(updatedUser.tasks).not.toContain(task._id);
    })
})


describe("integration test - GetTodayTasksByUser", () => {
    it("should return 404 if no tasks found for today", async () => {
        const user = await createUser({
            name: "Yahiap",
            email: "tryahiaop@gmail.com",
        })
        const res = await request(app).get(`/api/tasks/tasks-today/${user._id}`).set("Authorization", `Bearer ${token}`);

        expect(res.status).toBe(404);
        expect(res.body).toEqual({ message: "No tasks found for today" })
    })

    it("should return 200 and today's tasks if tasks exist", async () => {

        const user = await createUser({
            name: "Yahiap",
            email: "tryahiao8p@gmail.com",
        })

        const task = await createTask(user._id, {
            title: "Today's Task",
        })

        await task.save();

        const res = await request(app).get(`/api/tasks/tasks-today/${user._id}`).set("Authorization", `Bearer ${token}`);

        expect(res.status).toBe(200);
        expect(Array.isArray(res.body)).toBe(true);

        expect(res.body[0]).toMatchObject({
            title: "Today's Task",
            user: user._id.toString()
        })
    })
})


describe("integration test - EditTask", () => {
    it("should return 400 if no fields are provided", async () => {
        const user = await createUser({
            name: "Yahiauo",
            email: "tryahiauo@gmail.com",
        })

        const task = await createTask(user._id);
        const res = await request(app).put(`/api/tasks/update-task/${task._id}`).send({}).set("Authorization", `Bearer ${token}`);

        expect(res.status).toBe(400);
        expect(res.body).toEqual({
            message: "At least one field is required to update"
        })
    })

    it("should return 404 if task not found", async () => {
        const user = await createUser();
        const fakeId = "64f8c0e1234567890abcd123";
        const res = await request(app).put(`/api/tasks/update-task/${fakeId}`).send({ title: "new task" }).set("Authorization", `Bearer ${token}`);

        expect(res.status).toBe(404);
        expect(res.body).toEqual({
            message: "Task not found"
        })
    })

    it("should update task successfully and return 200", async () => {
        const user = await createUser({
            name: "Yahiauo",
            email: "tryahiauo9@gmail.com",
        })

        const task = await createTask(user._id);

        const res = await request(app)
            .put(`/api/tasks/update-task/${task._id}`)
            .set("Authorization", `Bearer ${token}`)
            .send({ title: "Updated Task", status: "Completed" });

        expect(res.status).toBe(200);
        expect(res.body).toMatchObject({
            _id: task._id.toString(),
            title: "Updated Task",
            status: "Completed"
        });
    });
})