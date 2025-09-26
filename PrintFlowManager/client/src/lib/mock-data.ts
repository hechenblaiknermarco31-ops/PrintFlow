import { useAppStore } from "./store";
import { generateId } from "./utils";
import type { User, Part, Order, Printer } from "@shared/schema";

export function initializeMockData() {
  const store = useAppStore.getState();
  
  // Skip if data already exists
  if (store.users.length > 0) return;

  // Mock users
  const mockUsers: User[] = [
    {
      id: generateId(),
      name: "Max Mustermann",
      email: "max.mustermann@company.com",
      role: "Admin",
    },
    {
      id: generateId(),
      name: "Anna Schmidt",
      email: "anna.schmidt@company.com",
      role: "Planung",
    },
    {
      id: generateId(),
      name: "Hans Weber",
      email: "hans.weber@company.com",
      role: "Produktion",
    },
  ];

  // Mock printers
  const mockPrinters: Printer[] = [
    {
      id: generateId(),
      name: "Prusa i3 MK3S+",
      costPerMinEUR: 0.12,
      status: "verfügbar",
    },
    {
      id: generateId(),
      name: "Ultimaker S3",
      costPerMinEUR: 0.15,
      status: "druckt",
    },
    {
      id: generateId(),
      name: "Formlabs Form 3",
      costPerMinEUR: 0.25,
      status: "wartung",
    },
  ];

  // Mock parts
  const mockParts: Part[] = [
    {
      id: generateId(),
      number: "P-0001",
      name: "Zahnrad 20Z M1",
      weightGrams: 25,
      fusion: {
        driveItemId: generateId(),
        name: "zahnrad-20z-m1.f3d",
        size: 2457600,
        mimeType: "application/x-fusion360",
        lastModifiedDateTime: "2024-09-20T10:30:00Z",
        webUrl: "https://company.sharepoint.com/file1",
      },
      stl: {
        driveItemId: generateId(),
        name: "zahnrad-20z-m1.stl",
        size: 584352,
        mimeType: "application/octet-stream",
        lastModifiedDateTime: "2024-09-20T10:35:00Z",
        webUrl: "https://company.sharepoint.com/file2",
      },
    },
    {
      id: generateId(),
      number: "P-0002",
      name: "Gehäuse Elektronik",
      weightGrams: 145,
      fusion: {
        driveItemId: generateId(),
        name: "gehaeuse-elektronik.f3d",
        size: 5242880,
        mimeType: "application/x-fusion360",
        lastModifiedDateTime: "2024-09-22T14:15:00Z",
        webUrl: "https://company.sharepoint.com/file3",
      },
      stl: {
        driveItemId: generateId(),
        name: "gehaeuse-elektronik.stl",
        size: 1248576,
        mimeType: "application/octet-stream",
        lastModifiedDateTime: "2024-09-22T14:20:00Z",
        webUrl: "https://company.sharepoint.com/file4",
      },
    },
    {
      id: generateId(),
      number: "P-0003",
      name: "Halterung Sensor",
      weightGrams: 18,
      stl: {
        driveItemId: generateId(),
        name: "halterung-sensor.stl",
        size: 342016,
        mimeType: "application/octet-stream",
        lastModifiedDateTime: "2024-09-23T09:45:00Z",
        webUrl: "https://company.sharepoint.com/file5",
      },
    },
  ];

  // Mock orders
  const mockOrders: Order[] = [
    {
      id: generateId(),
      number: "ORD-0001",
      createdAt: "2024-09-20T08:00:00Z",
      partId: mockParts[0].id,
      customer: "Maschinenbau GmbH",
      department: "Entwicklung",
      phone: "+49 89 12345678",
      email: "entwicklung@maschinenbau.de",
      designation: "Prototyp für neue Getriebe-Serie",
      quantity: 5,
      dueDate: "2024-10-15",
      assigneeIds: [mockUsers[1].id],
      status: "In Fertigung",
      printerId: mockPrinters[1].id,
      printMinutes: 120,
      storageSlot: "B001",
      labor: {
        konstruktionMin: 30,
        vorarbeitMin: 15,
        nacharbeitMin: 20,
      },
    },
    {
      id: generateId(),
      number: "ORD-0002",
      createdAt: "2024-09-21T10:30:00Z",
      partId: mockParts[1].id,
      customer: "ElektroTech AG",
      email: "bestellung@elektrotech.com",
      designation: "Schutzgehäuse für Outdoor-Sensoren",
      quantity: 2,
      dueDate: "2024-10-05",
      assigneeIds: [mockUsers[1].id, mockUsers[2].id],
      status: "Freigabe zur Fertigung",
      printerId: null,
      printMinutes: 0,
      storageSlot: "B002",
    },
    {
      id: generateId(),
      number: "ORD-0003",
      createdAt: "2024-09-23T14:15:00Z",
      partId: null, // Placeholder order
      customer: "AutoParts Inc.",
      department: "Qualitätssicherung",
      email: "qa@autoparts.com",
      designation: "Spezielle Halterung für Testsystem",
      quantity: 1,
      dueDate: "2024-10-20",
      assigneeIds: [mockUsers[0].id],
      status: "In Konstruktion",
      printerId: null,
      printMinutes: 0,
      storageSlot: null,
    },
    {
      id: generateId(),
      number: "ORD-0004",
      createdAt: "2024-09-18T12:00:00Z",
      partId: mockParts[2].id,
      customer: "SensorTech Solutions",
      email: "orders@sensortech.de",
      designation: "Halterungen für Drucksensoren",
      quantity: 10,
      dueDate: "2024-09-30",
      assigneeIds: [mockUsers[2].id],
      status: "Bereit zur Übergabe",
      printerId: mockPrinters[0].id,
      printMinutes: 85,
      storageSlot: "B003",
    },
  ];

  // Initialize store with mock data
  mockUsers.forEach(user => store.addUser(user));
  mockPrinters.forEach(printer => store.addPrinter(printer));
  mockParts.forEach(part => store.addPart(part));
  mockOrders.forEach(order => store.addOrder(order));

  // Set the first admin user as current user
  store.setCurrentUser(mockUsers[0]);
  
  // Update costs and settings
  store.updateCosts({
    electricityEURperKWh: 0.35,
    machineEURperHour: 25.0,
    laborEURperHour: 45.0,
  });

  store.updateSettings({
    azureClientId: "12345678-1234-1234-1234-123456789abc",
    defaultSite: "company.sharepoint.com/sites/3ddruck",
  });
}