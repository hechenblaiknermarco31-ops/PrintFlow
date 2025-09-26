import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Input } from "@/components/ui/input";
import { Search, Package, FileText, Users, Settings, Printer } from "lucide-react";
import { useAppStore } from "@/lib/store";
import { formatCurrency, formatWeight, formatDate, getStatusColor } from "@/lib/utils";
import { useMemo, useState } from "react";

export function Dashboard() {
  const [searchTerm, setSearchTerm] = useState("");
  const {
    orders,
    parts,
    printers,
    material,
    users,
    getTotalMaterialGrams,
    getAvailableMaterialGrams,
    getReservedMaterialGrams,
    getMaterialPricePerGram,
    getNextFreeStorageSlot,
  } = useAppStore();

  const stats = useMemo(() => {
    const totalGrams = getTotalMaterialGrams();
    const availableGrams = getAvailableMaterialGrams();
    const reservedGrams = getReservedMaterialGrams();
    const pricePerGram = getMaterialPricePerGram();
    const materialValue = availableGrams * pricePerGram;
    
    const openOrders = orders.filter(o => o.status !== 'Abgeschlossen');
    const freeSlots = Array.from({ length: 50 }, (_, i) => `B${String(i + 1).padStart(3, '0')}`)
      .filter(slot => !orders.some(o => o.storageSlot === slot && o.status !== 'Abgeschlossen'));

    return {
      totalGrams,
      availableGrams,
      reservedGrams,
      materialValue,
      openOrders: openOrders.length,
      freeSlots: freeSlots.length,
    };
  }, [orders, getTotalMaterialGrams, getAvailableMaterialGrams, getReservedMaterialGrams, getMaterialPricePerGram]);

  const filteredOrders = useMemo(() => {
    return orders
      .filter(order => 
        order.number.toLowerCase().includes(searchTerm.toLowerCase()) ||
        order.customer.toLowerCase().includes(searchTerm.toLowerCase()) ||
        order.email.toLowerCase().includes(searchTerm.toLowerCase())
      )
      .sort((a, b) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime())
      .slice(0, 10);
  }, [orders, searchTerm]);

  const printersByStatus = useMemo(() => {
    return printers.reduce((acc, printer) => {
      acc[printer.status] = (acc[printer.status] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);
  }, [printers]);

  return (
    <div className="space-y-6" data-testid="dashboard">
      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card data-testid="card-material-available">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">PA12 Verfügbar</CardTitle>
            <Package className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold" data-testid="text-available-material">
              {formatWeight(stats.availableGrams)}
            </div>
            <p className="text-xs text-muted-foreground">
              {formatCurrency(stats.materialValue)} Wert
            </p>
            <Progress 
              value={(stats.availableGrams / stats.totalGrams) * 100} 
              className="mt-2"
              data-testid="progress-material"
            />
          </CardContent>
        </Card>

        <Card data-testid="card-material-reserved">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">PA12 Reserviert</CardTitle>
            <FileText className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold" data-testid="text-reserved-material">
              {formatWeight(stats.reservedGrams)}
            </div>
            <p className="text-xs text-muted-foreground">
              von {formatWeight(stats.totalGrams)} Gesamt
            </p>
          </CardContent>
        </Card>

        <Card data-testid="card-open-orders">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Offene Aufträge</CardTitle>
            <FileText className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold" data-testid="text-open-orders">
              {stats.openOrders}
            </div>
            <p className="text-xs text-muted-foreground">
              von {orders.length} Gesamt
            </p>
          </CardContent>
        </Card>

        <Card data-testid="card-free-slots">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Freie Lagerplätze</CardTitle>
            <Package className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold" data-testid="text-free-slots">
              {stats.freeSlots}
            </div>
            <p className="text-xs text-muted-foreground">
              von 50 Gesamt
            </p>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Orders List */}
        <Card data-testid="card-orders-list">
          <CardHeader>
            <CardTitle>Aktuelle Aufträge</CardTitle>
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
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {filteredOrders.length === 0 ? (
                <p className="text-sm text-muted-foreground text-center py-4" data-testid="text-no-orders">
                  Keine Aufträge gefunden
                </p>
              ) : (
                filteredOrders.map((order) => {
                  const part = parts.find(p => p.id === order.partId);
                  return (
                    <div 
                      key={order.id} 
                      className="flex items-center justify-between p-3 border rounded-lg hover-elevate"
                      data-testid={`order-${order.number}`}
                    >
                      <div className="space-y-1">
                        <div className="flex items-center space-x-2">
                          <span className="font-mono text-sm font-medium" data-testid={`text-order-number-${order.number}`}>
                            {order.number}
                          </span>
                          <Badge className={getStatusColor(order.status)} data-testid={`badge-status-${order.number}`}>
                            {order.status}
                          </Badge>
                        </div>
                        <p className="text-sm text-muted-foreground" data-testid={`text-customer-${order.number}`}>
                          {order.customer} - {order.designation}
                        </p>
                        <p className="text-xs text-muted-foreground" data-testid={`text-due-date-${order.number}`}>
                          Fällig: {formatDate(order.dueDate)}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-sm font-medium" data-testid={`text-quantity-${order.number}`}>
                          {order.quantity}x
                        </p>
                        {order.storageSlot && (
                          <Badge variant="outline" data-testid={`badge-storage-${order.number}`}>
                            {order.storageSlot}
                          </Badge>
                        )}
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </CardContent>
        </Card>

        {/* Printer Status Board */}
        <Card data-testid="card-printer-status">
          <CardHeader>
            <CardTitle>Druckerstatus</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {/* Status Summary */}
              <div className="grid grid-cols-2 gap-4">
                <div className="text-center">
                  <div className="text-2xl font-bold text-green-600" data-testid="text-available-printers">
                    {printersByStatus['verfügbar'] || 0}
                  </div>
                  <p className="text-xs text-muted-foreground">Verfügbar</p>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-orange-600" data-testid="text-printing-printers">
                    {printersByStatus['druckt'] || 0}
                  </div>
                  <p className="text-xs text-muted-foreground">Druckt</p>
                </div>
              </div>

              {/* Individual Printers */}
              <div className="space-y-2">
                {printers.length === 0 ? (
                  <p className="text-sm text-muted-foreground text-center py-4" data-testid="text-no-printers">
                    Keine Drucker konfiguriert
                  </p>
                ) : (
                  printers.map((printer) => (
                    <div 
                      key={printer.id} 
                      className="flex items-center justify-between p-2 border rounded hover-elevate"
                      data-testid={`printer-${printer.id}`}
                    >
                      <div className="flex items-center space-x-2">
                        <Printer className="h-4 w-4 text-muted-foreground" />
                        <span className="text-sm font-medium" data-testid={`text-printer-name-${printer.id}`}>
                          {printer.name}
                        </span>
                      </div>
                      <Badge className={getStatusColor(printer.status)} data-testid={`badge-printer-status-${printer.id}`}>
                        {printer.status}
                      </Badge>
                    </div>
                  ))
                )}
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}