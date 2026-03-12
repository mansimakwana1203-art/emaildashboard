import { useEffect, useState } from "react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Plus, Search, Trash2, Loader2, Pencil } from "lucide-react";
import { supabase } from "@/lib/supabase";
import { toast } from "sonner";

type TeamMember = {
  id: string;
  full_name: string;
  email: string;
  role: "admin" | "manager" | "member";
  status?: string;
  created_at: string;
  manager_id?: string;
};

export default function Team() {
  const [members, setMembers] = useState<TeamMember[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  
  const [newMember, setNewMember] = useState({ 
    name: "", 
    email: "", 
    password: "", 
    role: "member" as TeamMember["role"] 
  });

  useEffect(() => {
    fetchMembers();
  }, []);

  async function fetchMembers() {
    setIsLoading(true);
    try {
      const [admins, managers, membersData] = await Promise.all([
        supabase.from("admins_table").select("*"),
        supabase.from("managers_table").select("*"),
        supabase.from("members_table").select("*"),
      ]);

      const combined = [
        ...(admins.data || []).map((a) => ({ ...a, role: "admin" })),
        ...(managers.data || []).map((m) => ({ ...m, role: "manager" })),
        ...(membersData.data || []).map((mb) => ({ ...mb, role: "member" })),
      ];

      const sorted = combined.sort(
        (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
      );

      setMembers(sorted as TeamMember[]);
    } catch (error: any) {
      toast.error("Error loading team: " + error.message);
    } finally {
      setIsLoading(false);
    }
  }

  const handleEditClick = (member: TeamMember) => {
    setEditingId(member.id);
    setNewMember({
      name: member.full_name,
      email: member.email,
      password: "", // Password remains empty unless changing it
      role: member.role
    });
    setIsDialogOpen(true);
  };

  const handleSaveMember = async () => {
    if (!newMember.email || !newMember.name || (!editingId && !newMember.password)) {
      return toast.error("Please fill in all required fields.");
    }

    setIsSubmitting(true);
    try {
      let currentTable = editingId ? (members.find(m => m.id === editingId)?.role + "_table") : (newMember.role + "_table");
      if (currentTable === "admin_table") currentTable = "admins_table";
      if (currentTable === "manager_table") currentTable = "managers_table";
      if (currentTable === "member_table") currentTable = "members_table";

      if (editingId) {
        // --- UPDATE LOGIC ---
        const { error: updateError } = await supabase
          .from(currentTable)
          .update({ full_name: newMember.name, email: newMember.email })
          .eq('id', editingId);

        if (updateError) throw updateError;
        toast.success("Member updated successfully");
      } else {
        // --- CREATE LOGIC ---
        const { data, error: authError } = await supabase.auth.signUp({
          email: newMember.email,
          password: newMember.password,
          options: { data: { full_name: newMember.name, role: newMember.role } },
        });

        if (authError) throw authError;

        if (data.user) {
          const targetTable = newMember.role === "admin" ? "admins_table" : newMember.role === "manager" ? "managers_table" : "members_table";
          const { error: insertError } = await supabase
            .from(targetTable)
            .insert([{ id: data.user.id, full_name: newMember.name, email: newMember.email, created_at: new Date().toISOString() }]);

          if (insertError) throw insertError;
          toast.success("Member created successfully");
        }
      }

      setIsDialogOpen(false);
      setEditingId(null);
      setNewMember({ name: "", email: "", password: "", role: "member" });
      fetchMembers();
    } catch (e: any) {
      toast.error(e.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (member: TeamMember) => {
    if (!confirm(`Are you sure you want to remove ${member.full_name}?`)) return;
    try {
      let tableTarget = member.role === "admin" ? "admins_table" : member.role === "manager" ? "managers_table" : "members_table";
      const { error } = await supabase.from(tableTarget).delete().eq('id', member.id);
      if (error) throw error;
      toast.success("Member removed");
      fetchMembers();
    } catch (error: any) {
      toast.error(error.message);
    }
  };

  return (
    <DashboardLayout title="Team Management" subtitle="">
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <div className="relative w-80">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input 
              placeholder="Search by name or email..." 
              value={searchQuery} 
              onChange={e => setSearchQuery(e.target.value)} 
              className="pl-9"
            />
          </div>
          <Dialog open={isDialogOpen} onOpenChange={(open) => {
            setIsDialogOpen(open);
            if (!open) { setEditingId(null); setNewMember({ name: "", email: "", password: "", role: "member" }); }
          }}>
            <DialogTrigger asChild>
              <Button><Plus className="mr-2 h-4 w-4" /> Add New Member</Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>{editingId ? "Edit Member" : "Invite Member"}</DialogTitle>
              </DialogHeader>
              <div className="space-y-4 py-4">
                <div className="space-y-2">
                  <Label htmlFor="reg-name">Full Name</Label>
                  <Input id="reg-name" value={newMember.name} onChange={e => setNewMember({...newMember, name: e.target.value})} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="reg-email">Email Address</Label>
                  <Input id="reg-email" type="email" value={newMember.email} onChange={e => setNewMember({...newMember, email: e.target.value})} />
                </div>
                {!editingId && (
                  <div className="space-y-2">
                    <Label htmlFor="reg-pass">Initial Password</Label>
                    <Input id="reg-pass" type="password" value={newMember.password} onChange={e => setNewMember({...newMember, password: e.target.value})} />
                  </div>
                )}
                <div className="space-y-2">
                  <Label>Role Assignment</Label>
                  <Select value={newMember.role} onValueChange={(v: TeamMember["role"]) => setNewMember({...newMember, role: v})} disabled={!!editingId}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="admin">Admin</SelectItem>
                      <SelectItem value="manager">Manager</SelectItem>
                      <SelectItem value="member">Member</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <DialogFooter>
                <Button onClick={handleSaveMember} className="w-full" disabled={isSubmitting}>
                  {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                  {editingId ? "Update Member" : "Create Account"}
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>

        <div className="rounded-xl border bg-card overflow-hidden">
          <Table>
            <TableHeader className="bg-muted/50">
              <TableRow>
                <TableHead>Member</TableHead>
                <TableHead>Role</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                <TableRow><TableCell colSpan={4} className="text-center py-10"><Loader2 className="animate-spin mx-auto text-primary" /></TableCell></TableRow>
              ) : members.filter(m => m.full_name?.toLowerCase().includes(searchQuery.toLowerCase()) || m.email?.toLowerCase().includes(searchQuery.toLowerCase())).map(member => (
                <TableRow key={member.id} className="hover:bg-muted/30 transition-colors">
                  <TableCell>
                    <div className="flex items-center gap-3">
                      <Avatar className="h-9 w-9 border"><AvatarFallback>{member.full_name?.substring(0, 2).toUpperCase()}</AvatarFallback></Avatar>
                      <div><p className="font-medium leading-none">{member.full_name}</p><p className="text-xs text-muted-foreground mt-1">{member.email}</p></div>
                    </div>
                  </TableCell>
                  <TableCell><Badge variant="secondary" className="capitalize">{member.role}</Badge></TableCell>
                  <TableCell><Badge variant="outline" className="bg-emerald-50 text-emerald-700 border-emerald-200 capitalize">{member.status || 'active'}</Badge></TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-2">
                      <Button variant="ghost" size="icon" onClick={() => handleEditClick(member)} className="hover:text-primary"><Pencil className="h-4 w-4" /></Button>
                      <Button variant="ghost" size="icon" onClick={() => handleDelete(member)} className="hover:text-destructive"><Trash2 className="h-4 w-4" /></Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </div>
    </DashboardLayout>
  );
}