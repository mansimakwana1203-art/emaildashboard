import { useEffect, useState } from "react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Search, Loader2, Trash2, ArrowLeft, RefreshCcw, MoreHorizontal, Mail } from "lucide-react";
import { supabase } from "@/lib/supabase";
import { toast } from "sonner";

export default function CampaignHistory() {
  const [allLogs, setAllLogs] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isActionLoading, setIsActionLoading] = useState(false); // For button states
  const [searchQuery, setSearchQuery] = useState("");
  const [viewMode, setViewMode] = useState<'grid' | 'detail'>('grid');
  const [selectedCampaignTitle, setSelectedCampaignTitle] = useState<string | null>(null);
  
  const [selectedRows, setSelectedRows] = useState<string[]>([]);
  const [statusFilter, setStatusFilter] = useState<string>("all");

  const fetchHistory = async () => {
    setIsLoading(true);
    try {
      const { data, error } = await supabase.from("email_logs").select("*").is("deleted_at", null).order("created_at", { ascending: false });
      if (error) throw error;
      setAllLogs(data || []);
    } catch (err) {
      toast.error("Failed to load history");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => { fetchHistory(); }, []);

  // --- LOGIC START: RESEND AND DELETE ---

  const handleResend = async (ids: string[]) => {
  setIsActionLoading(true);
  
  // 1. Find the data of the emails you want to resend
  const emailsToResend = allLogs.filter(log => ids.includes(log.id));
  
  try {
    for (const email of emailsToResend) {
      // --- TRIGGER EMAIL SEND HERE ---
      // (Your actual API call to Resend/SendGrid/etc goes here)

      // 2. INSERT A NEW LOG TO SHOW IN HISTORY
      const { error } = await supabase
        .from("email_logs")
        .insert([{
          recipient_email: email.recipient_email,
          campaign_title: email.campaign_title,
          subject: `[RESENT] ${email.subject}`, // Optional: Tag the subject
          body: email.body,
          status: 'sent', // Or 'queued' depending on your backend
          created_at: new Date().toISOString()
        }]);

      if (error) throw error;
    }
    
    toast.success(`Resent ${ids.length} email(s) and updated history`);
    
    // 3. Refresh the UI to show the new logs
    fetchHistory(); 
    setSelectedRows([]); 
  } catch (err) {
    toast.error("Failed to resend or log the email");
  } finally {
    setIsActionLoading(false);
  }
};

  const handleDelete = async (ids: string[]) => {
    if (!confirm(`Are you sure you want to delete ${ids.length} record(s)?`)) return;
    
    setIsActionLoading(true);
    try {
      const { error } = await supabase
        .from("email_logs")
        .update({ deleted_at: new Date().toISOString() }) // Soft delete
        .in("id", ids);

      if (error) throw error;

      toast.success("Deleted successfully");
      setAllLogs(prev => prev.filter(log => !ids.includes(log.id)));
      setSelectedRows([]);
    } catch (err) {
      toast.error("Error deleting records");
    } finally {
      setIsActionLoading(false);
    }
  };

  // --- LOGIC END ---

  const wrappedCampaigns = allLogs.reduce((acc: any[], log) => {
    const title = log.campaign_title || "Untitled Campaign";
    let existing = acc.find(c => c.title === title);
    if (!existing) {
      existing = { title, subject: log.subject, body: log.body, date: log.created_at, total: 0, sent: 0, invalid: 0, failed: 0 };
      acc.push(existing);
    }
    existing.total++;
    if (log.status === 'sent') existing.sent++;
    else if (log.status === 'invalid') existing.invalid++;
    else if (log.status === 'failed') existing.failed++;
    return acc;
  }, []);

  const detailedEmails = allLogs
    .filter(log => log.campaign_title === selectedCampaignTitle)
    .filter(log => statusFilter === "all" ? true : log.status === statusFilter);

  const campaignSummary = wrappedCampaigns.find(c => c.title === selectedCampaignTitle);

  const toggleSelectAll = () => {
    if (selectedRows.length === detailedEmails.length) setSelectedRows([]);
    else setSelectedRows(detailedEmails.map(e => e.id));
  };

  const toggleRow = (id: string) => {
    setSelectedRows(prev => prev.includes(id) ? prev.filter(item => item !== id) : [...prev, id]);
  };

  if (viewMode === 'detail' && selectedCampaignTitle) {
    return (
      <DashboardLayout title="Campaign Detail" subtitle={`Viewing: ${selectedCampaignTitle}`}>
        <div className="space-y-6">
          <div className="flex justify-between items-center">
            <Button variant="outline" onClick={() => { setViewMode('grid'); setSelectedRows([]); setStatusFilter("all"); }} className="rounded-xl">
              <ArrowLeft className="mr-2 h-4 w-4" /> Back to History
            </Button>
            
            {selectedRows.length > 0 && (
              <div className="flex gap-2 animate-in fade-in zoom-in-95 duration-200">
                <Button 
                  size="sm" 
                  variant="outline" 
                  disabled={isActionLoading}
                  onClick={() => handleResend(selectedRows)}
                  className="text-blue-600 border-blue-100 bg-blue-50 hover:bg-blue-100"
                >
                  <RefreshCcw className={`mr-2 h-3 w-3 ${isActionLoading ? 'animate-spin' : ''}`} /> 
                  Resend ({selectedRows.length})
                </Button>
                <Button 
                  size="sm" 
                  variant="destructive" 
                  disabled={isActionLoading}
                  onClick={() => handleDelete(selectedRows)}
                  className="bg-red-500 hover:bg-red-600"
                >
                  <Trash2 className="mr-2 h-3 w-3" /> Delete
                </Button>
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-4 space-y-4">
              <div className="bg-white p-6 rounded-3xl border shadow-sm">
                <h3 className="font-bold text-slate-800 mb-4 flex items-center gap-2"><Mail className="h-4 w-4 text-blue-500" /> Content Preview</h3>
                <div className="space-y-4 text-sm">
                  <div><label className="text-[10px] font-black text-slate-400 uppercase">Subject</label><p className="font-bold">{campaignSummary?.subject}</p></div>
                  <div><label className="text-[10px] font-black text-slate-400 uppercase">Body</label><div className="mt-2 p-4 bg-slate-50 rounded-2xl border text-xs h-64 overflow-y-auto whitespace-pre-wrap">{campaignSummary?.body}</div></div>
                </div>
              </div>
            </div>

            <div className="lg:col-span-8 bg-white rounded-3xl border shadow-sm overflow-hidden">
              <div className="p-5 border-b flex justify-between items-center bg-slate-50/50">
                <h3 className="font-bold">Recipient List ({detailedEmails.length})</h3>
                <div className="flex gap-2">
                  <button onClick={() => setStatusFilter("all")} className={`text-[12px] font-bold px-8 py-1 rounded-full transition-all ${statusFilter === 'all' ? 'bg-slate-800 text-white' : 'bg-slate-100 text-slate-500 hover:bg-slate-200'}`}>All</button>
                  <button onClick={() => setStatusFilter("sent")} className={`text-[12px] font-bold px-8 py-1 rounded-full transition-all ${statusFilter === 'sent' ? 'bg-emerald-500 text-white' : 'bg-emerald-50 text-emerald-600 hover:bg-emerald-100'}`}>Sent</button>
                  <button onClick={() => setStatusFilter("invalid")} className={`text-[12px] font-bold px-8 py-1 rounded-full transition-all ${statusFilter === 'invalid' ? 'bg-amber-500 text-white' : 'bg-amber-50 text-amber-600 hover:bg-amber-100'}`}>Invalid</button>
                </div>
              </div>
              
              <div className="overflow-x-auto">
                <table className="w-full text-left">
                  <thead className="bg-slate-50/50 text-[10px] font-bold text-slate-400 uppercase">
                    <tr>
                      <th className="px-6 py-4 w-4">
                        <input 
                          type="checkbox" 
                          className="w-4 h-4 rounded border-slate-300 accent-blue-600 cursor-pointer"
                          checked={selectedRows.length === detailedEmails.length && detailedEmails.length > 0}
                          onChange={toggleSelectAll}
                        />
                      </th>
                      <th className="px-2 py-4">Recipient</th>
                      <th className="px-6 py-4">Status</th>
                      <th className="px-6 py-4">Time</th>
                      <th className="px-6 py-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y">
                    {detailedEmails.map((email) => (
                      <tr key={email.id} className={`hover:bg-slate-50/50 transition-colors ${selectedRows.includes(email.id) ? 'bg-blue-50/40' : ''}`}>
                        <td className="px-6 py-4">
                          <input 
                            type="checkbox" 
                            className="w-4 h-4 rounded border-slate-300 accent-blue-600 cursor-pointer"
                            checked={selectedRows.includes(email.id)}
                            onChange={() => toggleRow(email.id)}
                          />
                        </td>
                        <td className="px-2 py-4 text-sm font-medium">{email.recipient_email}</td>
                        <td className="px-6 py-4">
                          <span className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase border ${
                            email.status === 'sent' ? 'bg-emerald-50 text-emerald-600 border-emerald-100' :
                            email.status === 'invalid' ? 'bg-amber-50 text-amber-600 border-amber-100' : 'bg-red-50 text-red-600 border-red-100'
                          }`}>{email.status}</span>
                        </td>
                        <td className="px-6 py-4 text-xs text-slate-400">{new Date(email.created_at).toLocaleString()}</td>
                        <td className="px-6 py-4 text-right flex justify-end gap-1">
                          <Button 
                            variant="ghost" 
                            size="icon" 
                            className="h-8 w-8 hover:text-blue-600"
                            onClick={() => handleResend([email.id])}
                          >
                            <RefreshCcw className="h-3.5 w-3.5" />
                          </Button>
                          <Button 
                            variant="ghost" 
                            size="icon" 
                            className="h-8 w-8 text-slate-300 hover:text-red-500 transition-colors"
                            onClick={() => handleDelete([email.id])}
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout title="Campaign History" subtitle="Manage wrapped records">
      <div className="space-y-6">
        <div className="flex justify-between gap-4">
          <div className="relative flex-1 max-w-sm">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input placeholder="Search campaigns..." className="pl-10 rounded-xl" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} />
          </div>
        </div>

        {isLoading ? <div className="flex justify-center py-10"><Loader2 className="animate-spin" /></div> : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {wrappedCampaigns.filter(c => c.title.toLowerCase().includes(searchQuery.toLowerCase())).map((camp, idx) => (
              <div key={idx} onClick={() => { setSelectedCampaignTitle(camp.title); setViewMode('detail'); }} className="bg-white border rounded-[32px] p-7 shadow-sm hover:shadow-xl transition-all cursor-pointer border-slate-100">
                <div className="flex justify-between items-start mb-6"><span className="bg-blue-50 text-blue-600 px-4 py-1.5 rounded-full text-[10px] font-black uppercase border border-blue-100">campaign</span><MoreHorizontal className="text-slate-300" /></div>
                <h3 className="font-bold text-2xl text-slate-800 mb-1">{camp.title}</h3>
                <p className="text-sm text-slate-400 mb-8">{camp.subject}</p>
                <div className="flex justify-between items-center bg-slate-50 rounded-2xl p-4 mb-6">
                  <div><p className="text-[10px] font-black text-slate-400 uppercase">Recipients</p><p className="text-2xl font-black text-slate-800">{camp.total}</p></div>
                  <div className="text-right"><p className="text-[10px] font-black text-slate-400 uppercase">Date</p><p className="text-xs font-bold text-slate-600">{new Date(camp.date).toLocaleDateString()}</p></div>
                </div>
                <div className="space-y-3">
                  <div className="flex justify-between text-[10px] font-black uppercase tracking-widest"><span className="text-emerald-500">{camp.sent} Sent</span><span className="text-amber-500">{camp.invalid} Invalid</span></div>
                  <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden flex">
                    <div className="bg-emerald-500 h-full" style={{ width: `${(camp.sent / camp.total) * 100}%` }} />
                    <div className="bg-amber-400 h-full" style={{ width: `${(camp.invalid / camp.total) * 100}%` }} />
                    <div className="bg-red-500 h-full" style={{ width: `${(camp.failed / camp.total) * 100}%` }} />
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}