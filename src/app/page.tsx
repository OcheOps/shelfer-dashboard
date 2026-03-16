"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Store, BarChart3, Upload, MessageSquare, Monitor, Building2, ShieldCheck, ArrowRight } from "lucide-react";

const features = [
  { icon: BarChart3, title: "Cloud Visibility", desc: "Real-time sales and inventory dashboards accessible from anywhere." },
  { icon: Store, title: "Inventory Control", desc: "Track stock across branches with low stock alerts and movement history." },
  { icon: Upload, title: "Excel Import", desc: "Import your product catalog and opening stock from CSV files instantly." },
  { icon: MessageSquare, title: "WhatsApp Reports", desc: "Get daily sales summaries and alerts delivered to WhatsApp." },
  { icon: Building2, title: "Multi-Branch", desc: "Manage multiple store locations from one dashboard." },
  { icon: Monitor, title: "Modern POS", desc: "Desktop POS that syncs offline sales to the cloud automatically." },
];

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-white">
      <header className="border-b">
        <div className="max-w-6xl mx-auto px-4 h-14 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2 font-semibold text-lg"><Store className="h-5 w-5 text-emerald-600" />Shelfer OS</Link>
          <div className="flex gap-3">
            <Link href="/pricing"><Button variant="ghost" size="sm">Pricing</Button></Link>
            <Link href="/login"><Button variant="ghost" size="sm">Login</Button></Link>
            <Link href="/signup"><Button size="sm" className="bg-emerald-600 hover:bg-emerald-700">Get Started</Button></Link>
          </div>
        </div>
      </header>
      <section className="py-20 px-4 text-center bg-gradient-to-b from-emerald-50 to-white">
        <div className="max-w-3xl mx-auto">
          <div className="inline-flex items-center gap-2 bg-emerald-100 text-emerald-700 rounded-full px-4 py-1 text-sm font-medium mb-6"><ShieldCheck className="h-4 w-4" />Built for Nigerian supermarkets</div>
          <h1 className="text-4xl md:text-5xl font-bold tracking-tight mb-6">Run your supermarket<br />with <span className="text-emerald-600">full visibility</span></h1>
          <p className="text-lg text-gray-600 mb-8 max-w-2xl mx-auto">Cloud-powered inventory, sales tracking, and WhatsApp reports — even when your store POS works offline.</p>
          <div className="flex gap-3 justify-center">
            <Link href="/signup"><Button size="lg" className="bg-emerald-600 hover:bg-emerald-700">Start Free Setup <ArrowRight className="ml-2 h-4 w-4" /></Button></Link>
            <Link href="/pricing"><Button size="lg" variant="outline">View Pricing</Button></Link>
          </div>
        </div>
      </section>
      <section className="py-16 px-4">
        <div className="max-w-5xl mx-auto">
          <h2 className="text-2xl font-bold text-center mb-10">Everything you need to manage your store</h2>
          <div className="grid md:grid-cols-3 gap-6">
            {features.map((f) => (
              <Card key={f.title} className="border-0 shadow-sm">
                <CardContent className="pt-6">
                  <div className="h-10 w-10 bg-emerald-50 rounded-lg flex items-center justify-center mb-4"><f.icon className="h-5 w-5 text-emerald-600" /></div>
                  <h3 className="font-semibold mb-2">{f.title}</h3>
                  <p className="text-sm text-gray-500">{f.desc}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>
      <section className="py-20 px-4 text-center bg-gray-50">
        <h2 className="text-2xl font-bold mb-4">Ready to modernize your supermarket?</h2>
        <p className="text-gray-500 mb-8">Join store owners across Nigeria using Shelfer OS.</p>
        <Link href="/signup"><Button size="lg" className="bg-emerald-600 hover:bg-emerald-700">Get Started Today</Button></Link>
      </section>
      <footer className="border-t py-8 px-4 text-center text-sm text-gray-400">Supermarket Shelfer OS</footer>
    </div>
  );
}
