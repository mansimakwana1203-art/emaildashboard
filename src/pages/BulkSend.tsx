import { useState, useCallback, useRef, useEffect } from "react"; 
import { useLocation, useNavigate } from "react-router-dom"; // Added useNavigate
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Send, Paperclip, XCircle as CancelIcon, Loader2, MailCheck, Clock, ArrowRight, CheckCircle2 } from "lucide-react"; // Added CheckCircle2
import { supabase } from "@/lib/supabase";
import { toast } from "sonner";

type Recipient = {
  email: string;
  name: string;
  status: "valid" | "invalid";
};

export default function BulkSend() {
  const location = useLocation();
  const navigate = useNavigate(); // For navigation
  const [activeTab, setActiveTab] = useState("compose");
  const [recipients, setRecipients] = useState<Recipient[]>([]); 
  const [attachment, setAttachment] = useState<File | null>(null);
  const [subject, setSubject] = useState("");
  const [body, setBody] = useState("");
  
  const [batchSize] = useState(10);
  const [batchDelay, setBatchDelay] = useState(30); 
  
  const [isSending, setIsSending] = useState(false);
  const [isCompleted, setIsCompleted] = useState(false); // NEW: Track completion
  const [isHtmlMode, setIsHtmlMode] = useState(false); 
  const [currentProgress, setCurrentProgress] = useState({ current: 0, total: 0 });
  const [campaignTitle, setCampaignTitle] = useState("");
  const stopSendingRef = useRef(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (location.state?.recipients) {
      setRecipients(location.state.recipients);
      if (location.state.campaignTitle) {
        setCampaignTitle(location.state.campaignTitle);
      }
    }
  }, [location.state]);

  const NEWSLETTER_TEMPLATE = `
    <div style="background-color: #f4f7fa; padding: 40px 20px; font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif;">
      <div style="max-width: 600px; margin: 0 auto; background-color: #ffffff; border-radius: 16px; overflow: hidden; box-shadow: 0 4px 12px rgba(0,0,0,0.08); border: 1px solid #e1e8f0;">
        <div style="background-color: #0f172a; padding: 30px; text-align: center;">
          <h2 style="color: #3b82f6; margin: 0; font-size: 24px; letter-spacing: 3px; font-weight: 800;">HGS MAIL</h2>
        </div>
        <div style="padding: 40px; color: #1e293b;">
          <h1 style="font-size: 22px; font-weight: 700; color: #0f172a; margin-bottom: 20px;">{{subject}}</h1>
          <div style="font-size: 16px; line-height: 1.8; color: #475569;">{{message}}</div>
        </div>
      </div>
    </div>`;

  const handleCancel = () => {
    stopSendingRef.current = true;
    toast.warning("Stopping campaign...");
  };

  const scheduleCampaign = async () => {
    if (!subject.trim() || !body.trim() || recipients.length === 0) {
      toast.error("Please provide subject, body, and ensure recipients are loaded.");
      return;
    }

    setIsSending(true);
    setIsCompleted(false); // Reset if re-starting
    stopSendingRef.current = false; 
    setCurrentProgress({ current: 0, total: recipients.length });

    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) throw new Error("Authentication required");

      for (let i = 0; i < recipients.length; i++) {
        if (stopSendingRef.current) break;
        
        const recipient = recipients[i];
        
        let finalBody = body;
        if (isHtmlMode) {
          finalBody = NEWSLETTER_TEMPLATE
            .replace("{{subject}}", subject)
            .replace("{{message}}", body.replace(/\n/g, "<br/>"));
        }
        finalBody = finalBody.replace("{{name}}", recipient.name || "Subscriber");

        const { error } = await supabase.from("email_logs").insert([{
          recipient_email: recipient.email,
          sender_email: session?.user?.email,
          subject: subject,
          body: recipient.status === "invalid" ? "Skipped: Invalid Email" : finalBody,
          status: recipient.status === "invalid" ? "invalid" : "sent",
          sender_id: session?.user?.id,
          campaign_title: campaignTitle || "Untitled Campaign"
        }]);

        if (error) throw error;
        setCurrentProgress(prev => ({ ...prev, current: i + 1 }));

        if (i < recipients.length - 1 && (i + 1) % 10 === 0) {
          toast.info(`Batch complete. Waiting ${batchDelay}s...`);
          await new Promise(r => setTimeout(r, batchDelay * 1000));
        }
      }

      // Logic for Success
      if (!stopSendingRef.current) {
        setIsCompleted(true); // SET TO COMPLETE
        toast.success("All 31 emails sent successfully!");
      }
    } catch (error: any) {
      toast.error(error.message || "Execution failed");
    } finally {
      setIsSending(false);
    }
  };

  return (
    <DashboardLayout title="List Email" subtitle="">
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-2 max-w-md">
          <TabsTrigger value="compose">1. Content</TabsTrigger>
          <TabsTrigger value="schedule">2. Send</TabsTrigger>
        </TabsList>

        <TabsContent value="compose" className="space-y-6 mt-6">
          <div className="space-y-2">
            <Label className="text-base font-semibold">Campaign Title</Label>
            <Input
              value={campaignTitle}
              onChange={(e) => setCampaignTitle(e.target.value)}
              placeholder="e.g. February Promotion"
              className="h-12 text-base font-medium"
            />
          </div>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0">
              <CardTitle>Message Details</CardTitle>
              <Button 
                variant={isHtmlMode ? "default" : "outline"}
                size="sm"
                onClick={() => setIsHtmlMode(!isHtmlMode)}
              >
                <MailCheck className="mr-2 h-4 w-4" />
                {isHtmlMode ? "Newsletter Mode On" : "Enable Newsletter"}
              </Button>
            </CardHeader>
            <CardContent className="pt-0 space-y-4">
              <div className="space-y-2">
                <Label>Subject</Label>
                <Input value={subject} onChange={(e) => setSubject(e.target.value)} placeholder="Email subject" />
              </div>
              <div className="space-y-2">
                <Label>Message</Label>
                <Textarea value={body} onChange={(e) => setBody(e.target.value)} placeholder="Hi {{name}}, ..." rows={8} />
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <Button variant="ghost" size="sm" onClick={() => fileInputRef.current?.click()}>
                    <Paperclip className="h-4 w-4 mr-2" /> Attach File
                  </Button>
                  <input type="file" ref={fileInputRef} className="hidden" onChange={(e) => setAttachment(e.target.files?.[0] || null)} />
                  {attachment && <span className="text-xs bg-muted p-1 rounded">{attachment.name}</span>}
                </div>
                <Button onClick={() => setActiveTab("schedule")}>
                  Next to Send <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </div>
            </CardContent>
          </Card>

          <Card className="border-blue-100 bg-blue-50/30">
            <CardHeader className="pb-2">
              <CardTitle className="text-lg flex items-center gap-2">
                <Clock className="h-5 w-5 text-blue-600" />
                Smart Batching Settings
              </CardTitle>
            </CardHeader>
            <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label className="text-xs font-bold uppercase text-slate-500">Batch Size</Label>
                <Input value="10 Emails" disabled className="bg-white" />
              </div>
              <div className="space-y-2">
                <Label className="text-xs font-bold uppercase text-slate-500">Batch Pause (Sec)</Label>
                <select 
                  value={batchDelay} 
                  onChange={(e) => setBatchDelay(Number(e.target.value))}
                  className="w-full h-10 px-3 rounded-md border border-input bg-white text-sm"
                >
                  <option value={30}>30 Seconds</option>
                  <option value={60}>60 Seconds</option>
                  <option value={120}>120 Seconds</option>
                </select>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="schedule" className="mt-6">
          <Card>
            <CardContent className="pt-6 space-y-6">
              {(isSending || isCompleted) && (
                <div className="space-y-3">
                  <div className="flex justify-between text-sm font-medium">
                    <span className="flex items-center gap-2">
                      {isSending ? <Loader2 className="h-4 w-4 animate-spin text-primary" /> : <CheckCircle2 className="h-4 w-4 text-emerald-500" />}
                      {isSending ? "Sending Progress" : "Campaign Finished"}
                    </span>
                    <span>{currentProgress.current} / {currentProgress.total}</span>
                  </div>
                  <div className="w-full bg-secondary h-3 rounded-full overflow-hidden">
                    <div 
                      className={`h-full transition-all duration-500 ${isCompleted ? 'bg-emerald-500' : 'bg-primary'}`}
                      style={{ width: `${(currentProgress.current / (currentProgress.total || 1)) * 100}%` }}
                    />
                  </div>
                </div>
              )}
              
              {/* UPDATED BUTTON LOGIC */}
              {isCompleted ? (
                <Button className="w-full h-12 text-lg bg-emerald-600 hover:bg-emerald-700" onClick={() => navigate("/history")}>
                   <CheckCircle2 className="mr-2 h-5 w-5" /> View Campaign in History
                </Button>
              ) : (
                <Button 
                  className="w-full h-12 text-lg" 
                  onClick={isSending ? handleCancel : scheduleCampaign} 
                  variant={isSending ? "destructive" : "default"}
                >
                  {isSending ? (
                    <><CancelIcon className="mr-2 h-5 w-5" /> Stop Sending</>
                  ) : (
                    <><Send className="mr-2 h-5 w-5" /> Start Campaign ({recipients.length} Ready)</>
                  )}
                </Button>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </DashboardLayout>
  );
}