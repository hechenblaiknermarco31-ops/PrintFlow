import { useState, useMemo } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Textarea } from "@/components/ui/textarea";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Search, Plus, FileText, Package, Clock, MapPin, Users, Mail } from "lucide-react";
import { useAppStore } from "@/lib/store";
import { formatCurrency, formatDate, formatWeight, generateId, getStatusColor } from "@/lib/utils";
import { insertOrderSchema, type InsertOrder, type Order } from "@shared/schema";
import { toast } from "sonner";

export function OrdersManagement() {
  const [searchTerm, setSearchTerm] = useState("");
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [partMode, setPartMode] = useState<"existing" | "new" | "placeholder">("existing");
  
  const { 
    orders, 
    parts, 
    users, 
    printers,
    addOrder, 
    updateOrder,
    getNextOrderNumber,
    getNextFreeStorageSlot,
    getMaterialPricePerGram
  } = useAppStore();

  const form = useForm<InsertOrder>({
    resolver: zodResolver(insertOrderSchema),
    defaultValues: {
      partId: null,
      customer: "",
      department: "",
      phone: "",
      email: "",
      designation: "",
      quantity: 1,
      dueDate: "",
      assigneeIds: [],
      status: "Freigabe zur Fertigung",
      printerId: null,
      printMinutes: 0,
      storageSlot: null,
      labor: {
        konstruktionMin: 0,
        vorarbeitMin: 0,
        nacharbeitMin: 0,
      },
    },
  });

  const filteredOrders = useMemo(() => {
    return orders.filter(order => 
      order.number.toLowerCase().includes(searchTerm.toLowerCase()) ||
      order.customer.toLowerCase().includes(searchTerm.toLowerCase()) ||
      order.email.toLowerCase().includes(searchTerm.toLowerCase())
    ).sort((a, b) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime());
  }, [orders, searchTerm]);

  const onSubmit = (data: InsertOrder) => {
    const newOrder: Order = {
      ...data,
      id: generateId(),
      number: getNextOrderNumber(),
      createdAt: new Date().toISOString(),
      storageSlot: data.partId ? getNextFreeStorageSlot() : null,
    };

    addOrder(newOrder);
    toast.success(`Auftrag ${newOrder.number} erfolgreich erstellt`);
    setIsDialogOpen(false);
    form.reset();
  };

  const handleStatusChange = (orderId: string, newStatus: string) => {
    updateOrder(orderId, { status: newStatus as any });
    
    if (newStatus === "Abgeschlossen") {
      const order = orders.find(o => o.id === orderId);
      if (order) {
        // Simulate mailto for completion email
        const mailtoUrl = `mailto:${order.email}?subject=Auftrag ${order.number} abgeschlossen&body=Sehr geehrte Damen und Herren,%0A%0AIhr Auftrag ${order.number} wurde erfolgreich abgeschlossen.%0A%0ABezeichnung: ${order.designation}%0AStückzahl: ${order.quantity}%0A%0AMit freundlichen Grüßen`;
        window.open(mailtoUrl);
      }
    }
    
    toast.success("Auftragsstatus aktualisiert");
  };

  const calculateOrderCost = (order: Order) => {
    const part = parts.find(p => p.id === order.partId);
    const printer = printers.find(p => p.id === order.printerId);
    const pricePerGram = getMaterialPricePerGram();
    
    const materialCost = part ? part.weightGrams * order.quantity * pricePerGram : 0;
    const energyCost = printer && order.printMinutes ? printer.costPerMinEUR * order.printMinutes : 0;
    
    return materialCost + energyCost;
  };

  return (
    <div className="space-y-6" data-testid="orders-management">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Aufträge</h2>
          <p className="text-muted-foreground">
            Verwalten Sie Ihre 3D-Druckaufträge und deren Status
          </p>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button data-testid="button-add-order">
              <Plus className="h-4 w-4 mr-2" />
              Auftrag erstellen
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Neuen Auftrag erstellen</DialogTitle>
              <DialogDescription>
                Erstellen Sie einen neuen 3D-Druckauftrag mit den erforderlichen Details.
              </DialogDescription>
            </DialogHeader>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                {/* Part Selection Mode */}
                <div className="space-y-4">
                  <Label>Bauteil-Modus</Label>
                  <div className="flex space-x-4">
                    <Button
                      type="button"
                      variant={partMode === "existing" ? "default" : "outline"}
                      onClick={() => setPartMode("existing")}
                      data-testid="button-mode-existing"
                    >
                      Bestehend
                    </Button>
                    <Button
                      type="button"
                      variant={partMode === "new" ? "default" : "outline"}
                      onClick={() => setPartMode("new")}
                      data-testid="button-mode-new"
                    >
                      Neu
                    </Button>
                    <Button
                      type="button"
                      variant={partMode === "placeholder" ? "default" : "outline"}
                      onClick={() => setPartMode("placeholder")}
                      data-testid="button-mode-placeholder"
                    >
                      Platzhalter
                    </Button>
                  </div>

                  {partMode === "existing" && (
                    <FormField
                      control={form.control}
                      name="partId"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Bauteil auswählen</FormLabel>
                          <Select onValueChange={field.onChange} value={field.value || ""}>
                            <FormControl>
                              <SelectTrigger data-testid="select-part">
                                <SelectValue placeholder="Bauteil auswählen..." />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              {parts.map((part) => (
                                <SelectItem key={part.id} value={part.id}>
                                  {part.number} - {part.name} ({formatWeight(part.weightGrams)})
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  )}

                  {partMode === "new" && (
                    <div className="p-4 border rounded-lg bg-muted/50">
                      <p className="text-sm text-muted-foreground">
                        Neues Bauteil erstellen: Diese Funktion würde ein Inline-Formular zur Bauteil-Erstellung öffnen.
                      </p>
                    </div>
                  )}

                  {partMode === "placeholder" && (
                    <div className="p-4 border rounded-lg bg-muted/50">
                      <p className="text-sm text-muted-foreground">
                        Platzhalter-Auftrag: Das Bauteil kann später zugeordnet werden.
                      </p>
                    </div>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="customer"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Kunde *</FormLabel>
                        <FormControl>
                          <Input placeholder="Kundenname..." {...field} data-testid="input-customer" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="department"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Abteilung</FormLabel>
                        <FormControl>
                          <Input placeholder="Abteilung..." {...field} data-testid="input-department" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="phone"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Telefon</FormLabel>
                        <FormControl>
                          <Input placeholder="Telefonnummer..." {...field} data-testid="input-phone" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="email"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>E-Mail *</FormLabel>
                        <FormControl>
                          <Input type="email" placeholder="E-Mail-Adresse..." {...field} data-testid="input-email" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <FormField
                  control={form.control}
                  name="designation"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Bezeichnung *</FormLabel>
                      <FormControl>
                        <Textarea placeholder="Beschreibung des Auftrags..." {...field} data-testid="textarea-designation" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="grid grid-cols-3 gap-4">
                  <FormField
                    control={form.control}
                    name="quantity"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Stückzahl *</FormLabel>
                        <FormControl>
                          <Input 
                            type="number" 
                            min="1"
                            placeholder="1" 
                            {...field}
                            onChange={(e) => field.onChange(parseInt(e.target.value) || 1)}
                            data-testid="input-quantity"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="dueDate"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Lieferdatum *</FormLabel>
                        <FormControl>
                          <Input type="date" {...field} data-testid="input-due-date" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="status"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Status</FormLabel>
                        <Select onValueChange={field.onChange} value={field.value}>
                          <FormControl>
                            <SelectTrigger data-testid="select-status">
                              <SelectValue />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="Freigabe zur Fertigung">Freigabe zur Fertigung</SelectItem>
                            <SelectItem value="In Konstruktion">In Konstruktion</SelectItem>
                            <SelectItem value="In Fertigung">In Fertigung</SelectItem>
                            <SelectItem value="Prototyp im Test">Prototyp im Test</SelectItem>
                            <SelectItem value="Bereit zur Übergabe">Bereit zur Übergabe</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <DialogFooter>
                  <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>
                    Abbrechen
                  </Button>
                  <Button type="submit" data-testid="button-save-order">
                    Auftrag speichern
                  </Button>
                </DialogFooter>
              </form>
            </Form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Search */}
      <Card>
        <CardHeader>
          <CardTitle>Aufträge durchsuchen</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="relative">
            <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Suche nach Auftragsnummer, Kunde oder E-Mail..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-8"
              data-testid="input-search-orders"
            />
          </div>
        </CardContent>
      </Card>

      {/* Orders List */}
      <div className="space-y-4">
        {filteredOrders.length === 0 ? (
          <Card>
            <CardContent className="flex items-center justify-center py-8">
              <div className="text-center">
                <FileText className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <p className="text-lg font-medium" data-testid="text-no-orders">
                  Keine Aufträge gefunden
                </p>
                <p className="text-sm text-muted-foreground">
                  {searchTerm ? "Versuchen Sie einen anderen Suchbegriff" : "Erstellen Sie Ihren ersten Auftrag"}
                </p>
              </div>
            </CardContent>
          </Card>
        ) : (
          filteredOrders.map((order) => {
            const part = parts.find(p => p.id === order.partId);
            const assignees = users.filter(u => order.assigneeIds.includes(u.id));
            const cost = calculateOrderCost(order);
            
            return (
              <Card key={order.id} className="hover-elevate" data-testid={`card-order-${order.number}`}>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-4">
                      <div>
                        <CardTitle className="text-lg" data-testid={`text-order-number-${order.number}`}>
                          {order.number}
                        </CardTitle>
                        <p className="text-sm text-muted-foreground" data-testid={`text-customer-${order.number}`}>
                          {order.customer}
                        </p>
                      </div>
                      <Select
                        value={order.status}
                        onValueChange={(value) => handleStatusChange(order.id, value)}
                      >
                        <SelectTrigger className="w-48" data-testid={`select-status-${order.number}`}>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="Freigabe zur Fertigung">Freigabe zur Fertigung</SelectItem>
                          <SelectItem value="In Konstruktion">In Konstruktion</SelectItem>
                          <SelectItem value="In Fertigung">In Fertigung</SelectItem>
                          <SelectItem value="Prototyp im Test">Prototyp im Test</SelectItem>
                          <SelectItem value="Bereit zur Übergabe">Bereit zur Übergabe</SelectItem>
                          <SelectItem value="Abgeschlossen">Abgeschlossen</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Badge className={getStatusColor(order.status)} data-testid={`badge-status-${order.number}`}>
                        {order.status}
                      </Badge>
                      {order.storageSlot && (
                        <Badge variant="outline" data-testid={`badge-storage-${order.number}`}>
                          <MapPin className="h-3 w-3 mr-1" />
                          {order.storageSlot}
                        </Badge>
                      )}
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="space-y-2">
                      <h4 className="font-medium">Auftragsdaten</h4>
                      <div className="space-y-1 text-sm">
                        <div className="flex items-center space-x-2">
                          <Package className="h-3 w-3 text-muted-foreground" />
                          <span data-testid={`text-part-${order.number}`}>
                            {part ? `${part.number} - ${part.name}` : "Platzhalter"}
                          </span>
                        </div>
                        <div className="flex items-center space-x-2">
                          <span className="text-muted-foreground">Menge:</span>
                          <span data-testid={`text-quantity-${order.number}`}>{order.quantity}x</span>
                        </div>
                        <div className="flex items-center space-x-2">
                          <Clock className="h-3 w-3 text-muted-foreground" />
                          <span data-testid={`text-due-date-${order.number}`}>
                            Fällig: {formatDate(order.dueDate)}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <h4 className="font-medium">Kontakt</h4>
                      <div className="space-y-1 text-sm">
                        <div className="flex items-center space-x-2">
                          <Mail className="h-3 w-3 text-muted-foreground" />
                          <span className="break-all" data-testid={`text-email-${order.number}`}>
                            {order.email}
                          </span>
                        </div>
                        {order.phone && (
                          <div className="flex items-center space-x-2">
                            <span className="text-muted-foreground">Tel:</span>
                            <span data-testid={`text-phone-${order.number}`}>{order.phone}</span>
                          </div>
                        )}
                        {assignees.length > 0 && (
                          <div className="flex items-center space-x-2">
                            <Users className="h-3 w-3 text-muted-foreground" />
                            <span className="text-xs" data-testid={`text-assignees-${order.number}`}>
                              {assignees.map(u => u.name).join(", ")}
                            </span>
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="space-y-2">
                      <h4 className="font-medium">Kosten</h4>
                      <div className="space-y-1 text-sm">
                        <div className="flex items-center justify-between">
                          <span className="text-muted-foreground">Geschätzt:</span>
                          <span className="font-medium" data-testid={`text-cost-${order.number}`}>
                            {formatCurrency(cost)}
                          </span>
                        </div>
                        {part && (
                          <div className="flex items-center justify-between">
                            <span className="text-muted-foreground">Material:</span>
                            <span className="text-xs" data-testid={`text-material-${order.number}`}>
                              {formatWeight(part.weightGrams * order.quantity)}
                            </span>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="mt-4 pt-4 border-t">
                    <p className="text-sm" data-testid={`text-designation-${order.number}`}>
                      {order.designation}
                    </p>
                  </div>
                </CardContent>
              </Card>
            );
          })
        )}
      </div>
    </div>
  );
}