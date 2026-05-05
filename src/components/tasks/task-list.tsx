import Link from "next/link";
import { completeTaskAction, snoozeTaskAction } from "@/lib/tasks/actions";
import type { TaskWithRelations } from "@/lib/services/task-service";

type TaskListProps = {
  tasks: TaskWithRelations[];
};

function formatDate(date: string | null) {
  if (!date) {
    return "No due date";
  }

  return new Intl.DateTimeFormat("en", {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(new Date(date));
}

function formatType(taskType: string) {
  return taskType.replaceAll("_", " ");
}

export function TaskList({ tasks }: TaskListProps) {
  if (tasks.length === 0) {
    return (
      <section className="ledger-card rounded-lg border-dashed p-6 text-center">
        <h2 className="text-xl font-semibold">No open reminders.</h2>
        <p className="mt-2 text-sm leading-6 text-slate-600">
          Create one manually, or generate content from a trip to create a post
          reminder automatically.
        </p>
      </section>
    );
  }

  return (
    <section className="grid gap-3">
      {tasks.map((task) => (
        <article
          className="ledger-card rounded-lg p-4"
          key={task.id}
        >
          <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <p className="text-sm font-semibold capitalize text-cyan-700">
                {formatType(task.task_type)}
              </p>
              <h2 className="mt-1 text-xl font-semibold">{task.title}</h2>
              <p className="mt-2 text-sm text-slate-600">
                Due: {formatDate(task.snoozed_until || task.due_at)}
              </p>
              {task.trips && (
                <Link
                  className="mt-2 inline-flex text-sm font-medium text-cyan-800"
                  href={`/trips/${task.trips.id}`}
                >
                  {task.trips.trip_date} - {task.trips.trip_type}
                </Link>
              )}
              {task.customers && (
                <p className="mt-2 text-sm text-slate-600">
                  Customer: {task.customers.display_name}
                </p>
              )}
              {task.notes && (
                <p className="mt-3 text-sm leading-6 text-slate-600">
                  {task.notes}
                </p>
              )}
            </div>
            <div className="flex flex-wrap gap-2">
              <form action={completeTaskAction}>
                <input name="task_id" type="hidden" value={task.id} />
                <button
                  className="h-10 rounded-md bg-slate-950 px-3 text-sm font-semibold text-white"
                  type="submit"
                >
                  Complete
                </button>
              </form>
              <form action={snoozeTaskAction}>
                <input name="task_id" type="hidden" value={task.id} />
                <input name="days" type="hidden" value="1" />
                <button
                  className="h-10 rounded-md border border-slate-300 px-3 text-sm font-medium text-slate-700"
                  type="submit"
                >
                  Snooze 1 day
                </button>
              </form>
            </div>
          </div>
        </article>
      ))}
    </section>
  );
}
