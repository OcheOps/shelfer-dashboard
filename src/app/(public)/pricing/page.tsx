"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { CheckCircle, Store } from "lucide-react";

const plans = [
  {
    name: "Single Branch", price: "15,000", tier: "single",
    features: ["1 branch", "5 users", "WhatsApp daily summary", "Product import", "Inventory management", "Sales reports", "Device sync"],
    cta: "Get Started",
  },
  {
    name: "Multi Branch", price: "50,000", tier: "multi_branch", popular: true,
    features: ["Up to 10 branches", "50 users", "Branch comparison", "Cross-branch search", "Advanced reports", "WhatsApp alerts", "Product import", "Priority support"],
    cta: "Get Started",
  },
];

export default function PricingPage() {
  return (
    <div className="min-h-screen bg-gray-50">
      <header className="border-b bg-white">
        <div className="max-w-5xl mx-auto px-4 h-14 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2 font-semibold"><Store className="h-5 w-5 text-emerald-600" />Shelfer OS</Link>
          <div className="flex gap-3"><Link href="/login"><Button variant="ghost" size="sm">Login</Button></Link><Link href="/signup"><Button size="sm" className="bg-emerald-600 hover:bg-emerald-700">Sign Up</Button></Link></div>
        </div>
      </header>
      <main className="max-w-4xl mx-auto px-4 py-16">
        <div className="text-center mb-12">
          <h1 className="text-3xl font-bold mb-3">Simple, transparent pricing</h1>
          <p className="text-gray-500">Choose the plan that fits your business</p>
        </div>
        <div className="grid md:grid-cols-2 gap-8">
          {plans.map((plan) => (
            <Card key={plan.tier} className={plan.popular ? "border-emerald-500 border-2 relative" : ""}>
              {plan.popular && <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-emerald-600 text-white text-xs px-3 py-1 rounded-full">Most Popular</div>}
              <CardHeader className="text-center pb-2">
                <CardTitle className="text-xl">{plan.name}</CardTitle>
                <div className="mt-2"><span className="text-3xl font-bold">₦{plan.price}</span><span className="text-gray-500">/month</span></div>
              </CardHeader>
              <CardContent className="space-y-4">
                <ul className="space-y-2">
                  {plan.features.map((f) => (
                    <li key={f} className="flex items-center gap-2 text-sm"><CheckCircle className="h-4 w-4 text-emerald-500 shrink-0" />{f}</li>
                  ))}
                </ul>
                <Link href="/signup" className="block">
                  <Button className={`w-full ${plan.popular ? "bg-emerald-600 hover:bg-emerald-700" : ""}`} variant={plan.popular ? "default" : "outline"}>{plan.cta}</Button>
                </Link>
              </CardContent>
            </Card>
          ))}
        </div>
      </main>
    </div>
  );
}
