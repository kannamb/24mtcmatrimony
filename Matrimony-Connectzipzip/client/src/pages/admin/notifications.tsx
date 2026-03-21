import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { Bell, Send, Megaphone, CheckCircle } from "lucide-react";
import { Badge } from "@/components/ui/badge";

const templates = [
  { title: "New Feature Alert", message: "We've added exciting new features to 24 Manai Telugu Chettiar Matrimony! Update the app to explore them." },
  { title: "Profile Reminder", message: "Complete your profile to attract more attention and increase your chances of finding a match!" },
  { title: "Weekend Special", message: "This weekend, we have thousands of new profiles for you to discover. Start exploring now!" },
  { title: "Safety Reminder", message: "Stay safe! Never share personal financial information with other members. Report suspicious profiles." },
];

export default function AdminNotifications() {
  const { toast } = useToast();
  const [title, setTitle] = useState("");
  const [message, setMessage] = useState("");
  const [sent, setSent] = useState<{ title: string; time: Date }[]>([]);

  const sendMutation = useMutation({
    mutationFn: async () => {
      const res = await apiRequest("POST", "/api/admin/notify", { title, message });
      return res.json();
    },
    onSuccess: () => {
      setSent(prev => [{ title, time: new Date() }, ...prev.slice(0, 4)]);
      setTitle("");
      setMessage("");
      toast({ title: "Notification sent!", description: "All users have been notified." });
    },
    onError: (e: any) => toast({ title: "Error", description: e.message, variant: "destructive" }),
  });

  const handleSend = () => {
    if (!title.trim() || !message.trim()) {
      toast({ title: "Please fill title and message", variant: "destructive" });
      return;
    }
    sendMutation.mutate();
  };

  return (
    <div className="flex-1 overflow-y-auto">
      <div className="max-w-3xl mx-auto px-4 py-6">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-foreground flex items-center gap-2">
            <Bell className="w-6 h-6" />
            Send Notification
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Broadcast a push notification to all users
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Compose form */}
          <div className="lg:col-span-2 space-y-4">
            <div className="bg-card border border-card-border rounded-lg p-5">
              <div className="flex items-center gap-2 mb-4">
                <Megaphone className="w-4 h-4 text-primary" />
                <h2 className="font-semibold text-foreground">Compose Notification</h2>
              </div>

              <div className="space-y-4">
                <div className="space-y-1.5">
                  <Label htmlFor="notif-title">Notification Title *</Label>
                  <Input
                    id="notif-title"
                    placeholder="e.g. New Feature Alert"
                    value={title}
                    onChange={e => setTitle(e.target.value)}
                    maxLength={100}
                    data-testid="input-notif-title"
                  />
                  <p className="text-xs text-muted-foreground text-right">{title.length}/100</p>
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="notif-message">Message *</Label>
                  <Textarea
                    id="notif-message"
                    placeholder="Enter your message to all users..."
                    value={message}
                    onChange={e => setMessage(e.target.value)}
                    rows={5}
                    maxLength={500}
                    data-testid="textarea-notif-message"
                  />
                  <p className="text-xs text-muted-foreground text-right">{message.length}/500</p>
                </div>

                {/* Preview */}
                {(title || message) && (
                  <div className="bg-muted/30 rounded-lg p-4 border border-border">
                    <p className="text-xs text-muted-foreground mb-2 font-medium">Preview</p>
                    <div className="flex gap-3">
                      <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center flex-shrink-0">
                        <Bell className="w-4 h-4 text-primary-foreground" />
                      </div>
                      <div>
                        <p className="text-sm font-medium text-foreground">{title || "Notification Title"}</p>
                        <p className="text-xs text-muted-foreground mt-0.5 leading-relaxed">{message || "Your message will appear here..."}</p>
                      </div>
                    </div>
                  </div>
                )}

                <Button
                  className="w-full"
                  onClick={handleSend}
                  disabled={sendMutation.isPending || !title.trim() || !message.trim()}
                  data-testid="button-send-notification"
                >
                  <Send className="w-4 h-4 mr-2" />
                  {sendMutation.isPending ? "Sending..." : "Send to All Users"}
                </Button>
              </div>
            </div>

            {/* Recent sent */}
            {sent.length > 0 && (
              <div className="bg-card border border-card-border rounded-lg p-5">
                <h3 className="font-medium text-foreground mb-3 flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 text-green-500" />
                  Recently Sent
                </h3>
                <div className="space-y-2">
                  {sent.map((n, i) => (
                    <div key={i} className="flex items-center justify-between text-sm py-2 border-b border-border last:border-0">
                      <span className="font-medium text-foreground truncate">{n.title}</span>
                      <span className="text-xs text-muted-foreground ml-2 flex-shrink-0">
                        {n.time.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Templates */}
          <div>
            <div className="bg-card border border-card-border rounded-lg p-4">
              <h3 className="font-medium text-foreground mb-3 text-sm">Message Templates</h3>
              <div className="space-y-2">
                {templates.map((tpl, i) => (
                  <button
                    key={i}
                    className="w-full text-left p-3 rounded-lg border border-border bg-background hover-elevate transition-colors"
                    onClick={() => { setTitle(tpl.title); setMessage(tpl.message); }}
                    data-testid={`template-${i}`}
                  >
                    <p className="text-xs font-medium text-foreground mb-1">{tpl.title}</p>
                    <p className="text-xs text-muted-foreground line-clamp-2">{tpl.message}</p>
                  </button>
                ))}
              </div>
            </div>

            <div className="bg-amber-50 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-800 rounded-lg p-4 mt-4">
              <p className="text-xs font-medium text-amber-700 dark:text-amber-400 mb-1">Note</p>
              <p className="text-xs text-amber-600 dark:text-amber-500">
                Notifications will be sent via FCM to all registered users who have enabled push notifications on their devices.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
