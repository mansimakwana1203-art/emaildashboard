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
import { Plus, Search, Trash2, Loader2 } from "lucide-react";
import { supabase } from "@/lib/supabase";
import { toast } from "sonner";

type TeamMember = {
  id: string;
  full_name: string;
  email: string;
  role: "manager" | "member";
  status: string;
  created_at: string;
};

export default function Team() {
  const [members, setMembers] = useState<TeamMember[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [isAdding, setIsAdding] = useState(false); // New loading state for the button
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [newMember, setNewMember] = useState({ name: "", email: "", password: "", role: "member" as const });

  useEffect(() => {
    fetchMembers();
  }, []);

  async function fetchMembers() {
    setIsLoading(true);
    try {
      const { data, error } = await supabase
        .from("profiles")
        .select("*")
        .order("created_at", { ascending: false });
      
      if (error) throw error;
      setMembers(data || []);
    } catch (error: any) {
      toast.error("Error loading team: " + error.message);
    } finally {
      setIsLoading(false);
    }
  }

  const handleAddMember = async () => {
    if (!newMember.email || !newMember.name || !newMember.password) {
      return toast.error("Please fill in all fields.");
    }
    
    setIsAdding(true);
    try {
      // 1. Create User in Supabase Auth
      const { data, error: authError } = await supabase.auth.signUp({
        email: newMember.email,
        password: newMember.password,
        options: { 
          data: { 
            full_name: newMember.name, 
            role: newMember.role 
          } 
        }
      });

      if (authError) throw authError;

      // 2. Insert into the 'profiles' table
      if (data.user) {
        const { error: profErr } = await supabase.from('profiles').insert({
          id: data.user.id,
          full_name: newMember.name,
          email: newMember.email,
          role: newMember.role,
          status: 'active'
        });
        
        if (profErr) throw profErr;
      }

      toast.success("New member added successfully!");
      setIsDialogOpen(false);
      setNewMember({ name: "", email: "", password: "", role: "member" });
      fetchMembers(); // Refresh list
    } catch (e: any) {
      toast.error(e.message);
    } finally {
      setIsAdding(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to remove this member?")) return;
    
    try {
      const { error } = await supabase.from('profiles').delete().eq('id', id);
      if (error) throw error;
      
      toast.success("Member removed");
      fetchMembers();
    } catch (error: any) {
      toast.error(error.message);
    }
  };

  return (
    <DashboardLayout title="Team Management" subtitle="Create and manage user access">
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
          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button><Plus className="mr-2 h-4 w-4" /> Add New Member</Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Invite Member</DialogTitle>
              </DialogHeader>
              <div className="space-y-4 py-4">
                <div className="space-y-2">
                  <Label htmlFor="reg-name">Full Name</Label>
                  <Input 
                    id="reg-name" 
                    placeholder="Enter full name"
                    value={newMember.name} 
                    onChange={e => setNewMember({...newMember, name: e.target.value})} 
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="reg-email">Email Address</Label>
                  <Input 
                    id="reg-email" 
                    type="email" 
                    placeholder="email@example.com"
                    value={newMember.email} 
                    onChange={e => setNewMember({...newMember, email: e.target.value})} 
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="reg-pass">Initial Password</Label>
                  <Input 
                    id="reg-pass" 
                    type="password" 
                    placeholder="Minimum 6 characters"
                    value={newMember.password} 
                    onChange={e => setNewMember({...newMember, password: e.target.value})} 
                  />
                </div>
                <div className="space-y-2">
                  <Label>Role Assignment</Label>
                  <Select value={newMember.role} onValueChange={(v: any) => setNewMember({...newMember, role: v})}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="manager">Manager</SelectItem>
                      <SelectItem value="member">Member</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <DialogFooter>
                <Button onClick={handleAddMember} className="w-full" disabled={isAdding}>
                  {isAdding ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                  {isAdding ? "Creating..." : "Create Account"}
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
                <TableRow>
                  <TableCell colSpan={4} className="text-center py-10">
                    <Loader2 className="animate-spin mx-auto text-primary" />
                    <p className="text-sm text-muted-foreground mt-2">Loading members...</p>
                  </TableCell>
                </TableRow>
              ) : members.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={4} className="text-center py-10 text-muted-foreground">
                    No team members found.
                  </TableCell>
                </TableRow>
              ) : (
                members
                  .filter(m => 
                    m.full_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
                    m.email?.toLowerCase().includes(searchQuery.toLowerCase())
                  )
                  .map(member => (
                    <TableRow key={member.id} className="hover:bg-muted/30 transition-colors">
                      <TableCell>
                        <div className="flex items-center gap-3">
                          <Avatar className="h-9 w-9 border">
                            <AvatarFallback className="bg-primary/10 text-primary text-xs">
                              {member.full_name?.substring(0, 2).toUpperCase()}
                            </AvatarFallback>
                          </Avatar>
                          <div>
                            <p className="font-medium leading-none">{member.full_name}</p>
                            <p className="text-xs text-muted-foreground mt-1">{member.email}</p>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant="secondary" className="capitalize">{member.role}</Badge>
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline" className="bg-emerald-50 text-emerald-700 border-emerald-200 capitalize">
                          {member.status || 'active'}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <Button 
                          variant="ghost" 
                          size="icon" 
                          onClick={() => handleDelete(member.id)}
                          className="hover:text-destructive hover:bg-destructive/10"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))
              )}
            </TableBody>
          </Table>
        </div>
      </div>
    </DashboardLayout>
  );
}