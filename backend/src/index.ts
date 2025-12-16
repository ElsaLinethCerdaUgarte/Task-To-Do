import dotenv from "dotenv";
import Koa from "koa";
import Router from "@koa/router";
import cors from "@koa/cors";
import bodyParser from "@koa/bodyparser";
import { PrismaClient } from "@prisma/client";

dotenv.config();

const app = new Koa();
const router = new Router();
const prisma = new PrismaClient();

// Middleware
app.use(cors());
app.use(bodyParser());

// Routes
router.get("/tasks", async (ctx) => {
  try {
    const tasks = await prisma.task.findMany({
      orderBy: {
        createdAt: "desc",
      },
    });
    ctx.body = tasks;
    ctx.status = 200;
  } catch (error) {
    console.error("GET /tasks error:", error);
    ctx.status = 500;
    ctx.body = {
      error: "Error fetching tasks",
      detail: error instanceof Error ? error.message : String(error),
    };
  }
});

router.post("/tasks", async (ctx) => {
  try {
    const { title } = ctx.request.body as { title: string };

    if (!title || title.trim() === "") {
      ctx.status = 400;
      ctx.body = { error: "Task title cannot be empty" };
      return;
    }

    const task = await prisma.task.create({
      data: {
        title: title.trim(),
        completed: false,
      },
    });

    ctx.body = task;
    ctx.status = 201;
  } catch (error) {
    console.error("POST /tasks error:", error);
    ctx.status = 500;
    ctx.body = {
      error: "Error creating task",
      detail: error instanceof Error ? error.message : String(error),
    };
  }
});

router.put("/tasks/:id", async (ctx) => {
  try {
    const { id } = ctx.params;
    const { completed } = ctx.request.body as { completed?: boolean };

    const task = await prisma.task.update({
      where: { id },
      data: {
        completed: completed !== undefined ? completed : true,
      },
    });

    ctx.body = task;
    ctx.status = 200;
  } catch (error) {
    console.error("PUT /tasks/:id error:", error);
    ctx.status = 404;
    ctx.body = {
      error: "Task not found or DB error",
      detail: error instanceof Error ? error.message : String(error),
    };
  }
});

// Usar las rutas
app.use(router.routes());
app.use(router.allowedMethods());

const PORT = process.env.PORT || 3001;

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
  console.log(
    `Database: ${process.env.DATABASE_URL ? "Connected" : "Check .env"}`
  );
});

// Graceful shutdown
process.on("SIGINT", async () => {
  await prisma.$disconnect();
  process.exit(0);
});
