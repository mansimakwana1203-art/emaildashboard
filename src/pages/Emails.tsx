import { useEffect, useState } from "react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { 
  Search, Eye, Loader2, RotateCcw, 
  Pencil, Trash2, Save, CheckCircle2, 
  XCircle, Clock, AlertCircle, Plus, MoreHorizontal
} from "lucide-react";
import { supabase } from "@/lib/supabase";
import { toast } from "sonner";
import { 
  Dialog, DialogContent, DialogHeader, 
  DialogTitle, DialogFooter 
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

type EmailLog = {
  id: string;
  recipient_email: string;
  subject: string;
  campaign_title?: string | null;
  sender_name: string | null;
  sender_id: string;
  status: "sent" | "failed" | "pending" | "invalid";
  created_at: string;
  body: string;
  deleted_at?: string | null;
};

export default function CampaignHistory() {
  const [emails, setEmails] = useState<EmailLog[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  
  const [selectedEmail, setSelectedEmail] = useState<EmailLog | null>(null);
  const [isViewOpen, setIsViewOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [editData, setEditData] = useState({ subject: "", body: "" });

  const fetchEmailHistory = async () => {
    setIsLoading(true);
    try {
      const { data, error } = await supabase
        .from("email_logs")
        .select("*")
        .is("deleted_at", null)
        .order("created_at", { ascending: false });

      if (!error && data) setEmails(data);
    } catch (err) {
      console.error("Error fetching history:", err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => { fetchEmailHistory(); }, []);

  const filteredEmails = emails.filter((email) => 
    email.recipient_email?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    email.campaign_title?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    email.subject?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <DashboardLayout title="Campaign History" subtitle="View and manage your bulk email campaign history.">
      <div className="space-y-8">
        
        {/* Top Header Actions */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div className="relative w-full sm:w-96">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input 
              placeholder="Search campaigns..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 bg-white border-slate-200"
            />
          </div>
          <Button onClick={() => window.location.href='/bulk-send'} className="bg-blue-600 hover:bg-blue-700 shadow-md">
            <Plus className="mr-2 h-4 w-4" /> New Campaign
          </Button>
        </div>

        {/* Campaign Cards Grid */}
        {isLoading ? (
          <div className="flex justify-center py-20"><Loader2 className="animate-spin h-8 w-8 text-blue-600" /></div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredEmails.map((email) => (
              <div key={email.id} className="group relative bg-white border border-slate-200 rounded-2xl p-6 shadow-sm hover:shadow-md transition-all duration-200 flex flex-col">
                
                {/* Status and Action Menu */}
                <div className="flex justify-between items-start mb-4">
                  <div className={`flex items-center gap-1.5 px-3 py-1 rounded-full border text-[11px] font-bold uppercase tracking-wider
                    ${email.status === 'sent' ? 'bg-emerald-50 text-emerald-600 border-emerald-100' : 'bg-amber-50 text-amber-600 border-amber-100'}`}>
                    {email.status === 'sent' ? <CheckCircle2 className="h-3 w-3" /> : <Clock className="h-3 w-3" />}
                    {email.status === 'sent' ? 'Completed' : 'Processing'}
                  </div>
                  
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="icon" className="h-8 w-8 text-slate-400 hover:text-slate-900">
                        <MoreHorizontal className="h-5 w-5" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="w-40">
                      <DropdownMenuItem onClick={() => { setSelectedEmail(email); setIsViewOpen(true); }}>
                        <Eye className="mr-2 h-4 w-4" /> View Detail
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => { 
                        setSelectedEmail(email); 
                        setEditData({ subject: email.subject, body: email.body });
                        setIsEditOpen(true); 
                      }}>
                        <Pencil className="mr-2 h-4 w-4 text-blue-500" /> Edit Log
                      </DropdownMenuItem>
                      <DropdownMenuItem className="text-red-600">
                        <Trash2 className="mr-2 h-4 w-4" /> Delete
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>

                {/* Campaign Info */}
                <h3 className="text-xl font-bold text-slate-800 truncate mb-1">
                  {email.campaign_title || "Untitled Campaign"}
                </h3>
                <code className="text-[11px] bg-slate-50 text-slate-500 px-2 py-0.5 rounded border border-slate-100 w-fit mb-6">
                  "{email.subject.slice(0, 20)}..."
                </code>

                {/* Stats Section */}
                <div className="grid grid-cols-2 gap-4 mb-6">
                  <div>
                    <p className="text-[10px] text-slate-400 uppercase font-bold tracking-widest mb-1">Bulk Count</p>
                    <p className="text-lg font-bold text-slate-700">1</p>
                  </div>
                  <div>
                    <p className="text-[10px] text-slate-400 uppercase font-bold tracking-widest mb-1 text-right">Date</p>
                    <p className="text-sm font-semibold text-slate-600 text-right">{new Date(email.created_at).toLocaleDateString()}</p>
                  </div>
                </div>

                {/* Progress Bar UI */}
                <div className="mt-auto">
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-xs font-bold text-emerald-600">1 Sent</span>
                    <span className="text-xs font-bold text-slate-300">0 Failed</span>
                  </div>
                  <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
                    <div className="h-full bg-blue-600 w-full rounded-full" />
                  </div>
                  <div className="flex justify-between items-center mt-3 text-[10px] text-slate-400 uppercase font-bold">
                    <span>ID: #{email.id.slice(0, 4)}</span>
                    <button className="flex items-center gap-1 hover:text-blue-600 transition-colors">
                      <Clock className="h-3 w-3" /> Process History
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* --- Keep your Dialog/Modal logic here exactly as it was --- */}
      {/* (View Modal and Edit Modal remain the same) */}
      
    </DashboardLayout>
  );
}