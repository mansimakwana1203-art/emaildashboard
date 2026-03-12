import { useState, useEffect } from "react";
import { supabase } from "@/lib/supabase";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { Loader2, ArrowLeft, Eye, EyeOff } from "lucide-react";

type AuthMode = "login" | "register" | "forgot";

export default function Login() {
  const navigate = useNavigate();
  const [mode, setMode] = useState<AuthMode>("login");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  // Form States
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  // CONNECTION TEST
  useEffect(() => {
    const checkConnection = async () => {
      const { data, error } = await supabase.auth.getSession();
      if (error) {
        console.error("Supabase connection error:", error.message);
      } else {
        console.log("Supabase connection: OK");
      }
    };
    checkConnection();
  }, []);

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      if (mode === "login") {
        // .trim() is used here to handle accidental spaces
        console.log("Attempting login with:", { email: email.trim(), password });

        const { data, error } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password: password,
        });

        if (error) {
          console.error("Login Error:", error.message);
          throw new Error("Invalid login credentials. Please check your spelling.");
        }

        if (data.user) {
          console.log("Auth successful, checking roles...");
          let userRole = "member";

          // 🔎 Check role from YOUR specific table names
          try {
            // 1. Check Admins
            const { data: admin } = await supabase
              .from("admins_table")
              .select("id")
              .eq("id", data.user.id)
              .maybeSingle();
            
            if (admin) {
              userRole = "admin";
            } else {
              // 2. Check Managers
              const { data: manager } = await supabase
                .from("managers_table")
                .select("id")
                .eq("id", data.user.id)
                .maybeSingle();
              
              if (manager) {
                userRole = "manager";
              } else {
                // 3. Check Members
                const { data: member } = await supabase
                  .from("members_table")
                  .select("id")
                  .eq("id", data.user.id)
                  .maybeSingle();
                
                if (member) userRole = "member";
              }
            }
          } catch (roleError) {
            console.error("Role lookup failed, defaulting to member", roleError);
          }

          toast.success(`Welcome back, ${userRole}!`);
          localStorage.setItem("userRole", userRole); // Save role for UI logic
          navigate("/dashboard");
        }
      }

      if (mode === "register") {
        const { error } = await supabase.auth.signUp({
          email: email.trim(),
          password: password,
        });
        if (error) throw error;
        toast.success("Registration successful! Please check your email or log in.");
        setMode("login");
      }

      if (mode === "forgot") {
        const { error } = await supabase.auth.resetPasswordForEmail(email.trim());
        if (error) throw error;
        toast.success("Password reset link sent to your email.");
      }

    } catch (error: any) {
      toast.error(error.message || "An unexpected error occurred");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-muted/50 p-4">
      <Card className="w-full max-w-md shadow-lg border-none">
        <CardHeader className="text-center space-y-1">
          <CardTitle className="text-2xl font-bold">
            {mode === "login" && "Sign In"}
            {mode === "register" && "Create Account"}
            {mode === "forgot" && "Reset Password"}
          </CardTitle>
          <CardDescription>
            {mode === "login" && "Enter your email and password to access your dashboard"}
            {mode === "register" && "Enter an email and password to join"}
            {mode === "forgot" && "Enter your email to receive a recovery link"}
          </CardDescription>
        </CardHeader>

        <CardContent>
          <form onSubmit={handleAuth} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="email">Email Address</Label>
              <Input
                id="email"
                type="email"
                placeholder="name@company.com"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>

            {mode !== "forgot" && (
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label htmlFor="password">Password</Label>
                  {mode === "login" && (
                    <button
                      type="button"
                      onClick={() => setMode("forgot")}
                      className="text-xs text-primary hover:underline"
                    >
                      Forgot password?
                    </button>
                  )}
                </div>
                <div className="relative">
                  <Input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    placeholder="••••••••"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="pr-10"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>
            )}

            <Button className="w-full" type="submit" disabled={loading}>
              {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {mode === "login" && "Sign In"}
              {mode === "register" && "Create Account"}
              {mode === "forgot" && "Send Reset Link"}
            </Button>
          </form>
        </CardContent>

        <CardFooter className="flex flex-col space-y-2 text-sm text-center text-muted-foreground border-t pt-4">
          {mode === "login" ? (
            <p>
              Don't have an account?{" "}
              <button onClick={() => setMode("register")} className="text-primary font-medium hover:underline">
                Sign up
              </button>
            </p>
          ) : (
            <button
              onClick={() => setMode("login")}
              className="flex items-center justify-center text-primary font-medium hover:underline mx-auto"
            >
              <ArrowLeft className="mr-1 h-3 w-3" /> Back to Login
            </button>
          )}
        </CardFooter>
      </Card>
    </div>
  );
}