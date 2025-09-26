import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Settings as SettingsIcon, Package, Printer as PrinterIcon, Cloud, Download, Upload, Trash2, Plus, Edit } from "lucide-react";
import { useAppStore } from "@/lib/store";
import { formatCurrency, formatWeight, generateId, getStatusColor } from "@/lib/utils";
import { materialSchema, insertPrinterSchema, costsSchema, settingsSchema, type Material, type InsertPrinter, type Costs, type Settings, type Printer } from "@shared/schema";
import { toast } from "sonner";

export function SettingsComponent() {
  const [activeTab, setActiveTab] = useState("material");
  const [editingPrinter, setEditingPrinter] = useState<Printer | null>(null);
  
  const { 
    material, 
    updateMaterial,
    printers,
    addPrinter,
    updatePrinter,
    deletePrinter,
    costs,
    updateCosts,
    settings,
    updateSettings,
    exportData,
    importData,
    getTotalMaterialGrams,
    getMaterialPricePerGram
  } = useAppStore();

  // Material form
  const materialForm = useForm<Material>({
    resolver: zodResolver(materialSchema),
    defaultValues: material,
  });

  // Printer form
  const printerForm = useForm<InsertPrinter>({
    resolver: zodResolver(insertPrinterSchema),
    defaultValues: {
      name: "",
      costPerMinEUR: 0,
      status: "verfügbar",
    },
  });

  // Costs form
  const costsForm = useForm<Costs>({
    resolver: zodResolver(costsSchema),
    defaultValues: costs,
  });

  // Settings form
  const settingsForm = useForm<Settings>({
    resolver: zodResolver(settingsSchema),
    defaultValues: settings,
  });

  const onMaterialSubmit = (data: Material) => {
    updateMaterial(data);
    toast.success("Materialeinstellungen gespeichert");
  };

  const onPrinterSubmit = (data: InsertPrinter) => {
    if (editingPrinter) {
      updatePrinter(editingPrinter.id, data);
      toast.success("Drucker aktualisiert");
      setEditingPrinter(null);
    } else {
      const newPrinter: Printer = {
        ...data,
        id: generateId(),
      };
      addPrinter(newPrinter);
      toast.success("Drucker hinzugefügt");
    }
    printerForm.reset();
  };

  const onCostsSubmit = (data: Costs) => {
    updateCosts(data);
    toast.success("Kosteneinstellungen gespeichert");
  };

  const onSettingsSubmit = (data: Settings) => {
    updateSettings(data);
    toast.success("SharePoint-Einstellungen gespeichert");
  };

  const handleEditPrinter = (printer: Printer) => {
    setEditingPrinter(printer);
    printerForm.setValue("name", printer.name);
    printerForm.setValue("costPerMinEUR", printer.costPerMinEUR);
    printerForm.setValue("status", printer.status);
  };

  const handleDeletePrinter = (printer: Printer) => {
    deletePrinter(printer.id);
    toast.success("Drucker gelöscht");
  };

  const handleExport = () => {
    const data = exportData();
    const blob = new Blob([data], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `3d-print-backup-${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    toast.success("Daten exportiert");
  };

  const handleImport = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        try {
          const data = e.target?.result as string;
          importData(data);
          toast.success("Daten erfolgreich importiert");
        } catch (error) {
          toast.error("Fehler beim Importieren der Daten");
        }
      };
      reader.readAsText(file);
    }
  };

  return (
    <div className="space-y-6" data-testid="settings">
      <div>
        <h2 className="text-2xl font-bold tracking-tight">Einstellungen</h2>
        <p className="text-muted-foreground">
          Konfigurieren Sie Material, Drucker, Kosten und SharePoint-Integration
        </p>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="material" data-testid="tab-material">
            <Package className="h-4 w-4 mr-2" />
            Material
          </TabsTrigger>
          <TabsTrigger value="printers" data-testid="tab-printers">
            <PrinterIcon className="h-4 w-4 mr-2" />
            Drucker
          </TabsTrigger>
          <TabsTrigger value="costs" data-testid="tab-costs">
            <SettingsIcon className="h-4 w-4 mr-2" />
            Kosten
          </TabsTrigger>
          <TabsTrigger value="sharepoint" data-testid="tab-sharepoint">
            <Cloud className="h-4 w-4 mr-2" />
            SharePoint
          </TabsTrigger>
          <TabsTrigger value="backup" data-testid="tab-backup">
            <Download className="h-4 w-4 mr-2" />
            Backup
          </TabsTrigger>
        </TabsList>

        {/* Material Settings */}
        <TabsContent value="material" className="space-y-6">
          <Card data-testid="card-material-settings">
            <CardHeader>
              <CardTitle>PA12 Material-Konfiguration</CardTitle>
            </CardHeader>
            <CardContent>
              <Form {...materialForm}>
                <form onSubmit={materialForm.handleSubmit(onMaterialSubmit)} className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <FormField
                      control={materialForm.control}
                      name="pa12.totalKg"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Gesamtmenge (kg)</FormLabel>
                          <FormControl>
                            <Input 
                              type="number" 
                              step="0.1"
                              placeholder="10.0" 
                              {...field}
                              onChange={(e) => field.onChange(parseFloat(e.target.value) || 0)}
                              data-testid="input-material-kg"
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={materialForm.control}
                      name="pa12.packagePriceEUR"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Gesamtpreis (€)</FormLabel>
                          <FormControl>
                            <Input 
                              type="number" 
                              step="0.01"
                              placeholder="450.00" 
                              {...field}
                              onChange={(e) => field.onChange(parseFloat(e.target.value) || 0)}
                              data-testid="input-material-price"
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>

                  <div className="grid grid-cols-3 gap-4 p-4 bg-muted/50 rounded-lg">
                    <div className="text-center">
                      <div className="text-2xl font-bold" data-testid="text-total-grams">
                        {formatWeight(getTotalMaterialGrams())}
                      </div>
                      <p className="text-sm text-muted-foreground">Gesamt</p>
                    </div>
                    <div className="text-center">
                      <div className="text-2xl font-bold" data-testid="text-price-per-gram">
                        {formatCurrency(getMaterialPricePerGram())}
                      </div>
                      <p className="text-sm text-muted-foreground">€/g</p>
                    </div>
                    <div className="text-center">
                      <div className="text-2xl font-bold" data-testid="text-material-value">
                        {formatCurrency(material.pa12.packagePriceEUR)}
                      </div>
                      <p className="text-sm text-muted-foreground">Gesamtwert</p>
                    </div>
                  </div>

                  <Button type="submit" data-testid="button-save-material">
                    Materialeinstellungen speichern
                  </Button>
                </form>
              </Form>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Printer Settings */}
        <TabsContent value="printers" className="space-y-6">
          <Card data-testid="card-printer-form">
            <CardHeader>
              <CardTitle>
                {editingPrinter ? "Drucker bearbeiten" : "Neuen Drucker hinzufügen"}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <Form {...printerForm}>
                <form onSubmit={printerForm.handleSubmit(onPrinterSubmit)} className="space-y-4">
                  <div className="grid grid-cols-3 gap-4">
                    <FormField
                      control={printerForm.control}
                      name="name"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Druckername</FormLabel>
                          <FormControl>
                            <Input placeholder="Prusa i3 MK3S..." {...field} data-testid="input-printer-name" />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={printerForm.control}
                      name="costPerMinEUR"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Kosten pro Minute (€)</FormLabel>
                          <FormControl>
                            <Input 
                              type="number" 
                              step="0.01"
                              placeholder="0.15" 
                              {...field}
                              onChange={(e) => field.onChange(parseFloat(e.target.value) || 0)}
                              data-testid="input-printer-cost"
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={printerForm.control}
                      name="status"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Status</FormLabel>
                          <Select onValueChange={field.onChange} value={field.value}>
                            <FormControl>
                              <SelectTrigger data-testid="select-printer-status">
                                <SelectValue />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              <SelectItem value="verfügbar">Verfügbar</SelectItem>
                              <SelectItem value="druckt">Druckt</SelectItem>
                              <SelectItem value="vorbereiten">Vorbereiten</SelectItem>
                              <SelectItem value="wartung">Wartung</SelectItem>
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>

                  <div className="flex space-x-2">
                    <Button type="submit" data-testid="button-save-printer">
                      {editingPrinter ? "Aktualisieren" : "Hinzufügen"}
                    </Button>
                    {editingPrinter && (
                      <Button 
                        type="button" 
                        variant="outline" 
                        onClick={() => {
                          setEditingPrinter(null);
                          printerForm.reset();
                        }}
                        data-testid="button-cancel-edit"
                      >
                        Abbrechen
                      </Button>
                    )}
                  </div>
                </form>
              </Form>
            </CardContent>
          </Card>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {printers.map((printer) => (
              <Card key={printer.id} className="hover-elevate" data-testid={`card-printer-${printer.id}`}>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-lg" data-testid={`text-printer-name-${printer.id}`}>
                      {printer.name}
                    </CardTitle>
                    <Badge className={getStatusColor(printer.status)} data-testid={`badge-printer-status-${printer.id}`}>
                      {printer.status}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-muted-foreground">Kosten/Min:</span>
                      <span className="font-medium" data-testid={`text-printer-cost-${printer.id}`}>
                        {formatCurrency(printer.costPerMinEUR)}
                      </span>
                    </div>

                    <div className="flex space-x-2 pt-2">
                      <Button 
                        variant="outline" 
                        size="sm"
                        onClick={() => handleEditPrinter(printer)}
                        data-testid={`button-edit-printer-${printer.id}`}
                      >
                        <Edit className="h-3 w-3 mr-1" />
                        Bearbeiten
                      </Button>
                      <Button 
                        variant="outline" 
                        size="sm"
                        onClick={() => handleDeletePrinter(printer)}
                        data-testid={`button-delete-printer-${printer.id}`}
                      >
                        <Trash2 className="h-3 w-3 mr-1" />
                        Löschen
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        {/* Costs Settings */}
        <TabsContent value="costs" className="space-y-6">
          <Card data-testid="card-costs-settings">
            <CardHeader>
              <CardTitle>Kostenparameter</CardTitle>
            </CardHeader>
            <CardContent>
              <Form {...costsForm}>
                <form onSubmit={costsForm.handleSubmit(onCostsSubmit)} className="space-y-4">
                  <div className="grid grid-cols-3 gap-4">
                    <FormField
                      control={costsForm.control}
                      name="electricityEURperKWh"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Strompreis (€/kWh)</FormLabel>
                          <FormControl>
                            <Input 
                              type="number" 
                              step="0.001"
                              placeholder="0.35" 
                              {...field}
                              onChange={(e) => field.onChange(parseFloat(e.target.value) || undefined)}
                              data-testid="input-electricity-cost"
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={costsForm.control}
                      name="machineEURperHour"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Maschinenstundensatz (€/h)</FormLabel>
                          <FormControl>
                            <Input 
                              type="number" 
                              step="0.01"
                              placeholder="25.00" 
                              {...field}
                              onChange={(e) => field.onChange(parseFloat(e.target.value) || undefined)}
                              data-testid="input-machine-cost"
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={costsForm.control}
                      name="laborEURperHour"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Arbeitsstundensatz (€/h)</FormLabel>
                          <FormControl>
                            <Input 
                              type="number" 
                              step="0.01"
                              placeholder="45.00" 
                              {...field}
                              onChange={(e) => field.onChange(parseFloat(e.target.value) || undefined)}
                              data-testid="input-labor-cost"
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>

                  <Button type="submit" data-testid="button-save-costs">
                    Kosteneinstellungen speichern
                  </Button>
                </form>
              </Form>
            </CardContent>
          </Card>
        </TabsContent>

        {/* SharePoint Settings */}
        <TabsContent value="sharepoint" className="space-y-6">
          <Card data-testid="card-sharepoint-settings">
            <CardHeader>
              <CardTitle>SharePoint/OneDrive Konfiguration</CardTitle>
            </CardHeader>
            <CardContent>
              <Form {...settingsForm}>
                <form onSubmit={settingsForm.handleSubmit(onSettingsSubmit)} className="space-y-4">
                  <FormField
                    control={settingsForm.control}
                    name="azureClientId"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Azure AD Client ID</FormLabel>
                        <FormControl>
                          <Input 
                            placeholder="12345678-1234-1234-1234-123456789abc" 
                            {...field}
                            data-testid="input-azure-client-id"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <div className="grid grid-cols-2 gap-4">
                    <FormField
                      control={settingsForm.control}
                      name="defaultSite"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Standard SharePoint Site (optional)</FormLabel>
                          <FormControl>
                            <Input 
                              placeholder="company.sharepoint.com/sites/..." 
                              {...field}
                              data-testid="input-default-site"
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={settingsForm.control}
                      name="defaultDrive"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Standard Drive ID (optional)</FormLabel>
                          <FormControl>
                            <Input 
                              placeholder="b!abc123..." 
                              {...field}
                              data-testid="input-default-drive"
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>

                  <div className="bg-muted/50 p-4 rounded-lg">
                    <p className="text-sm text-muted-foreground">
                      <strong>Hinweis:</strong> Die Azure AD Client ID ist erforderlich für die SharePoint-Integration. 
                      Site und Drive sind optional und werden als Standard-Ziele für den File Picker verwendet.
                    </p>
                  </div>

                  <Button type="submit" data-testid="button-save-sharepoint">
                    SharePoint-Einstellungen speichern
                  </Button>
                </form>
              </Form>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Backup Settings */}
        <TabsContent value="backup" className="space-y-6">
          <Card data-testid="card-backup-settings">
            <CardHeader>
              <CardTitle>Datensicherung und -wiederherstellung</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex space-x-4">
                  <Button 
                    onClick={handleExport}
                    data-testid="button-export-data"
                  >
                    <Download className="h-4 w-4 mr-2" />
                    Daten exportieren
                  </Button>
                  
                  <div className="relative">
                    <input
                      type="file"
                      accept=".json"
                      onChange={handleImport}
                      className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                      data-testid="input-import-file"
                    />
                    <Button variant="outline">
                      <Upload className="h-4 w-4 mr-2" />
                      Daten importieren
                    </Button>
                  </div>
                </div>

                <div className="bg-muted/50 p-4 rounded-lg">
                  <h4 className="font-medium mb-2">Exportierte Daten umfassen:</h4>
                  <ul className="text-sm text-muted-foreground space-y-1">
                    <li>• Alle Benutzer und deren Rollen</li>
                    <li>• Bauteile mit SharePoint-Referenzen</li>
                    <li>• Aufträge und deren Status</li>
                    <li>• Drucker-Konfigurationen</li>
                    <li>• Material- und Kosteneinstellungen</li>
                    <li>• SharePoint-Konfiguration</li>
                  </ul>
                </div>

                <div className="bg-destructive/10 p-4 rounded-lg border border-destructive/20">
                  <p className="text-sm text-destructive">
                    <strong>Warnung:</strong> Beim Import werden alle vorhandenen Daten überschrieben. 
                    Erstellen Sie vor dem Import ein Backup Ihrer aktuellen Daten.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}