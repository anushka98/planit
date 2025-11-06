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
import { Plus, Search, Loader2, Pencil, Trash2 } from "lucide-react";
import { Checkbox } from "@/components/ui/checkbox";
import { 
  AlertDialog, 
  AlertDialogAction, 
  AlertDialogCancel, 
  AlertDialogContent, 
  AlertDialogDescription, 
  AlertDialogFooter, 
  AlertDialogHeader, 
  AlertDialogTitle 
} from "@/components/ui/alert-dialog";
import { getEventById } from "@/app/actions/event-actions";
import { getGuestsForEvent, addGuest, updateGuestRSVP, updateGuest, deleteGuest } from "@/app/actions/guest-actions";

interface Guest {
  id: string;
  name: string;
  email?: string;
  phone?: string;
  rsvp: string;
  plus_one?: boolean;
  dietary?: string;
}

// RSVP options constant to avoid repetition
const RSVP_OPTIONS = [
  { value: "pending", label: "Pending" },
  { value: "confirmed", label: "Confirmed" },
  { value: "declined", label: "Declined" },
] as const;

interface Event {
  id: string;
  name: string;
  type: string;
  date: string;
  time?: string;
  venue?: string;
  description?: string;
}

export default function EventGuestsPage() {
  const params = useParams();
  const eventId = params.eventId as string;
  const { theme, setTheme } = useTheme();
  const darkMode = theme === "dark";

  const [event, setEvent] = useState<Event | null>(null);
  const [guests, setGuests] = useState<Guest[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);
  const [selectedGuest, setSelectedGuest] = useState<Guest | null>(null);

  const toggleDarkMode = () => {
    setTheme(darkMode ? "light" : "dark");
  };

  const fetchData = async () => {
    setLoading(true);
    
    // Fetch all data in parallel for better performance
    const [eventResult, guestsResult] = await Promise.all([
      getEventById(eventId),
      getGuestsForEvent(eventId)
    ]);

    // Process event data
    if (eventResult.success && eventResult.event) {
      setEvent(eventResult.event as Event);
    }

    // Process guests data
    if (guestsResult.success && guestsResult.guests) {
      setGuests(guestsResult.guests as Guest[]);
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

  const handleEditGuest = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!selectedGuest) return;

    const formData = new FormData(e.currentTarget);
    const result = await updateGuest(selectedGuest.id, formData);
    
    if (result.success) {
      setIsEditDialogOpen(false);
      setSelectedGuest(null);
      fetchData();
    }
  };

  const handleDeleteGuest = async () => {
    if (!selectedGuest) return;

    const result = await deleteGuest(selectedGuest.id);
    
    if (result.success) {
      setIsDeleteDialogOpen(false);
      setSelectedGuest(null);
      fetchData();
    }
  };

  const openEditDialog = (guest: Guest) => {
    setSelectedGuest(guest);
    setIsEditDialogOpen(true);
  };

  const openDeleteDialog = (guest: Guest) => {
    setSelectedGuest(guest);
    setIsDeleteDialogOpen(true);
  };

  const filteredGuests = guests.filter(guest =>
    guest.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    guest.email?.toLowerCase().includes(searchTerm.toLowerCase())
  );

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
        eventName={event?.name}
        isMobileOpen={isMobileSidebarOpen}
        onMobileClose={() => setIsMobileSidebarOpen(false)}
      />
      
      <div className="flex-1 flex flex-col overflow-hidden">
        <Header 
          darkMode={darkMode} 
          onToggleDarkMode={toggleDarkMode}
          onMenuClick={() => setIsMobileSidebarOpen(true)}
          eventDate={event?.date}
          eventVenue={event?.venue}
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
                      <Label htmlFor="email">Email</Label>
                      <Input id="email" name="email" type="email" />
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
                          {RSVP_OPTIONS.map(option => (
                            <SelectItem key={option.value} value={option.value}>
                              {option.label}
                            </SelectItem>
                          ))}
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
                          <TableHead className="text-right">Actions</TableHead>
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
                                  {RSVP_OPTIONS.map(option => (
                                    <SelectItem key={option.value} value={option.value}>
                                      {option.label}
                                    </SelectItem>
                                  ))}
                                </SelectContent>
                              </Select>
                            </TableCell>
                            <TableCell className="hidden sm:table-cell">
                              {guest.plus_one ? "Yes" : "No"}
                            </TableCell>
                            <TableCell className="hidden xl:table-cell">{guest.dietary || '—'}</TableCell>
                            <TableCell className="text-right">
                              <div className="flex justify-end gap-2">
                                <Button
                                  size="icon"
                                  variant="ghost"
                                  onClick={() => openEditDialog(guest)}
                                  className="h-8 w-8"
                                >
                                  <Pencil className="h-4 w-4" />
                                </Button>
                                <Button
                                  size="icon"
                                  variant="ghost"
                                  onClick={() => openDeleteDialog(guest)}
                                  className="h-8 w-8 text-destructive hover:text-destructive"
                                >
                                  <Trash2 className="h-4 w-4" />
                                </Button>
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
        </main>
      </div>

      {/* Edit Guest Dialog */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent className="max-w-md max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Edit Guest</DialogTitle>
          </DialogHeader>
          {selectedGuest && (
            <form onSubmit={handleEditGuest} className="space-y-4">
              <div>
                <Label htmlFor="edit-name">Name *</Label>
                <Input 
                  id="edit-name" 
                  name="name" 
                  defaultValue={selectedGuest.name}
                  required 
                />
              </div>
              <div>
                <Label htmlFor="edit-email">Email</Label>
                <Input 
                  id="edit-email" 
                  name="email" 
                  type="email"
                  defaultValue={selectedGuest.email || ''}
                />
              </div>
              <div>
                <Label htmlFor="edit-phone">Phone</Label>
                <Input 
                  id="edit-phone" 
                  name="phone" 
                  type="tel"
                  defaultValue={selectedGuest.phone || ''}
                />
              </div>
              <div>
                <Label htmlFor="edit-rsvp">RSVP Status</Label>
                <Select name="rsvp" defaultValue={selectedGuest.rsvp}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {RSVP_OPTIONS.map(option => (
                      <SelectItem key={option.value} value={option.value}>
                        {option.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="flex items-center space-x-2">
                <Checkbox 
                  id="edit-plusOne" 
                  name="plusOne" 
                  value="true"
                  defaultChecked={selectedGuest.plus_one}
                />
                <Label htmlFor="edit-plusOne" className="cursor-pointer">Plus One</Label>
              </div>
              <div>
                <Label htmlFor="edit-dietary">Dietary Restrictions</Label>
                <Input 
                  id="edit-dietary" 
                  name="dietary"
                  defaultValue={selectedGuest.dietary || ''}
                />
              </div>
              <div className="flex gap-3 pt-4">
                <Button 
                  type="button" 
                  variant="outline" 
                  onClick={() => setIsEditDialogOpen(false)} 
                  className="flex-1"
                >
                  Cancel
                </Button>
                <Button 
                  type="submit" 
                  className="flex-1 bg-sage-green hover:bg-sage-green/90"
                >
                  Save Changes
                </Button>
              </div>
            </form>
          )}
        </DialogContent>
      </Dialog>

      {/* Delete Guest Confirmation Dialog */}
      <AlertDialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This will permanently delete {selectedGuest?.name} from the guest list. 
              This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={() => setIsDeleteDialogOpen(false)}>
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDeleteGuest}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

