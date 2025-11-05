"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { useTheme } from "next-themes";
import { EventSidebar } from "@/components/EventSidebar";
import { Header } from "@/components/Header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Plus, Search, Loader2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { getEventById } from "@/app/actions/event-actions";
import { getGuestsForEvent, addGuest, updateGuestRSVP } from "@/app/actions/guest-actions";

interface Guest {
  id: string;
  name: string;
  email: string;
  phone?: string;
  rsvp: string;
  plus_one?: boolean;
  dietary?: string;
}

export default function EventGuestsPage() {
  const params = useParams();
  const eventId = params.eventId as string;
  const { theme, setTheme } = useTheme();
  const darkMode = theme === "dark";

  const [eventName, setEventName] = useState("");
  const [guests, setGuests] = useState<Guest[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);

  const toggleDarkMode = () => {
    setTheme(darkMode ? "light" : "dark");
  };

  const fetchData = async () => {
    setLoading(true);
    
    const eventResult = await getEventById(eventId);
    if (eventResult.success && eventResult.event) {
      setEventName(eventResult.event.name);
    }

    const guestsResult = await getGuestsForEvent(eventId);
    if (guestsResult.success && guestsResult.guests) {
      setGuests(guestsResult.guests);
    }

    setLoading(false);
  };

  useEffect(() => {
    if (eventId) {
      fetchData();
    }
  }, [eventId]);

  const handleAddGuest = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    formData.append("eventId", eventId);

    const result = await addGuest(formData);
    if (result.success) {
      setIsDialogOpen(false);
      fetchData();
      (e.target as HTMLFormElement).reset();
    }
  };

  const handleRSVPChange = async (guestId: string, newRsvp: string) => {
    await updateGuestRSVP(guestId, newRsvp);
    fetchData();
  };

  const filteredGuests = guests.filter(guest =>
    guest.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    guest.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getRSVPBadge = (rsvp: string) => {
    const styles = {
      confirmed: { bg: "var(--light-sage)", color: "var(--sage-green)" },
      pending: { bg: "var(--light-gold)", color: "var(--muted-gold)" },
      declined: { bg: "var(--light-blush)", color: "var(--blush-pink)" }
    };
    const style = styles[rsvp as keyof typeof styles] || styles.pending;
    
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

  const stats = {
    total: guests.length,
    confirmed: guests.filter(g => g.rsvp === 'confirmed').length,
    pending: guests.filter(g => g.rsvp === 'pending').length,
    declined: guests.filter(g => g.rsvp === 'declined').length,
  };

  return (
    <div className="flex h-screen overflow-hidden bg-background">
      <EventSidebar 
        eventId={eventId}
        eventName={eventName}
        isMobileOpen={isMobileSidebarOpen}
        onMobileClose={() => setIsMobileSidebarOpen(false)}
      />
      
      <div className="flex-1 flex flex-col overflow-hidden">
        <Header 
          darkMode={darkMode} 
          onToggleDarkMode={toggleDarkMode}
          onMenuClick={() => setIsMobileSidebarOpen(true)}
        />
        
        <main className="flex-1 overflow-y-auto p-4 md:p-8">
          <div className="max-w-7xl mx-auto space-y-6">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div>
                <h1 className="text-3xl md:text-4xl font-serif font-bold text-foreground">
                  Guests
                </h1>
                <p className="text-muted-foreground mt-1">
                  Manage your guest list and RSVPs
                </p>
              </div>
              
              <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                <DialogTrigger asChild>
                  <Button className="bg-sage-green hover:bg-sage-green/90">
                    <Plus className="mr-2 h-4 w-4" />
                    Add Guest
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-md max-h-[90vh] overflow-y-auto">
                  <DialogHeader>
                    <DialogTitle>Add New Guest</DialogTitle>
                  </DialogHeader>
                  <form onSubmit={handleAddGuest} className="space-y-4">
                    <div>
                      <Label htmlFor="name">Name *</Label>
                      <Input id="name" name="name" required />
                    </div>
                    <div>
                      <Label htmlFor="email">Email *</Label>
                      <Input id="email" name="email" type="email" required />
                    </div>
                    <div>
                      <Label htmlFor="phone">Phone</Label>
                      <Input id="phone" name="phone" type="tel" />
                    </div>
                    <div>
                      <Label htmlFor="rsvp">RSVP Status</Label>
                      <Select name="rsvp" defaultValue="pending">
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="pending">Pending</SelectItem>
                          <SelectItem value="confirmed">Confirmed</SelectItem>
                          <SelectItem value="declined">Declined</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Checkbox id="plusOne" name="plusOne" value="true" />
                      <Label htmlFor="plusOne" className="cursor-pointer">Plus One</Label>
                    </div>
                    <div>
                      <Label htmlFor="dietary">Dietary Restrictions</Label>
                      <Input id="dietary" name="dietary" />
                    </div>
                    <div className="flex gap-3 pt-4">
                      <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)} className="flex-1">
                        Cancel
                      </Button>
                      <Button type="submit" className="flex-1 bg-sage-green hover:bg-sage-green/90">
                        Add Guest
                      </Button>
                    </div>
                  </form>
                </DialogContent>
              </Dialog>
            </div>

            {/* Stats Cards */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <Card>
                <CardContent className="pt-6">
                  <div className="text-2xl font-bold">{stats.total}</div>
                  <p className="text-xs text-muted-foreground">Total Guests</p>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="pt-6">
                  <div className="text-2xl font-bold text-sage-green">{stats.confirmed}</div>
                  <p className="text-xs text-muted-foreground">Confirmed</p>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="pt-6">
                  <div className="text-2xl font-bold text-muted-gold">{stats.pending}</div>
                  <p className="text-xs text-muted-foreground">Pending</p>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="pt-6">
                  <div className="text-2xl font-bold text-blush-pink">{stats.declined}</div>
                  <p className="text-xs text-muted-foreground">Declined</p>
                </CardContent>
              </Card>
            </div>

            {/* Search Bar */}
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
              <Input
                placeholder="Search guests..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>

            {/* Guests Table */}
            <Card>
              <CardHeader>
                <CardTitle>Guest List ({filteredGuests.length})</CardTitle>
              </CardHeader>
              <CardContent>
                {loading ? (
                  <div className="flex justify-center py-8">
                    <Loader2 className="h-8 w-8 animate-spin text-sage-green" />
                  </div>
                ) : filteredGuests.length === 0 ? (
                  <div className="text-center py-8 text-muted-foreground">
                    {searchTerm ? "No guests found matching your search." : "No guests added yet."}
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Name</TableHead>
                          <TableHead className="hidden md:table-cell">Email</TableHead>
                          <TableHead className="hidden lg:table-cell">Phone</TableHead>
                          <TableHead>RSVP</TableHead>
                          <TableHead className="hidden sm:table-cell">Plus One</TableHead>
                          <TableHead className="hidden xl:table-cell">Dietary</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {filteredGuests.map((guest) => (
                          <TableRow key={guest.id}>
                            <TableCell className="font-medium">{guest.name}</TableCell>
                            <TableCell className="hidden md:table-cell">{guest.email}</TableCell>
                            <TableCell className="hidden lg:table-cell">{guest.phone || '—'}</TableCell>
                            <TableCell>
                              <Select
                                value={guest.rsvp}
                                onValueChange={(value) => handleRSVPChange(guest.id, value)}
                              >
                                <SelectTrigger className="w-32">
                                  <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                  <SelectItem value="pending">Pending</SelectItem>
                                  <SelectItem value="confirmed">Confirmed</SelectItem>
                                  <SelectItem value="declined">Declined</SelectItem>
                                </SelectContent>
                              </Select>
                            </TableCell>
                            <TableCell className="hidden sm:table-cell">
                              {guest.plus_one ? "Yes" : "No"}
                            </TableCell>
                            <TableCell className="hidden xl:table-cell">{guest.dietary || '—'}</TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </main>
      </div>
    </div>
  );
}

