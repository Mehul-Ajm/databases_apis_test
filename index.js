import express from "express";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "./generated/prisma/client.ts";

const app = express();
const adapter = new PrismaPg ({
  connectionString: process.env.DATABASE_URL || "postgresql://postgres:test123@localhost:5433/test",
});
const prisma = new PrismaClient({ adapter });

app.use(express.json());

//get all users
app.get("/users", async (req, res) => {
  try {
    const users = await prisma.user.findMany();
    res.json(users);
  } catch (error) {
    console.error("Error fetching users:", error);
    res.status(500).json({ error: "Failed to fetch users" });
  }
});

//get a single user by id
app.get("/users/:id", async (req, res) => {
    const { id } = req.params;
    try {
        const user = await prisma.user.findUniqueOrThrow({
            where: { id: parseInt(id) },
        });
        res.json(user);
    } catch (error) {
        if(error.code === 'P2025') {
            res.status(404).send({ error: "User not found" });
        }
        res.status(500).send({ error: "Failed to fetch user" + error });
    }
});
//create a new user
app.post("/users", async (req, res) => {
    const { name, email, age } = req.body;
    try {
        const user = await prisma.user.create({
            data: { name, email, age },
        });
        res.send(`User ${user.name} created`);
    }
    catch (error) {
        res.status(500).send({ error: "Failed to create user" + error});
    }
});

//update a user(full)
app.put("/users/:id", async (req, res) => {
    const { id } = req.params;
    const { name, email, age } = req.body;
    try {
        const user = await prisma.user.update({
            where: { id: parseInt(id) },
            data: { name, email, age },
        });
        res.json(user);
    } catch (error) {
        res.status(500).send({ error: "Failed to update user" + error });
    }
});

//update a user(partial)
app.patch("/users/:id", async (req, res) => {
    const { id } = req.params;
    const { name, email, age } = req.body;
    try {
        const user = await prisma.user.update({
            where: { id: parseInt(id) },
            data: { name, email, age },
        });
        res.json(user);
    }
    catch (error) {
        res.status(500).send({ error: "Failed to update user" + error });
    }
});

//delete a user
app.delete("/users/:id", async (req, res) => {
    const { id } = req.params;
    try {
        const deletedUser = await prisma.user.delete({
            where: { id: parseInt(id) },
        });
        res.send(`User ${deletedUser.name} deleted`);
    } catch (error) {
        res.status(500).send({ error: "Failed to delete user" + error });
    }
});

app.listen(3000, () => {
  console.log("Server is running on port 3000");
});
