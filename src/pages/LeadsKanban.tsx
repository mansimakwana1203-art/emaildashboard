import { CRMLayout } from "@/components/crm/CRMLayout";
import { LeadKanban } from "@/components/crm/LeadKanban";
import { AddLeadForm } from "@/components/crm/AddLeadForm";

export default function LeadsKanbanPage() {
  return (
    <CRMLayout
      title="Leads Board"
      subtitle="Drag and drop leads between pipeline stages"
    >
      <div className="space-y-6 animate-fade-in">
        <div className="flex justify-end">
          <AddLeadForm />
        </div>
        <LeadKanban />
      </div>
    </CRMLayout>
  );
}
