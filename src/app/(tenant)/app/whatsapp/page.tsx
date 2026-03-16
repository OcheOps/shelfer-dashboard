"use client";

import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { whatsappApi } from "@/lib/api/endpoints";
import { getApiError } from "@/lib/api/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { toast } from "sonner";
import { MessageSquare, Plus, Loader2, Send } from "lucide-react";
import type { WhatsAppRecipient } from "@/types/models";

export default function WhatsAppPage() {
  const [addOpen, setAddOpen] = useState(false);
  const [phone, setPhone] = useState("");
  const [label, setLabel] = useState("");
  const qc = useQueryClient();

  const { data } = useQuery({ queryKey: ["whatsapp"], queryFn: () => whatsappApi.getConfig().then((r) => r.data.data) });

  const toggleEnabled = useMutation({
    mutationFn: (enabled: boolean) => whatsappApi.updateConfig({ enabled }),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["whatsapp"] }); toast.success("WhatsApp config updated"); },
  });

  const addRecipient = useMutation({
    mutationFn: () => whatsappApi.addRecipient({ phone_number: phone, label, receives_daily_summary: true, receives_low_stock_alerts: true }),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["whatsapp"] }); toast.success("Recipient added"); setAddOpen(false); setPhone(""); setLabel(""); },
    onError: (e) => toast.error(getApiError(e).message),
  });

  const deactivate = useMutation({
    mutationFn: (id: string) => whatsappApi.deactivateRecipient(id),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["whatsapp"] }); toast.success("Recipient deactivated"); },
  });

  const testSend = useMutation({
    mutationFn: (id: string) => whatsappApi.testSend(id),
    onSuccess: (r) => { const msg = r.data.data; toast[msg.status === "sent" ? "success" : "error"](msg.status === "sent" ? "Test message sent!" : `Send failed: ${msg.error_message}`); },
    onError: (e) => toast.error(getApiError(e).message),
  });

  const updateSettings = useMutation({
    mutationFn: (d: { daily_summary_enabled?: boolean; low_stock_alerts_enabled?: boolean; device_alerts_enabled?: boolean }) => whatsappApi.updateReportSettings(d),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["whatsapp"] }); toast.success("Settings updated"); },
  });

  const cfg = data?.config;
  const settings = data?.settings;
  const recipients = data?.recipients ?? [];

  return (
    <div className="space-y-6">
      <div><h1 className="text-2xl font-bold">WhatsApp</h1><p className="text-sm text-gray-500">Notifications & reports</p></div>

      <Card>
        <CardHeader><CardTitle className="text-base flex items-center gap-2"><MessageSquare className="h-4 w-4" />WhatsApp Notifications</CardTitle></CardHeader>
        <CardContent className="flex items-center justify-between">
          <div><p className="text-sm">{cfg?.enabled ? "WhatsApp notifications are enabled" : "Enable to receive reports via WhatsApp"}</p></div>
          <Switch checked={cfg?.enabled ?? false} onCheckedChange={(v) => toggleEnabled.mutate(v)} />
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="text-base">Recipients</CardTitle>
          <Button size="sm" variant="outline" onClick={() => setAddOpen(true)}><Plus className="mr-1 h-3 w-3" />Add</Button>
        </CardHeader>
        <CardContent>
          {recipients.length === 0 ? <p className="text-sm text-gray-400">No recipients added yet.</p> : (
            <div className="space-y-3">
              {recipients.map((r: WhatsAppRecipient) => (
                <div key={r.id} className="flex items-center justify-between py-2 border-b last:border-0">
                  <div>
                    <p className="text-sm font-medium">{r.label || r.phone_number}</p>
                    <p className="text-xs text-gray-500">{r.phone_number}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant={r.is_active ? "default" : "secondary"}>{r.is_active ? "Active" : "Inactive"}</Badge>
                    {r.is_active && cfg?.enabled && <Button size="sm" variant="ghost" onClick={() => testSend.mutate(r.id)} disabled={testSend.isPending}><Send className="h-3 w-3" /></Button>}
                    {r.is_active && <Button size="sm" variant="ghost" className="text-red-600" onClick={() => deactivate.mutate(r.id)}>Remove</Button>}
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle className="text-base">Alert Settings</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between"><Label className="text-sm">Daily Sales Summary</Label><Switch checked={settings?.daily_summary_enabled ?? false} onCheckedChange={(v) => updateSettings.mutate({ daily_summary_enabled: v })} /></div>
          <div className="flex items-center justify-between"><Label className="text-sm">Low Stock Alerts</Label><Switch checked={settings?.low_stock_alerts_enabled ?? false} onCheckedChange={(v) => updateSettings.mutate({ low_stock_alerts_enabled: v })} /></div>
          <div className="flex items-center justify-between"><Label className="text-sm">Device Alerts</Label><Switch checked={settings?.device_alerts_enabled ?? false} onCheckedChange={(v) => updateSettings.mutate({ device_alerts_enabled: v })} /></div>
        </CardContent>
      </Card>

      <Dialog open={addOpen} onOpenChange={setAddOpen}>
        <DialogContent className="sm:max-w-xs">
          <DialogHeader><DialogTitle>Add Recipient</DialogTitle></DialogHeader>
          <form onSubmit={(e) => { e.preventDefault(); addRecipient.mutate(); }} className="space-y-4">
            <div className="space-y-1.5"><Label>Phone Number *</Label><Input value={phone} onChange={(e) => setPhone(e.target.value)} required placeholder="+2348012345678" /></div>
            <div className="space-y-1.5"><Label>Label</Label><Input value={label} onChange={(e) => setLabel(e.target.value)} placeholder="e.g. Owner Phone" /></div>
            <div className="flex justify-end gap-2">
              <Button type="button" variant="outline" onClick={() => setAddOpen(false)}>Cancel</Button>
              <Button type="submit" className="bg-emerald-600 hover:bg-emerald-700" disabled={addRecipient.isPending}>{addRecipient.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}Add</Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
