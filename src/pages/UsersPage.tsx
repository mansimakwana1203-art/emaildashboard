import { CRMLayout } from "@/components/crm/CRMLayout";
import { UserManagement } from "@/components/crm/UserManagement";

export default function UsersPage() {
  return (
    <CRMLayout
      title="Users & Roles"
      subtitle="Manage team members and permissions"
    >
      <div className="animate-fade-in">
        <UserManagement />
      </div>
    </CRMLayout>
  );
}
