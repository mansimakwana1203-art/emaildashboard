import { CRMLayout } from "@/components/crm/CRMLayout";
import { LeadsTable } from "@/components/crm/LeadsTable";
import { AddLeadForm } from "@/components/crm/AddLeadForm";

export default function LeadsTablePage() {
  return (
    <CRMLayout
      title="Leads Table"
      subtitle="View and manage all leads in a table format"
    >
      <div className="space-y-6 animate-fade-in">
        <div className="flex justify-end">
          <AddLeadForm />
        </div>
        <LeadsTable />
      </div>
    </CRMLayout>
  );
}
