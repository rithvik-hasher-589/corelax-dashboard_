"use client";

import { useState, useEffect } from "react";
import { Bell, Send, Loader2, Users, Building2, User, Tag, MessageSquare, Inbox, RefreshCw, Clock } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

type TargetType = "all" | "franchise" | "user";

interface Notification {
  id: string;
  title: string;
  body: string;
  category: string | null;
  target_type: string;
  target_value: string | null;
  created_at: string;
  expires_at: string | null;
}

export default function NotificationPage() {
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [category, setCategory] = useState("");
  const [targetType, setTargetType] = useState<TargetType>("all");
  const [targetValue, setTargetValue] = useState("");
  const [loading, setLoading] = useState(false);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loadingNotifications, setLoadingNotifications] = useState(true);

  // Fetch notifications on mount and after sending
  const fetchNotifications = async () => {
    try {
      setLoadingNotifications(true);
      const res = await fetch("/api/notifications");
      if (res.ok) {
        const data = await res.json();
        setNotifications(data.notifications || []);
      } else {
        console.error("Failed to fetch notifications");
      }
    } catch (err) {
      console.error("Error fetching notifications:", err);
    } finally {
      setLoadingNotifications(false);
    }
  };

  useEffect(() => {
    fetchNotifications();
  }, []);

  async function handleSubmit() {
    setLoading(true);

    try {
      const res = await fetch("/api/notifications", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          body,
          category: category || null,
          target_type: targetType,
          target_value: targetValue || null,
        }),
      });

      setLoading(false);

      if (res.ok) {
        alert("Notification sent");
        setTitle("");
        setBody("");
        setCategory("");
        setTargetType("all");
        setTargetValue("");
        // Refresh notifications list
        fetchNotifications();
      } else {
        // try to read server error details if available
        let details = "";
        try {
          const json = await res.json();
          details = json?.error || json?.details || JSON.stringify(json);
        } catch (e) {
          details = res.statusText || "Unknown server error";
        }
        alert("Failed to send notification: " + details);
      }
    } catch (err) {
      setLoading(false);
      // network or other unexpected error
      const msg = err instanceof Error ? err.message : String(err);
      console.error("Network error sending notification:", err);
      alert("Network error sending notification: " + msg);
    }
  }

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const getTargetTypeLabel = (type: string) => {
    switch (type) {
      case "all":
        return "All Users";
      case "franchise":
        return "Franchise";
      case "location":
        return "Location";
      case "user":
        return "User";
      default:
        return type;
    }
  };

  return (
    <div className="h-full w-full overflow-hidden bg-gray-100 p-4 lg:p-6">
      <div className="max-w-7xl mx-auto h-full flex flex-col">
        {/* Header */}
        <div className="mb-4 lg:mb-6 flex-shrink-0">
          <div className="flex items-center gap-4">
            <div className="p-3 rounded-2xl bg-gradient-to-br from-blue-500/10 to-indigo-500/10 backdrop-blur-md border border-blue-200/30 shadow-lg shadow-blue-500/10">
              <Bell className="h-6 w-6 text-blue-600" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-gray-900 tracking-tight">Notifications</h1>
              <p className="text-sm text-gray-600 mt-1">Create and manage notifications</p>
            </div>
          </div>
        </div>

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 lg:gap-6 flex-1 min-h-0">
          {/* Create Notification Form */}
          <Card className="bg-white/70 backdrop-blur-2xl border border-white/50 shadow-2xl shadow-blue-500/5 hover:shadow-3xl hover:shadow-blue-500/10 transition-all duration-300 flex flex-col h-full">
            <CardHeader className="border-b border-white/30 bg-gradient-to-r from-blue-50/50 to-indigo-50/30 backdrop-blur-sm flex-shrink-0">
              <CardTitle className="flex items-center gap-3 text-xl font-bold text-gray-900">
                <div className="p-2 rounded-xl bg-gradient-to-br from-blue-500/20 to-indigo-500/20 border border-blue-200/30">
                  <MessageSquare className="h-5 w-5 text-blue-600" />
                </div>
                Create Notification
              </CardTitle>
              <CardDescription className="text-sm text-gray-600 mt-2">
                Send messages to users or groups
              </CardDescription>
            </CardHeader>
            <CardContent className="pt-4 lg:pt-6 space-y-4 lg:space-y-5 flex-1 overflow-y-auto">
              {/* Title Field */}
              <div className="space-y-2">
                <Label htmlFor="title" className="text-sm font-semibold text-gray-800 flex items-center gap-2">
                  Title <span className="text-red-500">*</span>
                </Label>
                <Input
                  id="title"
                  placeholder="Enter notification title"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="h-11 bg-white/80 backdrop-blur-sm border-gray-200/60 focus:bg-white focus:border-blue-400 focus:ring-2 focus:ring-blue-400/20 text-base transition-all"
                  required
                />
              </div>

              {/* Body Field */}
              <div className="space-y-2">
                <Label htmlFor="body" className="text-sm font-semibold text-gray-800 flex items-center gap-2">
                  Message <span className="text-red-500">*</span>
                </Label>
                <Textarea
                  id="body"
                  placeholder="Enter your message..."
                  rows={5}
                  value={body}
                  onChange={(e) => setBody(e.target.value)}
                  className="resize-none bg-white/80 backdrop-blur-sm border-gray-200/60 focus:bg-white focus:border-blue-400 focus:ring-2 focus:ring-blue-400/20 text-base transition-all"
                  required
                />
              </div>

              {/* Category Field */}
              <div className="space-y-2">
                <Label htmlFor="category" className="text-sm font-semibold text-gray-800 flex items-center gap-2">
                  Category
                  <span className="text-xs font-normal text-gray-500 ml-1">(optional)</span>
                </Label>
                <Input
                  id="category"
                  placeholder="e.g., Announcement, Update, Alert"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="h-11 bg-white/80 backdrop-blur-sm border-gray-200/60 focus:bg-white focus:border-blue-400 focus:ring-2 focus:ring-blue-400/20 text-base transition-all"
                />
              </div>

              {/* Recipient Selection */}
              <div className="space-y-2">
                <Label htmlFor="targetType" className="text-sm font-semibold text-gray-800">
                  Recipient
                </Label>
                <Select value={targetType} onValueChange={(value) => setTargetType(value as TargetType)}>
                  <SelectTrigger 
                    id="targetType" 
                    className="h-11 bg-white/80 backdrop-blur-sm border-gray-200/60 focus:bg-white focus:border-blue-400 focus:ring-2 focus:ring-blue-400/20 text-base transition-all"
                  >
                    <SelectValue placeholder="Select recipient" />
                  </SelectTrigger>
                  <SelectContent className="bg-white/95 backdrop-blur-xl border-gray-200/50 shadow-xl">
                    <SelectItem value="all" className="text-base">
                      <div className="flex items-center gap-2">
                        <Users className="h-4 w-4" />
                        <span>All Users</span>
                      </div>
                    </SelectItem>
                    <SelectItem value="franchise" className="text-base">
                      <div className="flex items-center gap-2">
                        <Building2 className="h-4 w-4" />
                        <span>Franchise</span>
                      </div>
                    </SelectItem>
                    <SelectItem value="user" className="text-base">
                      <div className="flex items-center gap-2">
                        <User className="h-4 w-4" />
                        <span>Specific User</span>
                      </div>
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Conditional Target Value Field */}
              {(targetType === "franchise" || targetType === "user") && (
                <div className="space-y-2 animate-in fade-in slide-in-from-top-3 duration-300">
                  <Label htmlFor="targetValue" className="text-sm font-semibold text-gray-800">
                    {targetType === "franchise" ? "Franchise ID" : "User ID"}
                    <span className="text-red-500 ml-1">*</span>
                  </Label>
                  <Input
                    id="targetValue"
                    placeholder={targetType === "franchise" ? "Enter franchise ID" : "Enter user ID"}
                    value={targetValue}
                    onChange={(e) => setTargetValue(e.target.value)}
                    className="h-11 bg-white/80 backdrop-blur-sm border-gray-200/60 focus:bg-white focus:border-blue-400 focus:ring-2 focus:ring-blue-400/20 text-base transition-all"
                    required
                  />
                </div>
              )}

              {/* Submit Button */}
              <div className="pt-4 border-t border-gray-200/50">
                <Button
                  onClick={handleSubmit}
                  disabled={loading || !title.trim() || !body.trim() || (targetType !== "all" && !targetValue.trim())}
                  className="w-full h-12 bg-gradient-to-r from-blue-600 via-blue-600 to-indigo-600 hover:from-blue-700 hover:via-blue-700 hover:to-indigo-700 text-white font-semibold text-base shadow-lg shadow-blue-500/30 hover:shadow-xl hover:shadow-blue-500/40 transition-all duration-300 border-0 hover:scale-[1.02] active:scale-[0.98]"
                >
                  {loading ? (
                    <>
                      <Loader2 className="h-5 w-5 mr-2 animate-spin" />
                      Sending...
                    </>
                  ) : (
                    <>
                      <Send className="h-5 w-5 mr-2" />
                      Send Notification
                    </>
                  )}
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Notifications Inbox */}
          <Card className="bg-white/70 backdrop-blur-2xl border border-white/50 shadow-2xl shadow-indigo-500/5 hover:shadow-3xl hover:shadow-indigo-500/10 transition-all duration-300 flex flex-col h-full">
            <CardHeader className="border-b border-white/30 bg-gradient-to-r from-indigo-50/50 to-purple-50/30 backdrop-blur-sm flex-shrink-0">
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="flex items-center gap-3 text-xl font-bold text-gray-900">
                    <div className="p-2 rounded-xl bg-gradient-to-br from-indigo-500/20 to-purple-500/20 border border-indigo-200/30">
                      <Inbox className="h-5 w-5 text-indigo-600" />
                    </div>
                    Inbox
                  </CardTitle>
                  <CardDescription className="text-sm text-gray-600 mt-2">
                    {notifications.length} notification{notifications.length !== 1 ? 's' : ''}
                  </CardDescription>
                </div>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={fetchNotifications}
                  disabled={loadingNotifications}
                  className="h-9 w-9 bg-white/60 hover:bg-white/80 backdrop-blur-sm border border-gray-200/50 hover:border-gray-300/50 transition-all hover:rotate-180"
                >
                  <RefreshCw className={`h-4 w-4 ${loadingNotifications ? "animate-spin" : ""}`} />
                </Button>
              </div>
            </CardHeader>
            <CardContent className="pt-4 lg:pt-6 p-0 flex-1 min-h-0 flex flex-col">
              {loadingNotifications ? (
                <div className="flex items-center justify-center flex-1 py-12">
                  <Loader2 className="h-8 w-8 animate-spin text-blue-500" />
                </div>
              ) : notifications.length === 0 ? (
                <div className="flex flex-col items-center justify-center flex-1 py-12 text-center">
                  <div className="p-5 rounded-2xl bg-gradient-to-br from-gray-100/50 to-gray-200/30 backdrop-blur-sm border border-gray-200/50 mb-4">
                    <Inbox className="h-10 w-10 text-gray-400" />
                  </div>
                  <p className="text-base font-semibold text-gray-700">No notifications</p>
                  <p className="text-sm text-gray-500 mt-1">Notifications will appear here once sent</p>
                </div>
              ) : (
                <div className="overflow-x-auto overflow-y-auto flex-1">
                  <Table>
                    <TableHeader className="sticky top-0 bg-white/90 backdrop-blur-md z-10 border-b border-gray-200/50 shadow-sm">
                      <TableRow className="hover:bg-transparent border-gray-200/30">
                        <TableHead className="text-sm font-bold text-gray-800 h-12">Title</TableHead>
                        <TableHead className="text-sm font-bold text-gray-800">Category</TableHead>
                        <TableHead className="text-sm font-bold text-gray-800">Target</TableHead>
                        <TableHead className="text-sm font-bold text-gray-800">Date</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {notifications.map((notification) => (
                        <TableRow 
                          key={notification.id} 
                          className="hover:bg-white/60 border-b border-gray-100/50 transition-colors duration-150"
                        >
                          <TableCell className="py-4">
                            <div className="max-w-[220px] lg:max-w-[280px]">
                              <p className="text-sm font-semibold text-gray-900 truncate">
                                {notification.title}
                              </p>
                              <p className="text-xs text-gray-600 mt-1.5 line-clamp-2 leading-relaxed">
                                {notification.body}
                              </p>
                            </div>
                          </TableCell>
                          <TableCell className="py-4">
                            {notification.category ? (
                              <Badge 
                                variant="secondary" 
                                className="text-xs font-medium bg-blue-50/80 backdrop-blur-sm border border-blue-200/50 text-blue-700 px-2.5 py-1"
                              >
                                {notification.category}
                              </Badge>
                            ) : (
                              <span className="text-xs text-gray-400">—</span>
                            )}
                          </TableCell>
                          <TableCell className="py-4">
                            <div className="flex flex-col gap-1.5">
                              <Badge 
                                variant="outline" 
                                className="text-xs font-medium w-fit bg-indigo-50/60 backdrop-blur-sm border-indigo-200/50 text-indigo-700 px-2.5 py-1"
                              >
                                {getTargetTypeLabel(notification.target_type)}
                              </Badge>
                              {notification.target_value && (
                                <span className="text-xs text-gray-500 truncate max-w-[120px] font-mono">
                                  {notification.target_value}
                                </span>
                              )}
                            </div>
                          </TableCell>
                          <TableCell className="py-4">
                            <div className="flex items-center gap-2 text-xs text-gray-600">
                              <Clock className="h-3.5 w-3.5" />
                              <span className="font-medium">{formatDate(notification.created_at)}</span>
                            </div>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
