"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "./ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "./ui/table";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";
import { Plus, Search, Download } from "lucide-react";
import { Badge } from "./ui/badge";

interface Guest {
  id: number;
  name: string;
  email: string;
  phone: string;
  rsvp: "confirmed" | "pending" | "declined";
  plusOne: boolean;
  dietaryRestrictions: string;
}

const initialGuests: Guest[] = [
  { id: 1, name: "Sarah Johnson", email: "sarah.j@email.com", phone: "(555) 123-4567", rsvp: "confirmed", plusOne: true, dietaryRestrictions: "Vegetarian" },
  { id: 2, name: "Michael Chen", email: "mchen@email.com", phone: "(555) 234-5678", rsvp: "confirmed", plusOne: false, dietaryRestrictions: "None" },
  { id: 3, name: "Emily Rodriguez", email: "emily.r@email.com", phone: "(555) 345-6789", rsvp: "pending", plusOne: true, dietaryRestrictions: "Gluten-free" },
  { id: 4, name: "David Thompson", email: "dthompson@email.com", phone: "(555) 456-7890", rsvp: "confirmed", plusOne: true, dietaryRestrictions: "None" },
  { id: 5, name: "Jessica Martinez", email: "jmartinez@email.com", phone: "(555) 567-8901", rsvp: "declined", plusOne: false, dietaryRestrictions: "None" },
  { id: 6, name: "Christopher Lee", email: "clee@email.com", phone: "(555) 678-9012", rsvp: "confirmed", plusOne: false, dietaryRestrictions: "Vegan" },
  { id: 7, name: "Amanda Wilson", email: "awilson@email.com", phone: "(555) 789-0123", rsvp: "pending", plusOne: true, dietaryRestrictions: "None" },
  { id: 8, name: "Robert Brown", email: "rbrown@email.com", phone: "(555) 890-1234", rsvp: "confirmed", plusOne: true, dietaryRestrictions: "Lactose-free" },
];

export function Guests() {
  const [guests, setGuests] = useState<Guest[]>(initialGuests);
  const [searchTerm, setSearchTerm] = useState("");
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [newGuest, setNewGuest] = useState({
    name: "",
    email: "",
    phone: "",
    rsvp: "pending" as const,
    plusOne: false,
    dietaryRestrictions: ""
  });

  const filteredGuests = guests.filter(guest =>
    guest.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    guest.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleAddGuest = () => {
    if (!newGuest.name || !newGuest.email) return;
    
    const guest: Guest = {
      id: Math.max(...guests.map(g => g.id), 0) + 1,
      ...newGuest
    };
    
    setGuests([...guests, guest]);
    setNewGuest({
      name: "",
      email: "",
      phone: "",
      rsvp: "pending",
      plusOne: false,
      dietaryRestrictions: ""
    });
    setIsDialogOpen(false);
  };

  const handleRSVPChange = (guestId: number, newRsvp: string) => {
    setGuests(guests.map(guest =>
      guest.id === guestId ? { ...guest, rsvp: newRsvp as Guest["rsvp"] } : guest
    ));
  };

  const getRSVPBadge = (rsvp: string) => {
    const styles = {
      confirmed: { bg: "var(--light-sage)", color: "var(--sage-green)" },
      pending: { bg: "var(--light-gold)", color: "var(--muted-gold)" },
      declined: { bg: "var(--light-blush)", color: "var(--blush-pink)" }
    };
    const style = styles[rsvp as keyof typeof styles];
    
    return (
      <Badge 
        variant="outline" 
        style={{ 
          backgroundColor: style.bg, 
          borderColor: style.color, 
          color: style.color 
        }}
      >
        {rsvp}
      </Badge>
    );
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="p-8"
    >
      <Card className="border shadow-sm">
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle style={{ fontFamily: 'var(--font-serif)' }}>Guest List</CardTitle>
            <div className="flex items-center gap-3">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" strokeWidth={1.5} />
                <Input
                  placeholder="Search guests..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-9 w-64"
                />
              </div>
              <Button variant="outline" size="icon" className="rounded-xl">
                <Download className="w-4 h-4" strokeWidth={1.5} />
              </Button>
              <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                <DialogTrigger asChild>
                  <Button className="rounded-xl gap-2" style={{ backgroundColor: 'var(--sage-green)' }}>
                    <Plus className="w-4 h-4" strokeWidth={1.5} />
                    Add Guest
                  </Button>
                </DialogTrigger>
                <DialogContent className="sm:max-w-md">
                  <DialogHeader>
                    <DialogTitle style={{ fontFamily: 'var(--font-serif)' }}>Add New Guest</DialogTitle>
                  </DialogHeader>
                  <div className="space-y-4 py-4">
                    <div className="space-y-2">
                      <Label htmlFor="name">Full Name</Label>
                      <Input
                        id="name"
                        value={newGuest.name}
                        onChange={(e) => setNewGuest({ ...newGuest, name: e.target.value })}
                        placeholder="John Doe"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="email">Email</Label>
                      <Input
                        id="email"
                        type="email"
                        value={newGuest.email}
                        onChange={(e) => setNewGuest({ ...newGuest, email: e.target.value })}
                        placeholder="john@email.com"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="phone">Phone</Label>
                      <Input
                        id="phone"
                        value={newGuest.phone}
                        onChange={(e) => setNewGuest({ ...newGuest, phone: e.target.value })}
                        placeholder="(555) 123-4567"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="dietary">Dietary Restrictions</Label>
                      <Input
                        id="dietary"
                        value={newGuest.dietaryRestrictions}
                        onChange={(e) => setNewGuest({ ...newGuest, dietaryRestrictions: e.target.value })}
                        placeholder="None"
                      />
                    </div>
                    <Button 
                      onClick={handleAddGuest} 
                      className="w-full rounded-xl"
                      style={{ backgroundColor: 'var(--sage-green)' }}
                    >
                      Add Guest
                    </Button>
                  </div>
                </DialogContent>
              </Dialog>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="rounded-lg border overflow-hidden">
            <Table>
              <TableHeader>
                <TableRow className="bg-accent/50">
                  <TableHead>Name</TableHead>
                  <TableHead>Email</TableHead>
                  <TableHead>Phone</TableHead>
                  <TableHead>RSVP Status</TableHead>
                  <TableHead>Plus One</TableHead>
                  <TableHead>Dietary</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredGuests.map((guest) => (
                  <TableRow key={guest.id} className="hover:bg-accent/30 transition-colors">
                    <TableCell>{guest.name}</TableCell>
                    <TableCell className="text-muted-foreground">{guest.email}</TableCell>
                    <TableCell className="text-muted-foreground">{guest.phone}</TableCell>
                    <TableCell>
                      <Select
                        value={guest.rsvp}
                        onValueChange={(value) => handleRSVPChange(guest.id, value)}
                      >
                        <SelectTrigger className="w-32">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="confirmed">Confirmed</SelectItem>
                          <SelectItem value="pending">Pending</SelectItem>
                          <SelectItem value="declined">Declined</SelectItem>
                        </SelectContent>
                      </Select>
                    </TableCell>
                    <TableCell>
                      <span className="text-muted-foreground">{guest.plusOne ? "Yes" : "No"}</span>
                    </TableCell>
                    <TableCell className="text-muted-foreground">{guest.dietaryRestrictions}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
          <div className="mt-4 text-sm text-muted-foreground">
            Showing {filteredGuests.length} of {guests.length} guests
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}
