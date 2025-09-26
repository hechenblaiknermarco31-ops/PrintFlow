import { useState, useMemo } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Search, Plus, FileText, ExternalLink, Package } from "lucide-react";
import { useAppStore } from "@/lib/store";
import { formatWeight, generateId } from "@/lib/utils";
import { insertPartSchema, type InsertPart } from "@shared/schema";
import { toast } from "sonner";

export function PartsManagement() {
  const [searchTerm, setSearchTerm] = useState("");
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  
  const { parts, addPart, getNextPartNumber } = useAppStore();

  const form = useForm<InsertPart>({
    resolver: zodResolver(insertPartSchema),
    defaultValues: {
      name: "",
      weightGrams: 0,
      fusion: undefined,
      stl: undefined,
    },
  });

  const filteredParts = useMemo(() => {
    return parts.filter(part => 
      part.number.toLowerCase().includes(searchTerm.toLowerCase()) ||
      part.name.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [parts, searchTerm]);

  const onSubmit = (data: InsertPart) => {
    // Validation: At least one file (Fusion or STL) must be selected
    if (!data.fusion && !data.stl) {
      toast.error("Mindestens eine Datei (Fusion oder STL) muss ausgewählt werden");
      return;
    }

    const newPart = {
      ...data,
      id: generateId(),
      number: getNextPartNumber(),
    };

    addPart(newPart);
    toast.success(`Bauteil ${newPart.number} erfolgreich erstellt`);
    setIsDialogOpen(false);
    form.reset();
  };

  import { acquireAccessToken } from "@/auth/msal";
import { pickFile } from "@/lib/picker";
import { STLViewer } from "@/components/three/stl-viewer";

const handleSharePointPick = async (type: 'fusion' | 'stl') => {
    try {
      const token = await acquireAccessToken();
      const file = await pickFile(token);
      const picked = {
      driveItemId: generateId(),
      name: `sample-${type}-file.${type === 'fusion' ? 'f3d' : 'stl'}`,
      size: Math.floor(Math.random() * 1000000) + 100000,
      mimeType: type === 'fusion' ? 'application/x-fusion360' : 'application/octet-stream',
      lastModifiedDateTime: new Date().toISOString(),
      webUrl: `https://company.sharepoint.com/file-${generateId()}`,
    };

    form.setValue(type, mockFile);
    toast.success(`${type.toUpperCase()}-Datei ausgewählt: ${mockFile.name}`);
  };

  return (
    <div className="space-y-6" data-testid="parts-management">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Bauteile</h2>
          <p className="text-muted-foreground">
            Verwalten Sie Ihre 3D-Druckbauteile und deren Dateien
          </p>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button data-testid="button-add-part">
              <Plus className="h-4 w-4 mr-2" />
              Bauteil hinzufügen
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>Neues Bauteil erstellen</DialogTitle>
              <DialogDescription>
                Erstellen Sie ein neues Bauteil mit den erforderlichen Dateien und Spezifikationen.
              </DialogDescription>
            </DialogHeader>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                <FormField
                  control={form.control}
                  name="name"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Name *</FormLabel>
                      <FormControl>
                        <Input placeholder="Bauteilname eingeben..." {...field} data-testid="input-part-name" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="weightGrams"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Gewicht (g) *</FormLabel>
                      <FormControl>
                        <Input 
                          type="number" 
                          placeholder="Gewicht in Gramm..." 
                          {...field}
                          onChange={(e) => field.onChange(parseFloat(e.target.value) || 0)}
                          data-testid="input-part-weight"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Fusion-Datei</Label>
                    <Button
                      type="button"
                      variant="outline"
                      className="w-full justify-start"
                      onClick={() => handleSharePointPick('fusion')}
                      data-testid="button-fusion-picker"
                    >
                      <FileText className="h-4 w-4 mr-2" />
                      Aus SharePoint wählen
                    </Button>
                    {form.watch('fusion') && (
                      <div className="p-2 border rounded text-sm">
                        <div className="flex items-center justify-between">
                          <span className="font-medium" data-testid="text-fusion-filename">
                            {form.watch('fusion')?.name}
                          </span>
                          <a 
                            href={form.watch('fusion')?.webUrl} 
                            target="_blank" 
                            rel="noopener noreferrer"
                            className="text-blue-600 hover:text-blue-800"
                            data-testid="link-fusion-file"
                          >
                            <ExternalLink className="h-3 w-3" />
                          </a>
                        </div>
                        <p className="text-xs text-muted-foreground">
                          {(form.watch('fusion')?.size || 0 / 1024 / 1024).toFixed(1)} MB
                        </p>
                      </div>
                    )}
                  </div>

                  <div className="space-y-2">
                    <Label>STL-Datei</Label>
                    <Button
                      type="button"
                      variant="outline"
                      className="w-full justify-start"
                      onClick={() => handleSharePointPick('stl')}
                      data-testid="button-stl-picker"
                    >
                      <FileText className="h-4 w-4 mr-2" />
                      Aus SharePoint wählen
                    </Button>
                    {form.watch('stl') && (
                      <div className="p-2 border rounded text-sm">
                        <div className="flex items-center justify-between">
                          <span className="font-medium" data-testid="text-stl-filename">
                            {form.watch('stl')?.name}
                          </span>
                          <a 
                            href={form.watch('stl')?.webUrl} 
                            target="_blank" 
                            rel="noopener noreferrer"
                            className="text-blue-600 hover:text-blue-800"
                            data-testid="link-stl-file"
                          >
                            <ExternalLink className="h-3 w-3" />
                          </a>
                        </div>
                        <p className="text-xs text-muted-foreground">
                          {((form.watch('stl')?.size || 0) / 1024 / 1024).toFixed(1)} MB
                        </p>
                      </div>
                    )}
                  </div>
                </div>

                <div className="bg-muted/50 p-3 rounded-lg">
                  <p className="text-sm text-muted-foreground">
                    <strong>Hinweis:</strong> Mindestens eine Datei (Fusion oder STL) muss ausgewählt werden. 
                    Idealerweise sollten beide Dateien vorhanden sein.
                  </p>
                </div>

                <DialogFooter>
                  <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>
                    Abbrechen
                  </Button>
                  <Button type="submit" data-testid="button-save-part">
                    Bauteil speichern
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
          <CardTitle>Bauteile durchsuchen</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="relative">
            <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Suche nach Bauteilnummer oder Name..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-8"
              data-testid="input-search-parts"
            />
          </div>
        </CardContent>
      </Card>

      {/* Parts List */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredParts.length === 0 ? (
          <Card className="col-span-full">
            <CardContent className="flex items-center justify-center py-8">
              <div className="text-center">
                <Package className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <p className="text-lg font-medium" data-testid="text-no-parts">
                  Keine Bauteile gefunden
                </p>
                <p className="text-sm text-muted-foreground">
                  {searchTerm ? "Versuchen Sie einen anderen Suchbegriff" : "Erstellen Sie Ihr erstes Bauteil"}
                </p>
              </div>
            </CardContent>
          </Card>
        ) : (
          filteredParts.map((part) => (
            <Card key={part.id} className="hover-elevate" data-testid={`card-part-${part.number}`}>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="text-lg" data-testid={`text-part-name-${part.number}`}>
                    {part.name}
                  </CardTitle>
                  <Badge variant="outline" data-testid={`badge-part-number-${part.number}`}>
                    {part.number}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">Gewicht:</span>
                    <span className="font-medium" data-testid={`text-part-weight-${part.number}`}>
                      {formatWeight(part.weightGrams)}
                    </span>
                  </div>

                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-muted-foreground">Dateien:</span>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {part.fusion && (
                        <Badge variant="secondary" className="text-xs" data-testid={`badge-fusion-${part.number}`}>
                          <FileText className="h-3 w-3 mr-1" />
                          Fusion
                        </Badge>
                      )}
                      {part.stl && (
                        <Badge variant="secondary" className="text-xs" data-testid={`badge-stl-${part.number}`}>
                          <FileText className="h-3 w-3 mr-1" />
                          STL
                        </Badge>
                      )}
                    </div>
                  </div>

                  {part.stl && (
                    <div className="pt-2 border-t">
                      <Button variant="outline" size="sm" className="w-full" data-testid={`button-view-3d-${part.number}`}>
                        <Package className="h-4 w-4 mr-2" />
                        3D-Vorschau anzeigen
                      </Button>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}