"use client";

import { useState } from "react";

type TargetType = "all" | "franchise" | "user";

export default function NotificationPage() {
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [category, setCategory] = useState("");
  const [targetType, setTargetType] = useState<TargetType>("all");
  const [targetValue, setTargetValue] = useState("");
  const [loading, setLoading] = useState(false);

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

  return (
    <div className="max-w-xl mx-auto p-6 space-y-4">
      <h1 className="text-2xl font-bold">Create Notification</h1>

      <input
        className="w-full border p-2"
        placeholder="Title"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
      />

      <textarea
        className="w-full border p-2"
        placeholder="Body"
        rows={4}
        value={body}
        onChange={(e) => setBody(e.target.value)}
      />

      <input
        className="w-full border p-2"
        placeholder="Category (optional)"
        value={category}
        onChange={(e) => setCategory(e.target.value)}
      />

      <select
        className="w-full border p-2"
        value={targetType}
        onChange={(e) => setTargetType(e.target.value as TargetType)}
      >
        <option value="all">All Users</option>
        <option value="franchise">Franchise</option>
        <option value="user">Specific User</option>
      </select>

      {(targetType === "franchise" || targetType === "user") && (
        <input
          className="w-full border p-2"
          placeholder={
            targetType === "franchise"
              ? "Franchise ID"
              : "User ID"
          }
          value={targetValue}
          onChange={(e) => setTargetValue(e.target.value)}
        />
      )}

      <button
        onClick={handleSubmit}
        disabled={loading}
        className="bg-black text-white px-4 py-2"
      >
        {loading ? "Sending..." : "Send Notification"}
      </button>
    </div>
  );
}
