"use client";

import { motion } from "framer-motion";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Button } from "./ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "./ui/table";
import { Badge } from "./ui/badge";
import { Plus, Phone, Mail } from "lucide-react";

interface Vendor {
  id: number;
  name: string;
  category: string;
  contact: string;
  email: string;
  totalAmount: number;
  amountPaid: number;
  dueDate: string;
  status: "paid" | "partial" | "pending";
}

const vendors: Vendor[] = [
  {
    id: 1,
    name: "Grand Ballroom NYC",
    category: "Venue",
    contact: "(555) 100-0001",
    email: "events@grandballroom.com",
    totalAmount: 15000,
    amountPaid: 15000,
    dueDate: "Oct 1, 2025",
    status: "paid"
  },
  {
    id: 2,
    name: "Elegant Catering Co.",
    category: "Catering",
    contact: "(555) 100-0002",
    email: "info@elegantcatering.com",
    totalAmount: 12000,
    amountPaid: 6000,
    dueDate: "Dec 1, 2025",
    status: "partial"
  },
  {
    id: 3,
    name: "Perfect Moments Photography",
    category: "Photography",
    contact: "(555) 100-0003",
    email: "hello@perfectmoments.com",
    totalAmount: 3500,
    amountPaid: 1000,
    dueDate: "Dec 15, 2025",
    status: "partial"
  },
  {
    id: 4,
    name: "Blooms & Petals",
    category: "Florist",
    contact: "(555) 100-0004",
    email: "orders@bloomspetals.com",
    totalAmount: 4500,
    amountPaid: 0,
    dueDate: "Dec 10, 2025",
    status: "pending"
  },
  {
    id: 5,
    name: "Divine Decorations",
    category: "Decor",
    contact: "(555) 100-0005",
    email: "sales@divinedecorations.com",
    totalAmount: 3500,
    amountPaid: 3500,
    dueDate: "Nov 15, 2025",
    status: "paid"
  },
  {
    id: 6,
    name: "Elite Entertainment",
    category: "Music/DJ",
    contact: "(555) 100-0006",
    email: "bookings@eliteent.com",
    totalAmount: 2500,
    amountPaid: 500,
    dueDate: "Dec 5, 2025",
    status: "partial"
  },
  {
    id: 7,
    name: "Sweet Memories Bakery",
    category: "Cake",
    contact: "(555) 100-0007",
    email: "orders@sweetmemories.com",
    totalAmount: 800,
    amountPaid: 0,
    dueDate: "Dec 14, 2025",
    status: "pending"
  },
];

const statusConfig = {
  paid: { bg: "var(--light-sage)", color: "var(--sage-green)", label: "Paid in Full" },
  partial: { bg: "var(--light-gold)", color: "var(--muted-gold)", label: "Partial Payment" },
  pending: { bg: "var(--light-blush)", color: "var(--blush-pink)", label: "Payment Pending" }
};

export function Vendors() {
  const totalBudget = vendors.reduce((sum, v) => sum + v.totalAmount, 0);
  const totalPaid = vendors.reduce((sum, v) => sum + v.amountPaid, 0);
  const totalRemaining = totalBudget - totalPaid;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="p-8 space-y-6"
    >
      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="border shadow-sm">
          <CardContent className="p-6">
            <p className="text-sm text-muted-foreground mb-1">Total Budget</p>
            <h3 className="text-3xl" style={{ fontFamily: 'var(--font-serif)' }}>
              ${totalBudget.toLocaleString()}
            </h3>
          </CardContent>
        </Card>
        <Card className="border shadow-sm">
          <CardContent className="p-6">
            <p className="text-sm text-muted-foreground mb-1">Amount Paid</p>
            <h3 className="text-3xl" style={{ fontFamily: 'var(--font-serif)', color: 'var(--sage-green)' }}>
              ${totalPaid.toLocaleString()}
            </h3>
          </CardContent>
        </Card>
        <Card className="border shadow-sm">
          <CardContent className="p-6">
            <p className="text-sm text-muted-foreground mb-1">Remaining Balance</p>
            <h3 className="text-3xl" style={{ fontFamily: 'var(--font-serif)', color: 'var(--blush-pink)' }}>
              ${totalRemaining.toLocaleString()}
            </h3>
          </CardContent>
        </Card>
      </div>

      {/* Vendors Table */}
      <Card className="border shadow-sm">
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle style={{ fontFamily: 'var(--font-serif)' }}>Vendors</CardTitle>
            <Button className="rounded-xl gap-2" style={{ backgroundColor: 'var(--sage-green)' }}>
              <Plus className="w-4 h-4" strokeWidth={1.5} />
              Add Vendor
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="rounded-lg border overflow-hidden">
            <Table>
              <TableHeader>
                <TableRow className="bg-accent/50">
                  <TableHead>Vendor</TableHead>
                  <TableHead>Category</TableHead>
                  <TableHead>Contact</TableHead>
                  <TableHead>Total Amount</TableHead>
                  <TableHead>Paid</TableHead>
                  <TableHead>Remaining</TableHead>
                  <TableHead>Due Date</TableHead>
                  <TableHead>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {vendors.map((vendor) => {
                  const remaining = vendor.totalAmount - vendor.amountPaid;
                  return (
                    <TableRow key={vendor.id} className="hover:bg-accent/30 transition-colors">
                      <TableCell>
                        <div>
                          <div>{vendor.name}</div>
                          <div className="flex items-center gap-3 mt-1 text-xs text-muted-foreground">
                            <a href={`tel:${vendor.contact}`} className="flex items-center gap-1 hover:text-foreground">
                              <Phone className="w-3 h-3" strokeWidth={1.5} />
                              {vendor.contact}
                            </a>
                            <a href={`mailto:${vendor.email}`} className="flex items-center gap-1 hover:text-foreground">
                              <Mail className="w-3 h-3" strokeWidth={1.5} />
                              {vendor.email}
                            </a>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline" className="text-xs">
                          {vendor.category}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-muted-foreground">{vendor.contact}</TableCell>
                      <TableCell>${vendor.totalAmount.toLocaleString()}</TableCell>
                      <TableCell style={{ color: 'var(--sage-green)' }}>
                        ${vendor.amountPaid.toLocaleString()}
                      </TableCell>
                      <TableCell style={{ color: remaining > 0 ? 'var(--blush-pink)' : 'var(--sage-green)' }}>
                        ${remaining.toLocaleString()}
                      </TableCell>
                      <TableCell className="text-muted-foreground">{vendor.dueDate}</TableCell>
                      <TableCell>
                        <Badge
                          variant="outline"
                          className="text-xs"
                          style={{
                            backgroundColor: statusConfig[vendor.status].bg,
                            borderColor: statusConfig[vendor.status].color,
                            color: statusConfig[vendor.status].color
                          }}
                        >
                          {statusConfig[vendor.status].label}
                        </Badge>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}
