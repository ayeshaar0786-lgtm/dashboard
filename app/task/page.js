"use client";

import { useDispatch, useSelector } from "react-redux";
import { removeTodo } from "@/redux/features/todoSlice";

export default function TaskPage() {
  const dispatch = useDispatch();
  const todos = useSelector((state) => state.todos?.todos ?? []);

  return (
    <main className="min-h-screen bg-slate-100 px-4 py-12">
      <section className="mx-auto max-w-2xl rounded-2xl bg-white p-6 shadow-lg">
        <h1 className="text-3xl font-bold text-slate-900">
          This is Task Page
        </h1>

        {todos.length === 0 ? (
          <p className="mt-6 rounded-lg bg-slate-50 p-4 text-slate-600">
            No tasks yet.
          </p>
        ) : (
          <div className="mt-6 space-y-3">
            {todos.map((todo) => (
              <div
                key={todo.id}
                className="flex items-center justify-between gap-4 rounded-xl border border-slate-200 p-4"
              >
                <p className="break-words text-slate-800">{todo.text}</p>

                <button
                  type="button"
                  onClick={() => dispatch(removeTodo(todo.id))}
                  className="shrink-0 rounded-lg bg-red-600 px-4 py-2 font-semibold text-white hover:bg-red-700"
                >
                  Delete
                </button>
              </div>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}