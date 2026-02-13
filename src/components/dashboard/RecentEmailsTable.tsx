import { useEffect, useState } from "react";
import { 
  CheckCircle2, XCircle, Clock, AlertCircle, 
  MoreHorizontal, RefreshCcw, Pencil, Trash2 
} from "lucide-react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, 
  DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger 
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { supabase } from "@/lib/supabase";
import { toast } from "sonner"; // Assuming you use sonner for notifications

type EmailLog = {
  id: string;
  recipient_email: string;
  subject: string;
  sender_name: string | null;
  status: "sent" | "failed" | "pending" | "invalid";
  created_at: string;
  body: string;
};

const statusConfig = {
  sent: { icon: CheckCircle2, label: "Sent", className: "bg-green-500/10 text-green-500 border-green-500/20" },
  failed: { icon: XCircle, label: "Failed", className: "bg-red-500/10 text-red-500 border-red-500/20" },
  pending: { icon: Clock, label: "Pending", className: "bg-yellow-500/10 text-yellow-500 border-yellow-500/20" },
  invalid: { icon: AlertCircle, label: "Invalid", className: "bg-gray-500/10 text-gray-500 border-gray-500/20" },
};

export function RecentEmailsTable() {
  const [emails, setEmails] = useState<EmailLog[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchRecentEmails();
    
    // Listen for ALL changes (Insert, Update, Delete) to keep UI in perfect sync
    const channel = supabase
      .channel('db-history-sync')
      .on('postgres_changes', 
        { event: '*', schema: 'public', table: 'email_logs' }, 
        () => fetchRecentEmails()
      )
      .subscribe();

    return () => { supabase.removeChannel(channel); };
  }, []);

  async function fetchRecentEmails() {
    try {
      const { data, error } = await supabase
        .from("email_logs")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(10);

      if (error) throw error;
      if (data) setEmails(data);
    } catch (error) {
      console.error("Error fetching history:", error);
    } finally {
      setIsLoading(false);
    }
  }

  // --- Authorized Actions ---

  const handleDelete = async (id: string) => {
    const { error } = await supabase.from("email_logs").delete().eq("id", id);
    if (error) {
      toast.error("Failed to delete log");
    } else {
      toast.success("Log deleted");
    }
  };

  const handleResend = async (email: EmailLog) => {
    toast.info(`Resending to ${email.recipient_email}...`);
    try {
      const { error } = await supabase.functions.invoke('send-emails', {
        body: { 
          recipients: [{ 
            email: email.recipient_email, 
            subject: `[Resend] ${email.subject}`, 
            body: email.body 
          }] 
        },
      });

      if (error) throw error;
      toast.success("Email resent successfully!");
    } catch (err) {
      toast.error("Resend failed. Check your Edge Function logs.");
    }
  };

  return (
    <div className="rounded-xl border bg-card shadow-sm overflow-hidden">
      <div className="p-4 border-b bg-muted/20 flex justify-between items-center">
        <div>
          <h3 className="font-semibold text-foreground">Email Sending History</h3>
          <p className="text-xs text-muted-foreground">Authorized real-time database logs</p>
        </div>
        <div className="flex items-center gap-2">
          <div className="h-2 w-2 rounded-full bg-green-500 animate-pulse" />
          <span className="text-[10px] font-bold uppercase text-muted-foreground">Live</span>
        </div>
      </div>

      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Recipient</TableHead>
            <TableHead>Subject</TableHead>
            <TableHead>Status</TableHead>
            <TableHead>Date & Time</TableHead>
            <TableHead className="text-right">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {isLoading ? (
            <TableRow><TableCell colSpan={5} className="text-center py-10">Loading history...</TableCell></TableRow>
          ) : emails.length === 0 ? (
            <TableRow>
              <TableCell colSpan={5} className="text-center py-10 text-muted-foreground">
                No history found. Try sending a campaign!
              </TableCell>
            </TableRow>
          ) : (
            emails.map((email) => {
              const status = statusConfig[email.status] || statusConfig.pending;
              const StatusIcon = status.icon;

              return (
                <TableRow key={email.id} className="hover:bg-muted/50 transition-colors">
                  <TableCell className="font-medium">
                    <div className="flex items-center gap-3">
                      <Avatar className="h-8 w-8 border">
                        <AvatarFallback className="text-[10px] bg-primary/5">
                          {/* Safe navigation prevents crash if sender_name is null */}
                          {email.sender_name?.slice(0, 2).toUpperCase() || "AD"}
                        </AvatarFallback>
                      </Avatar>
                      <div className="flex flex-col">
                        <span className="text-sm truncate max-w-[180px]">{email.recipient_email}</span>
                        <span className="text-[10px] text-muted-foreground">{email.sender_name || "Admin"}</span>
                      </div>
                    </div>
                  </TableCell>
                  
                  <TableCell className="max-w-[150px] truncate text-muted-foreground text-sm">
                    {email.subject}
                  </TableCell>

                  <TableCell>
                    <div className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full border text-[11px] font-semibold ${status.className}`}>
                      <StatusIcon className="h-3.5 w-3.5" />
                      {status.label}
                    </div>
                  </TableCell>

                  <TableCell className="text-[11px] text-muted-foreground">
                    {new Date(email.created_at).toLocaleString([], { 
                      month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' 
                    })}
                  </TableCell>

                  <TableCell className="text-right">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" className="h-8 w-8 p-0">
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuLabel>Manage Log</DropdownMenuLabel>
                        <DropdownMenuItem onClick={() => handleResend(email)}>
                          <RefreshCcw className="mr-2 h-4 w-4" /> Resend Email
                        </DropdownMenuItem>
                        <DropdownMenuItem>
                          <Pencil className="mr-2 h-4 w-4" /> Edit Details
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem 
                          onClick={() => handleDelete(email.id)}
                          className="text-red-600 focus:text-red-600"
                        >
                          <Trash2 className="mr-2 h-4 w-4" /> Delete Permanently
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              );
            })
          )}
        </TableBody>
      </Table>
    </div>
  );
}