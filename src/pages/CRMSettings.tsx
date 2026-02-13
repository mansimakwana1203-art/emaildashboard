import { CRMLayout } from "@/components/crm/CRMLayout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  Settings, 
  Bell, 
  Shield, 
  Database, 
  Globe, 
  Palette,
  GitBranch,
  History,
  Upload,
  Download
} from "lucide-react";
import { toast } from "sonner";

export default function CRMSettings() {
  const handleSave = () => {
    toast.success("Settings saved successfully");
  };

  return (
    <CRMLayout
      title="Settings"
      subtitle="Configure your CRM preferences"
    >
      <div className="max-w-4xl animate-fade-in">
        <Tabs defaultValue="general" className="space-y-6">
          <TabsList className="grid w-full grid-cols-5">
            <TabsTrigger value="general" className="gap-2">
              <Settings className="h-4 w-4" />
              <span className="hidden sm:inline">General</span>
            </TabsTrigger>
            <TabsTrigger value="notifications" className="gap-2">
              <Bell className="h-4 w-4" />
              <span className="hidden sm:inline">Notifications</span>
            </TabsTrigger>
            <TabsTrigger value="security" className="gap-2">
              <Shield className="h-4 w-4" />
              <span className="hidden sm:inline">Security</span>
            </TabsTrigger>
            <TabsTrigger value="deployment" className="gap-2">
              <GitBranch className="h-4 w-4" />
              <span className="hidden sm:inline">Deploy</span>
            </TabsTrigger>
            <TabsTrigger value="data" className="gap-2">
              <Database className="h-4 w-4" />
              <span className="hidden sm:inline">Data</span>
            </TabsTrigger>
          </TabsList>

          {/* General Settings */}
          <TabsContent value="general" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Organization Details</CardTitle>
                <CardDescription>Basic information about your organization</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="org-name">Organization Name</Label>
                    <Input id="org-name" defaultValue="Email Booster Inc." />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="domain">Domain</Label>
                    <Input id="domain" defaultValue="emailbooster.com" />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="timezone">Timezone</Label>
                  <Input id="timezone" defaultValue="America/New_York (EST)" />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Palette className="h-5 w-5" />
                  Appearance
                </CardTitle>
                <CardDescription>Customize the look and feel</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium">Dark Mode</p>
                    <p className="text-sm text-muted-foreground">Use dark theme</p>
                  </div>
                  <Switch />
                </div>
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium">Compact View</p>
                    <p className="text-sm text-muted-foreground">Show more data in less space</p>
                  </div>
                  <Switch />
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Notifications */}
          <TabsContent value="notifications" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Email Notifications</CardTitle>
                <CardDescription>Configure when you receive email alerts</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {[
                  { title: "New Lead Assigned", desc: "When a lead is assigned to you" },
                  { title: "Deal Closed", desc: "When a deal is marked as won or lost" },
                  { title: "Lead Stage Changed", desc: "When a lead moves to a new stage" },
                  { title: "Daily Summary", desc: "Daily digest of your pipeline" },
                  { title: "Weekly Report", desc: "Weekly performance summary" },
                ].map((item) => (
                  <div key={item.title} className="flex items-center justify-between">
                    <div>
                      <p className="font-medium">{item.title}</p>
                      <p className="text-sm text-muted-foreground">{item.desc}</p>
                    </div>
                    <Switch defaultChecked={item.title !== "Weekly Report"} />
                  </div>
                ))}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Security */}
          <TabsContent value="security" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Access Control</CardTitle>
                <CardDescription>Manage security settings and governance</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium">Two-Factor Authentication</p>
                    <p className="text-sm text-muted-foreground">Require 2FA for all users</p>
                  </div>
                  <Switch defaultChecked />
                </div>
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium">Session Timeout</p>
                    <p className="text-sm text-muted-foreground">Auto logout after inactivity</p>
                  </div>
                  <Switch defaultChecked />
                </div>
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium">IP Whitelisting</p>
                    <p className="text-sm text-muted-foreground">Restrict access to specific IPs</p>
                  </div>
                  <Switch />
                </div>
                <Separator />
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium">Audit Logging</p>
                    <p className="text-sm text-muted-foreground">Track all user actions</p>
                  </div>
                  <Badge variant="outline" className="bg-green-100 text-green-700 border-green-200">
                    Enabled
                  </Badge>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Deployment */}
          <TabsContent value="deployment" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Globe className="h-5 w-5" />
                  Environment Configuration
                </CardTitle>
                <CardDescription>Manage development, staging, and production environments</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {[
                  { name: "Development", status: "active", version: "v2.4.1-dev" },
                  { name: "Staging", status: "synced", version: "v2.4.0" },
                  { name: "Production", status: "live", version: "v2.3.8" },
                ].map((env) => (
                  <div key={env.name} className="flex items-center justify-between p-4 rounded-lg border">
                    <div className="flex items-center gap-4">
                      <div className={`w-3 h-3 rounded-full ${
                        env.name === 'Production' ? 'bg-green-500' :
                        env.name === 'Staging' ? 'bg-amber-500' : 'bg-blue-500'
                      }`} />
                      <div>
                        <p className="font-medium">{env.name}</p>
                        <p className="text-sm text-muted-foreground">{env.version}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge variant="outline">
                        {env.status}
                      </Badge>
                      <Button variant="outline" size="sm">
                        Deploy
                      </Button>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <History className="h-5 w-5" />
                  Version History
                </CardTitle>
                <CardDescription>Recent deployments and rollback options</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {[
                  { version: "v2.3.8", date: "Jan 18, 2024", author: "Sarah J.", changes: "Bug fixes and performance improvements" },
                  { version: "v2.3.7", date: "Jan 15, 2024", author: "Michael C.", changes: "Added new analytics dashboard" },
                  { version: "v2.3.6", date: "Jan 10, 2024", author: "Sarah J.", changes: "Updated user permissions system" },
                ].map((deploy) => (
                  <div key={deploy.version} className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
                    <div>
                      <div className="flex items-center gap-2">
                        <Badge variant="secondary">{deploy.version}</Badge>
                        <span className="text-sm text-muted-foreground">{deploy.date}</span>
                      </div>
                      <p className="text-sm mt-1">{deploy.changes}</p>
                      <p className="text-xs text-muted-foreground mt-1">by {deploy.author}</p>
                    </div>
                    <Button variant="ghost" size="sm">
                      Rollback
                    </Button>
                  </div>
                ))}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Data */}
          <TabsContent value="data" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Data Management</CardTitle>
                <CardDescription>Import, export, and manage your CRM data</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <Button variant="outline" className="h-24 flex-col gap-2">
                    <Upload className="h-6 w-6" />
                    <span>Import Data</span>
                    <span className="text-xs text-muted-foreground">CSV, Excel, JSON</span>
                  </Button>
                  <Button variant="outline" className="h-24 flex-col gap-2">
                    <Download className="h-6 w-6" />
                    <span>Export Data</span>
                    <span className="text-xs text-muted-foreground">Download all leads</span>
                  </Button>
                </div>
                <Separator />
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium">Automatic Backups</p>
                    <p className="text-sm text-muted-foreground">Daily backups at 2:00 AM</p>
                  </div>
                  <Switch defaultChecked />
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        <div className="flex justify-end mt-6">
          <Button onClick={handleSave}>Save Changes</Button>
        </div>
      </div>
    </CRMLayout>
  );
}
