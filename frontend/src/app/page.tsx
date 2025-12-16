"use client";

import { useState, useEffect } from "react";
import { Task } from "@/types/task";
import styles from "./page.module.css";

export default function Home() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [newTask, setNewTask] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchTasks();
  }, []);

  const fetchTasks = async () => {
    try {
      setLoading(true);
      const response = await fetch("/api/tasks");
      if (!response.ok) throw new Error("Failed to fetch tasks");
      const data = await response.json();
      setTasks(data);
      setError(null);
    } catch (err) {
      setError("Error loading tasks");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleAddTask = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!newTask.trim()) {
      setError("Task title cannot be empty");
      return;
    }

    try {
      setLoading(true);
      setError(null);
      const response = await fetch("/api/tasks", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ title: newTask }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "Failed to create task");
      }

      const task = await response.json();
      setTasks([task, ...tasks]);
      setNewTask("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error creating task");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleToggleComplete = async (id: string, completed: boolean) => {
    try {
      setLoading(true);
      const response = await fetch(`/api/tasks/${id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ completed: !completed }),
      });

      if (!response.ok) throw new Error("Failed to update task");

      const updatedTask = await response.json();
      setTasks(tasks.map((task) => (task.id === id ? updatedTask : task)));
      setError(null);
    } catch (err) {
      setError("Error updating task");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const pendingTasks = tasks.filter((task) => !task.completed).length;

  return (
    <div className={styles.container}>
      <main className={styles.main}>
        <h1 className={styles.title}>To-Do App</h1>

        <div className={styles.counter}>
          <span className={styles.counterText}>
            {pendingTasks} {pendingTasks === 1 ? "task" : "tasks"} pending
          </span>
        </div>

        <form onSubmit={handleAddTask} className={styles.form}>
          <input
            type="text"
            value={newTask}
            onChange={(e) => setNewTask(e.target.value)}
            placeholder="Add a new task..."
            className={styles.input}
            disabled={loading}
          />
          <button type="submit" className={styles.button} disabled={loading}>
            Add Task
          </button>
        </form>

        {error && <div className={styles.error}>{error}</div>}

        <div className={styles.tasksContainer}>
          {loading && tasks.length === 0 ? (
            <div className={styles.loading}>Loading tasks...</div>
          ) : tasks.length === 0 ? (
            <div className={styles.empty}>No tasks yet. Add one above!</div>
          ) : (
            <ul className={styles.taskList}>
              {tasks.map((task) => (
                <li
                  key={task.id}
                  className={`${styles.taskItem} ${
                    task.completed ? styles.completed : ""
                  }`}
                >
                  <label className={styles.taskLabel}>
                    <input
                      type="checkbox"
                      checked={task.completed}
                      onChange={() =>
                        handleToggleComplete(task.id, task.completed)
                      }
                      disabled={loading}
                      className={styles.checkbox}
                    />
                    <span className={styles.taskTitle}>{task.title}</span>
                  </label>
                </li>
              ))}
            </ul>
          )}
        </div>
      </main>
    </div>
  );
}


