import { useState, useCallback, useRef } from "react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableRow } from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { CheckCircle2, XCircle, Send, Paperclip, XCircle as CancelIcon, Loader2, MailCheck } from "lucide-react";
import { supabase } from "@/lib/supabase";
import { recordActivity } from "@/lib/activity"; 
import { toast } from "sonner";

type Recipient = {
  email: string;
  name: string;
  status: "valid" | "invalid";
};

const isValidEmail = (email: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

export default function BulkSend() {
  const [recipients, setRecipients] = useState<Recipient[]>([]);
  const [manualInput, setManualInput] = useState("");
  const [attachment, setAttachment] = useState<File | null>(null);
  const [subject, setSubject] = useState("");
  const [body, setBody] = useState("");
  const [gapSeconds, setGapSeconds] = useState(2);
  const [isSending, setIsSending] = useState(false);
  const [isHtmlMode, setIsHtmlMode] = useState(false); // NEW: HTML Mode State
  const [currentProgress, setCurrentProgress] = useState({ current: 0, total: 0 });
  const [campaignTitle, setCampaignTitle] = useState("");
  
  const stopSendingRef = useRef(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // NEWSLETTER HTML TEMPLATE
  const NEWSLETTER_TEMPLATE = `
    <div style="background-color: #f4f7fa; padding: 40px 20px; font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif;">
      <div style="max-width: 600px; margin: 0 auto; background-color: #ffffff; border-radius: 16px; overflow: hidden; box-shadow: 0 4px 12px rgba(0,0,0,0.08); border: 1px solid #e1e8f0;">
        <div style="background-color: #0f172a; padding: 30px; text-align: center;">
          <h2 style="color: #3b82f6; margin: 0; font-size: 24px; letter-spacing: 3px; font-weight: 800;">HGS MAIL</h2>
          <p style="color: #64748b; margin: 5px 0 0 0; font-size: 12px; text-transform: uppercase; letter-spacing: 1px;">Command Center Newsletter</p>
        </div>
        <div style="padding: 40px; color: #1e293b;">
          <h1 style="font-size: 22px; font-weight: 700; color: #0f172a; margin-bottom: 20px; line-height: 1.3;">{{subject}}</h1>
          <div style="font-size: 16px; line-height: 1.8; color: #475569;">{{message}}</div>
          <div style="margin-top: 35px; padding-top: 25px; border-top: 1px solid #f1f5f9; text-align: center;">
             <a href="#" style="background-color: #3b82f6; color: #ffffff; padding: 14px 28px; text-decoration: none; border-radius: 8px; font-weight: 600; display: inline-block;">Access Dashboard</a>
          </div>
        </div>
        <div style="background-color: #f8fafc; padding: 20px; text-align: center; border-top: 1px solid #f1f5f9;">
          <p style="font-size: 12px; color: #94a3b8; margin: 0;">&copy; 2026 Heptagon Global Services. All rights reserved.</p>
        </div>
      </div>
    </div>`;

  const parseManualEmails = () => {
    if (!manualInput.trim()) {
      toast.error("Please enter at least one email");
      return;
    }
    const lines = manualInput.split("\n").filter((l) => l.trim());
    const parsed = lines.map((line) => {
      const [email, name = ""] = line.split(",");
      const cleanEmail = email.trim();
      return {
        email: cleanEmail,
        name: name.trim(),
        status: isValidEmail(cleanEmail) ? "valid" : "invalid",
      };
    }) as Recipient[];
    setRecipients(parsed);
    toast.success(`${parsed.length} recipients parsed`);
  };

  const handleFileSelect = useCallback(async (file: File) => {
    const text = await file.text();
    const lines = text.split("\n").filter(line => line.trim());
    const parsed = lines.map((line) => {
      const [email, name = ""] = line.split(",");
      if (!email) return null;
      const clean = email.trim();
      return {
        email: clean,
        name: name.trim(),
        status: isValidEmail(clean) ? "valid" : "invalid",
      };
    }).filter(Boolean) as Recipient[];
    setRecipients(parsed);
    toast.success(`Imported ${parsed.length} recipients`);
  }, []);

  const handleCancel = () => {
    stopSendingRef.current = true;
    toast.warning("Stopping campaign... finishing current email.");
  };

  const scheduleCampaign = async () => {
    const validRecipients = recipients.filter((r) => r.status === "valid");

    if (!subject.trim() || !body.trim()) {
      toast.error("Subject and Body cannot be empty");
      return;
    }
    if (validRecipients.length === 0) {
      toast.error("No valid recipients found");
      return;
    }

    setIsSending(true);
    stopSendingRef.current = false; 
    setCurrentProgress({ current: 0, total: validRecipients.length });

    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) throw new Error("Authentication required");

      let sentCount = 0;

      for (let i = 0; i < validRecipients.length; i++) {
        if (stopSendingRef.current) break;

        const recipient = validRecipients[i];
        
        // PREPARE CONTENT (NEWSLETTER OR PLAIN)
        let finalBody = body;
        if (isHtmlMode) {
          finalBody = NEWSLETTER_TEMPLATE
            .replace("{{subject}}", subject)
            .replace("{{message}}", body.replace(/\n/g, "<br/>"));
        }
        
        // PERSONALIZATION
        finalBody = finalBody.replace("{{name}}", recipient.name || "Subscriber");

       const { error } = await supabase.from("email_logs").insert([{
  recipient_email: recipient.email,
  sender_email: session?.user?.email,
  subject: subject,
  body: finalBody,
  status: "sent",
  sender_id: session?.user?.id,

  // ✅ MUST BE HERE
  campaign_title: campaignTitle
}]);

        
        if (error) throw error;

        sentCount++;
        setCurrentProgress(prev => ({ ...prev, current: i + 1 }));

        if (i < validRecipients.length - 1) {
          if (stopSendingRef.current) break;
          await new Promise(resolve => setTimeout(resolve, gapSeconds * 1000));
        }
      }

      if (sentCount > 0) {
        await recordActivity(
          'sent_email', 
          `Sent bulk campaign to ${sentCount} recipients ${stopSendingRef.current ? '(Partially Stopped)' : ''}`, 
          subject
        );
      }

      if (stopSendingRef.current) {
        toast.info("Campaign stopped manually.");
      } else {
        toast.success("Campaign completed successfully!");
        setRecipients([]);
        setManualInput("");
      }
      
    } catch (error: any) {
      toast.error(error.message || "Sending failed");
    } finally {
      setIsSending(false);
    }
  };

  return (
    <DashboardLayout title="Bulk Email" subtitle="Send with per-email time delay">
      <Tabs defaultValue="upload">
        <TabsList className="grid w-full grid-cols-3 max-w-md">
          <TabsTrigger value="upload">1. List</TabsTrigger>
          <TabsTrigger value="compose">2. Content</TabsTrigger>
          <TabsTrigger value="schedule">3. Send</TabsTrigger>
        </TabsList>
 <CardContent className="space-y-4 mt-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6"></div>
      {/* Campaign Title */}
      <div className="space-y-6">
  <Label className="text-base font-semibold">Campaign Title </Label>
        
        <Input
          value={campaignTitle}
          onChange={(e) => setCampaignTitle(e.target.value)}
          placeholder="e.g. February Promotion"
          className="h-12 text-base font-medium"
        />
      </div>
      </CardContent>

 

        <TabsContent value="upload" className="space-y-4 mt-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card>
              <CardHeader><CardTitle>Manual Entry</CardTitle></CardHeader>
              <CardContent className="space-y-2">
                <Textarea 
                  placeholder="email,name (one per line)" 
                  value={manualInput} 
                  onChange={(e) => setManualInput(e.target.value)} 
                  rows={5}
                />
                <Button variant="outline" className="w-full" onClick={parseManualEmails}>Parse List</Button>
              </CardContent>
            </Card>
            <Card>
              <CardHeader><CardTitle>CSV Upload</CardTitle></CardHeader>
              <CardContent>
                <Input type="file" accept=".csv" onChange={(e) => e.target.files && handleFileSelect(e.target.files[0])} />
              </CardContent>
            </Card>
          </div>
          <Card>
            <CardHeader><CardTitle>Recipients ({recipients.length})</CardTitle></CardHeader>
            <CardContent className="max-h-60 overflow-auto">
              <Table>
                <TableBody>
                  {recipients.map((r, i) => (
                    <TableRow key={i}>
                      <TableCell>{r.email}</TableCell>
                      <TableCell className="text-right">
                        {r.status === "valid" ? (
                          <CheckCircle2 className="text-green-500 h-4 w-4 ml-auto" />
                        ) : (
                          <XCircle className="text-red-500 h-4 w-4 ml-auto" />
                        )}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

              <TabsContent value="compose" className="space-y-4 mt-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0">
              <CardTitle>Message Details</CardTitle>
              {/* HTML MODE TOGGLE */}
              <Button 
                variant={isHtmlMode ? "default" : "outline"}
                size="sm"
                onClick={() => setIsHtmlMode(!isHtmlMode)}
                className={isHtmlMode ? "bg-blue-600" : ""}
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
                <Textarea 
                  value={body} 
                  onChange={(e) => setBody(e.target.value)} 
                  placeholder={isHtmlMode ? "Your newsletter text..." : "Hi {{name}}, ..."} 
                  rows={8} 
                />
                {isHtmlMode && <p className="text-[10px] text-blue-500 font-bold uppercase tracking-widest mt-2">✨ Template will be applied automatically</p>}
              </div>
              <div className="flex items-center gap-3">
                <Button variant="ghost" size="sm" onClick={() => fileInputRef.current?.click()}>
                  <Paperclip className="h-4 w-4 mr-2" /> Attach File
                </Button>
                <input type="file" ref={fileInputRef} className="hidden" onChange={(e) => setAttachment(e.target.files?.[0] || null)} />
                {attachment && <span className="text-xs bg-muted p-1 rounded font-mono">{attachment.name}</span>}
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader><CardTitle>Delay Settings</CardTitle></CardHeader>
            <CardContent>
              <Label>Time Gap Between Emails (Seconds)</Label>
              <Input 
                type="number" 
                value={gapSeconds} 
                onChange={(e) => setGapSeconds(Number(e.target.value))} 
                min={1}
              />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="schedule" className="mt-6">
          <Card>
            <CardContent className="pt-6 space-y-6">
              {isSending && (
                <div className="space-y-3">
                  <div className="flex justify-between text-sm font-medium">
                    <span className="flex items-center gap-2">
                      <Loader2 className="h-4 w-4 animate-spin text-primary" />
                      Sending Progress
                    </span>
                    <span>{currentProgress.current} / {currentProgress.total}</span>
                  </div>
                  <div className="w-full bg-secondary h-3 rounded-full overflow-hidden">
                    <div 
                      className="bg-primary h-full transition-all duration-500 ease-out" 
                      style={{ width: `${(currentProgress.current / currentProgress.total) * 100}%` }}
                    />
                  </div>
                </div>
              )}
              
              <div className="flex gap-4">
                {!isSending ? (
                  <Button className="flex-1 h-12 text-lg" onClick={scheduleCampaign}>
                    <Send className="mr-2 h-5 w-5" /> 
                    Start Campaign ({recipients.filter(r => r.status === 'valid').length})
                  </Button>
                ) : (
                  <Button variant="destructive" className="flex-1 h-12 text-lg" onClick={handleCancel}>
                    <CancelIcon className="mr-2 h-5 w-5" /> Stop Sending
                  </Button>
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </DashboardLayout>
  );
} 