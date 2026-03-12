import { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom"; 
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableRow, TableHeader, TableHead } from "@/components/ui/table";
import { CheckCircle2, XCircle, ListChecks, ArrowRight, Trash2, ArrowLeft, UploadCloud, Save, Edit2 } from "lucide-react";
import { supabase } from "@/lib/supabase";
import { toast } from "sonner";

type Recipient = {
  email: string;
  name: string;
  status: "valid" | "invalid";
};

const isValidEmail = (email: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

export default function EmailLsit() {
  const navigate = useNavigate(); 
  const [view, setView] = useState<"setup" | "review">("setup");
  const [savedLists, setSavedLists] = useState<any[]>([]);
  const [recipients, setRecipients] = useState<Recipient[]>([]);
  const [manualInput, setManualInput] = useState("");
  const [campaignTitle, setCampaignTitle] = useState("");
  const [editingListId, setEditingListId] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    fetchSavedLists();
  }, []);

  const fetchSavedLists = async () => {
    const { data } = await supabase
      .from('saved_lists')
      .select('*')
      .order('created_at', { ascending: false });
    setSavedLists(data || []);
  };

  // DELETE Logic
  const deleteList = async (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    const { error } = await supabase.from('saved_lists').delete().eq('id', id);
    if (error) toast.error("Delete failed");
    else {
      toast.success("List deleted");
      fetchSavedLists();
    }
  };

  // UPDATE Logic (Title Change)
  const updateListTitle = async (e: React.MouseEvent, id: string, oldTitle: string) => {
    e.stopPropagation();
    const newTitle = prompt("Enter new title:", oldTitle);
    if (!newTitle || newTitle === oldTitle) return;

    const { error } = await supabase.from('saved_lists').update({ title: newTitle }).eq('id', id);
    if (error) toast.error("Update failed");
    else {
      toast.success("Title updated");
      fetchSavedLists();
    }
  };

  const handleGoToContent = () => {
    if (recipients.length === 0) return toast.error("Please add recipients first");
    navigate("/bulk-send", { 
      state: { recipients: recipients, campaignTitle: campaignTitle } 
    });
  };

  const handleManualInputChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const value = e.target.value;
    const formattedValue = value.replace(/[ ,;]+/g, "\n");
    const cleanValue = formattedValue.replace(/\n\n+/g, "\n");
    setManualInput(cleanValue);
  };

  const handleSelectSavedList = (list: any) => {
    setCampaignTitle(list.title);
    const lines = list.recipient_data.split("\n").filter((l: string) => l.trim());
    const parsed = lines.map((line: string) => {
      const [email, name = ""] = line.split(",");
      return { 
        email: email.trim(), 
        name: name.trim(), 
        status: isValidEmail(email.trim()) ? "valid" : "invalid" 
      };
    }).filter(r => r.status === "valid") as Recipient[];
    
    setRecipients(parsed);
    setView("review");
    toast.success(`Loaded ${parsed.length} recipients from "${list.title}"`);
  };

  const parseEmails = async (mode: "save" | "next") => {
    if (!manualInput.trim()) return toast.error("Please enter emails");
    
    const lines = manualInput.split("\n").filter((l) => l.trim());
    const validOnly = lines.map((line) => {
      const [email, name = ""] = line.split(",");
      const trimmedEmail = email.trim();
      return { 
        email: trimmedEmail, 
        name: name.trim(), 
        status: isValidEmail(trimmedEmail) ? "valid" : "invalid" 
      };
    }).filter(r => r.status === "valid") as Recipient[];

    if (validOnly.length === 0) return toast.error("No valid emails detected.");

    // CREATE Logic (Parse & Save)
    if (mode === "save") {
      if (!campaignTitle.trim()) return toast.error("Please enter a Campaign Title first");
      
      const { error } = await supabase.from('saved_lists').insert([{
        title: campaignTitle,
        recipient_data: manualInput,
        recipient_count: validOnly.length
      }]);

      if (error) {
        toast.error("Database error: " + error.message);
        return;
      }
      toast.success("List saved to database");
      fetchSavedLists();
    }

    setRecipients([...recipients, ...validOnly]);
    setManualInput("");
    setView("review");
  };

  const handleFileSelect = async (file: File) => {
    if (file.size > 5 * 1024 * 1024) return toast.error("File size exceeds 5MB limit");
    const text = await file.text();
    const lines = text.split("\n").filter(line => line.trim());
    
    const validOnly = lines.map((line) => {
      const [email, name = ""] = line.split(",");
      if (!email) return null;
      return {
        email: email.trim(),
        name: name.trim(),
        status: isValidEmail(email.trim()) ? "valid" : "invalid",
      };
    }).filter(r => r !== null && r.status === "valid") as Recipient[];
    
    setRecipients([...recipients, ...validOnly]);
    setView("review");
    toast.success("CSV Uploaded successfully");
  };

  const removeRecipient = (index: number) => {
    const updated = [...recipients];
    updated.splice(index, 1);
    setRecipients(updated);
  };

  return (
    <DashboardLayout 
      title={view === "setup" ? "Bulk Email" : "Review Recipients"} 
      subtitle={view === "setup" ? "Send with per-email time delay" : `Managing: ${campaignTitle || 'New Campaign'}`}
    >
      <div className="max-w-[1400px] mx-auto space-y-8 pb-20">
        <div className="flex gap-8 border-b pb-4"></div>

        {view === "setup" ? (
          <>
            <div className="space-y-4">
              <Label className="text-lg font-bold">Campaign Title</Label>
              <Input
                value={campaignTitle}
                onChange={(e) => setCampaignTitle(e.target.value)}
                placeholder="e.g. February Promotion"
                className="h-14 text-lg bg-white"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <Card className="shadow-sm">
                <CardHeader className="border-b bg-slate-50/30"><CardTitle className="text-md">Manual Entry</CardTitle></CardHeader>
                <CardContent className="p-4 flex flex-col space-y-4">
                  <Textarea placeholder="email@example.com, Name" value={manualInput} onChange={handleManualInputChange} className="min-h-[200px] bg-white font-mono text-sm" />
                  <div className="flex gap-3">
                    <Button variant="outline" onClick={() => parseEmails("save")} className="flex-1 h-12 font-bold border-blue-200 text-blue-600 hover:bg-blue-50">
                        <Save className="w-4 h-4 mr-2" /> Parse & Save
                    </Button>
                    <Button onClick={() => parseEmails("next")} className="flex-1 h-12 font-bold bg-blue-600">
                        Parse & Next <ArrowRight className="w-4 h-4 ml-2" />
                    </Button>
                  </div>
                </CardContent>
              </Card>

              <Card className="shadow-sm border-dashed">
                <CardHeader className="border-b bg-slate-50/30"><CardTitle className="text-md">CSV Upload (Max 5MB)</CardTitle></CardHeader>
                <CardContent className="p-4 flex flex-col items-center justify-center min-h-[260px]">
                  <div onClick={() => fileInputRef.current?.click()} className="w-full h-full border-2 border-dashed rounded-2xl flex flex-col items-center justify-center space-y-4 cursor-pointer hover:bg-slate-50 transition-colors py-10">
                    <UploadCloud className="h-12 w-12 text-blue-400" />
                    <div className="text-center">
                        <p className="text-sm text-slate-600 font-bold">Click to upload .csv file</p>
                        <p className="text-xs text-slate-400 mt-1">Maximum file size: 5MB</p>
                    </div>
                    <input type="file" ref={fileInputRef} className="hidden" accept=".csv" onChange={(e) => e.target.files && handleFileSelect(e.target.files[0])} />
                  </div>
                </CardContent>
              </Card>
            </div>

            <Card className="shadow-sm">
                <CardHeader className="border-b bg-slate-50/50">
                  <CardTitle className="text-md flex items-center gap-2">
                    <ListChecks className="w-5 h-5 text-blue-500" /> Saved Lists
                  </CardTitle>
                </CardHeader>
                <CardContent className="p-6">
                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                    {savedLists.length > 0 ? savedLists.map(list => (
                        <div key={list.id} onClick={() => handleSelectSavedList(list)} className="relative flex flex-col p-4 rounded-xl border bg-white hover:border-blue-500 hover:shadow-md transition-all group cursor-pointer">
                          <div className="flex justify-between items-start mb-2">
                            <p className="font-bold text-slate-700 truncate pr-8">{list.title}</p>
                            <div className="flex gap-1 absolute right-2 top-2 opacity-0 group-hover:opacity-100 transition-opacity">
                              <Button size="icon" variant="ghost" className="h-7 w-7 text-slate-400 hover:text-blue-600" onClick={(e) => updateListTitle(e, list.id, list.title)}>
                                <Edit2 className="h-3.5 w-3.5" />
                              </Button>
                              <Button size="icon" variant="ghost" className="h-7 w-7 text-slate-400 hover:text-red-600" onClick={(e) => deleteList(e, list.id)}>
                                <Trash2 className="h-3.5 w-3.5" />
                              </Button>
                            </div>
                          </div>
                          <p className="text-xs text-slate-500">{list.recipient_count} recipients</p>
                        </div>
                    )) : (
                        <p className="col-span-full text-center py-10 text-slate-400 italic">No saved lists found</p>
                    )}
                  </div>
                </CardContent>
            </Card>
          </>
        ) : (
          <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="flex items-center justify-between">
              <Button variant="ghost" onClick={() => setView("setup")} className="text-slate-500 hover:text-blue-600 hover:bg-blue-50">
                <ArrowLeft className="mr-2 h-4 w-4" /> Back to Selection
              </Button>
              <div className="flex gap-3">
                <Button variant="outline" className="border-slate-200" onClick={() => setView("setup")}>Add More</Button>
                <Button onClick={handleGoToContent} className="bg-blue-600 hover:bg-blue-700 shadow-lg shadow-blue-100 px-8">
                  Next: Content <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </div>
            </div>

            <Card className="shadow-sm border-slate-200 overflow-hidden bg-white">
              <CardHeader className="border-b border-slate-100 bg-slate-50/30 px-6 py-5">
                <div className="flex flex-col gap-1">
                  <CardTitle className="text-xl font-bold text-slate-800">Review Recipients</CardTitle>
                  <div className="flex items-center gap-2">
                    <span className="flex h-2 w-2 rounded-full bg-emerald-500"></span>
                    <p className="text-sm text-slate-500 font-medium">
                      {recipients.length} valid emails ready to send
                    </p>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="p-0">
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader className="bg-slate-50/50">
                      <TableRow className="hover:bg-transparent border-b border-slate-100">
                        <TableHead className="pl-6 py-4 text-slate-500 font-semibold text-xs uppercase tracking-wider">Email Address</TableHead>
                        <TableHead className="py-4 text-slate-500 font-semibold text-xs uppercase tracking-wider">Recipient Name</TableHead>
                        <TableHead className="py-4 text-center text-slate-500 font-semibold text-xs uppercase tracking-wider">Status</TableHead>
                        <TableHead className="pr-6 py-4 text-right text-slate-500 font-semibold text-xs uppercase tracking-wider">Action</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {recipients.map((r, i) => (
                        <TableRow key={i} className="group hover:bg-blue-50/30 transition-colors border-b border-slate-50 last:border-0">
                          <TableCell className="pl-6 py-4 font-medium text-slate-700 max-w-[400px] truncate">{r.email}</TableCell>
                          <TableCell className="py-4 text-slate-600">{r.name || <span className="text-slate-300 italic text-xs">No name</span>}</TableCell>
                          <TableCell className="py-4 text-center">
                            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-700 border border-emerald-200">
                              <CheckCircle2 className="mr-1 h-3 w-3" /> VALID
                            </span>
                          </TableCell>
                          <TableCell className="pr-6 py-4 text-right">
                            <Button variant="ghost" size="sm" onClick={() => removeRecipient(i)} className="text-slate-400 hover:text-red-600 hover:bg-red-50">
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}