import Link from "next/link";
import { CustomerCreateForm } from "@/components/customers/customer-create-form";
import { CustomerDirectory } from "@/components/customers/customer-directory";
import { createCustomerAction } from "@/lib/customers/actions";
import { getCustomerSummaries } from "@/lib/services/customer-service";
import { createClient } from "@/lib/supabase/server";

export default async function CustomersPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return null;
  }

  const customers = await getCustomerSummaries(supabase, user.id);

  return (
    <div className="space-y-6">
      <section className="page-hero">
        <p className="ledger-label text-sm font-semibold">
          Customers
        </p>
        <h1 className="mt-2 text-3xl font-semibold">Client history.</h1>
        <p className="mt-2 max-w-2xl text-base leading-7 text-slate-600">
          A simple memory bank for who fished with you, what they caught, and
          what follow-up is still open.
        </p>
      </section>

      <CustomerCreateForm action={createCustomerAction} />

      {customers.length === 0 ? (
        <section className="ledger-card rounded-lg border-dashed p-6 text-center">
          <h2 className="text-xl font-semibold">No customers yet.</h2>
          <p className="mt-2 text-sm leading-6 text-slate-600">
            Add a customer here or while creating a trip, and their trip history
            will build from there.
          </p>
          <Link
            className="mt-4 inline-flex h-11 items-center justify-center rounded-md px-4 text-sm font-semibold btn-primary-ledger"
            href="/trips/new"
          >
            Log a trip
          </Link>
        </section>
      ) : (
        <CustomerDirectory customers={customers} />
      )}
    </div>
  );
}
