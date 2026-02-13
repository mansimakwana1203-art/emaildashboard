import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase"; // Import your client
import { UserRole } from "@/data/mockCrmData";
import { toast } from "sonner";
// ... (keep your existing UI imports)

export function UserManagement() {
  const [users, setUsers] = useState<any[]>([]); // State for real users
  const [search, setSearch] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [addDialogOpen, setAddDialogOpen] = useState(false);
  const [newUser, setNewUser] = useState({ name: '', email: '', role: 'sales_rep' as UserRole });

  // 1. Fetch Users from Backend
  const fetchUsers = async () => {
  const { data, error } = await supabase
    .from('profiles')
    .select('*');

  if (error) {
    // FIX: Pass the error message string, not the error object
    toast.error(error.message); 
    return;
  }

  setUsers(data || []);
};

  // 2. Functional Add User
  const handleAddUser = async () => {
    if (!newUser.name || !newUser.email) {
      toast.error("Please fill in all required fields");
      return;
    }

    try {
      // Create user in Auth (This sends an invite email)
      const { data, error: authError } = await supabase.auth.signUp({
        email: newUser.email,
        password: "!", // You can also use generatePassword()
        options: {
          data: {
            full_name: newUser.name,
            role: newUser.role,
          }
        }
      });

      if (authError) throw authError;

      // Note: Usually, a Supabase Trigger automatically creates the 
      // row in the 'profiles' table when a user signs up. 
      // If you don't have a trigger, you must insert it manually:
      if (data.user) {
        const { error: profileError } = await supabase
          .from('profiles')
          .insert([{ 
            id: data.user.id, 
            full_name: newUser.name, 
            email: newUser.email, 
            role: newUser.role 
          }]);
        if (profileError) throw profileError;
      }

      toast.success(`User ${newUser.name} has been invited!`);
      setAddDialogOpen(false);
      setNewUser({ name: '', email: '', role: 'sales_rep' });
      fetchUsers(); // Refresh the list
    } catch (error: any) {
      toast.error(error.message);
    }
  };

  // Filter users from the state instead of mock data
  const filteredUsers = users.filter(
    (user) =>
      user.full_name?.toLowerCase().includes(search.toLowerCase()) ||
      user.email?.toLowerCase().includes(search.toLowerCase())
  );

  // ... (Rest of your UI code remains the same, just change user.name to user.full_name)
}