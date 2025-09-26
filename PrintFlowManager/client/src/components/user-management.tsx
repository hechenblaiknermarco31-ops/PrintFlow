import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Plus, Users, Edit, Trash2 } from "lucide-react";
import { useAppStore } from "@/lib/store";
import { generateId } from "@/lib/utils";
import { insertUserSchema, type InsertUser, type User } from "@shared/schema";
import { toast } from "sonner";

export function UserManagement() {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);
  
  const { users, currentUser, addUser, updateUser, deleteUser, setCurrentUser } = useAppStore();

  const form = useForm<InsertUser>({
    resolver: zodResolver(insertUserSchema),
    defaultValues: {
      name: "",
      email: "",
      role: "Extern",
    },
  });

  const onSubmit = (data: InsertUser) => {
    if (editingUser) {
      updateUser(editingUser.id, data);
      toast.success("Benutzer erfolgreich aktualisiert");
    } else {
      const newUser: User = {
        ...data,
        id: generateId(),
      };
      addUser(newUser);
      toast.success("Benutzer erfolgreich erstellt");
    }
    
    setIsDialogOpen(false);
    setEditingUser(null);
    form.reset();
  };

  const handleEdit = (user: User) => {
    setEditingUser(user);
    form.setValue("name", user.name);
    form.setValue("email", user.email);
    form.setValue("role", user.role);
    setIsDialogOpen(true);
  };

  const handleDelete = (user: User) => {
    if (currentUser?.id === user.id) {
      toast.error("Sie können sich nicht selbst löschen");
      return;
    }
    
    deleteUser(user.id);
    toast.success("Benutzer erfolgreich gelöscht");
  };

  const getRoleColor = (role: string) => {
    const colors = {
      Admin: "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300",
      Planung: "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300",
      Produktion: "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300",
      Extern: "bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-300",
    };
    return colors[role as keyof typeof colors] || colors.Extern;
  };

  return (
    <div className="space-y-6" data-testid="user-management">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Benutzer</h2>
          <p className="text-muted-foreground">
            Verwalten Sie Benutzer und deren Rollen im System
          </p>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={(open) => {
          setIsDialogOpen(open);
          if (!open) {
            setEditingUser(null);
            form.reset();
          }
        }}>
          <DialogTrigger asChild>
            <Button data-testid="button-add-user">
              <Plus className="h-4 w-4 mr-2" />
              Benutzer hinzufügen
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>
                {editingUser ? "Benutzer bearbeiten" : "Neuen Benutzer erstellen"}
              </DialogTitle>
              <DialogDescription>
                {editingUser 
                  ? "Bearbeiten Sie die Benutzerdaten und Rolle." 
                  : "Erstellen Sie einen neuen Benutzer mit entsprechender Rolle."
                }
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
                        <Input placeholder="Vollständiger Name..." {...field} data-testid="input-user-name" />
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
                        <Input type="email" placeholder="E-Mail-Adresse..." {...field} data-testid="input-user-email" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="role"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Rolle *</FormLabel>
                      <Select onValueChange={field.onChange} value={field.value}>
                        <FormControl>
                          <SelectTrigger data-testid="select-user-role">
                            <SelectValue placeholder="Rolle auswählen..." />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="Admin">Admin (Vollzugriff)</SelectItem>
                          <SelectItem value="Planung">Planung (Teile, Aufträge, Einstellungen)</SelectItem>
                          <SelectItem value="Produktion">Produktion (Status und Zeiten pflegen)</SelectItem>
                          <SelectItem value="Extern">Extern (Nur Lesen)</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <DialogFooter>
                  <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>
                    Abbrechen
                  </Button>
                  <Button type="submit" data-testid="button-save-user">
                    {editingUser ? "Aktualisieren" : "Erstellen"}
                  </Button>
                </DialogFooter>
              </form>
            </Form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Current User Selection */}
      <Card data-testid="card-current-user">
        <CardHeader>
          <CardTitle>Aktiver Benutzer</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center space-x-4">
            <Select
              value={currentUser?.id || ""}
              onValueChange={(userId) => {
                const user = users.find(u => u.id === userId);
                setCurrentUser(user || null);
                if (user) {
                  toast.success(`Angemeldet als ${user.name}`);
                }
              }}
            >
              <SelectTrigger className="w-64" data-testid="select-current-user">
                <SelectValue placeholder="Benutzer auswählen..." />
              </SelectTrigger>
              <SelectContent>
                {users.map((user) => (
                  <SelectItem key={user.id} value={user.id}>
                    {user.name} ({user.role})
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {currentUser && (
              <Badge className={getRoleColor(currentUser.role)} data-testid="badge-current-user-role">
                {currentUser.role}
              </Badge>
            )}
          </div>
          <p className="text-sm text-muted-foreground mt-2">
            Der aktive Benutzer bestimmt die verfügbaren Funktionen und Berechtigungen.
          </p>
        </CardContent>
      </Card>

      {/* Users List */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {users.length === 0 ? (
          <Card className="col-span-full">
            <CardContent className="flex items-center justify-center py-8">
              <div className="text-center">
                <Users className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <p className="text-lg font-medium" data-testid="text-no-users">
                  Keine Benutzer vorhanden
                </p>
                <p className="text-sm text-muted-foreground">
                  Erstellen Sie den ersten Benutzer
                </p>
              </div>
            </CardContent>
          </Card>
        ) : (
          users.map((user) => (
            <Card key={user.id} className="hover-elevate" data-testid={`card-user-${user.id}`}>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="text-lg" data-testid={`text-user-name-${user.id}`}>
                    {user.name}
                  </CardTitle>
                  <Badge className={getRoleColor(user.role)} data-testid={`badge-user-role-${user.id}`}>
                    {user.role}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">E-Mail:</span>
                    <span className="text-sm break-all" data-testid={`text-user-email-${user.id}`}>
                      {user.email}
                    </span>
                  </div>

                  {currentUser?.id === user.id && (
                    <Badge variant="outline" className="w-full justify-center" data-testid={`badge-active-user-${user.id}`}>
                      Aktiver Benutzer
                    </Badge>
                  )}

                  <div className="flex space-x-2 pt-2">
                    <Button 
                      variant="outline" 
                      size="sm"
                      onClick={() => handleEdit(user)}
                      data-testid={`button-edit-user-${user.id}`}
                    >
                      <Edit className="h-3 w-3 mr-1" />
                      Bearbeiten
                    </Button>
                    <Button 
                      variant="outline" 
                      size="sm"
                      onClick={() => handleDelete(user)}
                      disabled={currentUser?.id === user.id}
                      data-testid={`button-delete-user-${user.id}`}
                    >
                      <Trash2 className="h-3 w-3 mr-1" />
                      Löschen
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}