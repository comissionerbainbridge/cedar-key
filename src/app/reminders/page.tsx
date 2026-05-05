import { TaskCreateForm } from "@/components/tasks/task-create-form";
import { TaskList } from "@/components/tasks/task-list";
import { getOpenTasks } from "@/lib/services/task-service";
import { getRecentTrips } from "@/lib/services/trip-service";
import { createClient } from "@/lib/supabase/server";
import { createTaskAction } from "@/lib/tasks/actions";

export default async function RemindersPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return null;
  }

  const [tasks, trips] = await Promise.all([
    getOpenTasks(supabase, user.id),
    getRecentTrips(supabase, user.id, 20),
  ]);

  return (
    <div className="space-y-6">
      <section className="page-hero">
        <p className="ledger-label text-sm font-semibold">
          Reminders
        </p>
        <h1 className="mt-2 text-3xl font-semibold">Keep proof moving.</h1>
        <p className="mt-2 max-w-2xl text-base leading-7 text-slate-600">
          Simple tasks for posting, follow-up, proof reuse, and testimonial asks.
        </p>
      </section>
      <TaskCreateForm action={createTaskAction} trips={trips} />
      <TaskList tasks={tasks} />
    </div>
  );
}
