import { z } from "zod";

// User schema
export const userSchema = z.object({
  id: z.string(),
  name: z.string(),
  email: z.string().email(),
  role: z.enum(["Admin", "Planung", "Produktion", "Extern"]),
});

export const insertUserSchema = userSchema.omit({ id: true });
export type User = z.infer<typeof userSchema>;
export type InsertUser = z.infer<typeof insertUserSchema>;

// Material schema
export const materialSchema = z.object({
  pa12: z.object({
    totalKg: z.number().min(0),
    packagePriceEUR: z.number().min(0),
  }),
});

export type Material = z.infer<typeof materialSchema>;

// Printer schema
export const printerSchema = z.object({
  id: z.string(),
  name: z.string(),
  costPerMinEUR: z.number().min(0),
  status: z.enum(["verfügbar", "druckt", "vorbereiten", "wartung"]),
});

export const insertPrinterSchema = printerSchema.omit({ id: true });
export type Printer = z.infer<typeof printerSchema>;
export type InsertPrinter = z.infer<typeof insertPrinterSchema>;

// SharePoint file reference schema
export const sharePointFileSchema = z.object({
  driveItemId: z.string(),
  name: z.string(),
  size: z.number(),
  mimeType: z.string(),
  lastModifiedDateTime: z.string(),
  webUrl: z.string(),
}).optional();

// Part schema
export const partSchema = z.object({
  id: z.string(),
  number: z.string(), // P-0001 format
  name: z.string(),
  weightGrams: z.number().min(0),
  fusion: sharePointFileSchema,
  stl: sharePointFileSchema,
});

export const insertPartSchema = partSchema.omit({ id: true, number: true });
export type Part = z.infer<typeof partSchema>;
export type InsertPart = z.infer<typeof insertPartSchema>;
export type SharePointFile = z.infer<typeof sharePointFileSchema>;

// Order schema
export const orderSchema = z.object({
  id: z.string(),
  number: z.string(), // ORD-0001 format
  createdAt: z.string(),
  partId: z.string().nullable(),
  customer: z.string(),
  department: z.string().optional(),
  phone: z.string().optional(),
  email: z.string().email(),
  designation: z.string(),
  quantity: z.number().min(1),
  dueDate: z.string(),
  assigneeIds: z.array(z.string()),
  status: z.enum([
    "Freigabe zur Fertigung",
    "In Konstruktion",
    "In Fertigung",
    "Prototyp im Test",
    "Bereit zur Übergabe",
    "Abgeschlossen"
  ]),
  printerId: z.string().nullable(),
  printMinutes: z.number().min(0).default(0),
  storageSlot: z.string().nullable(), // B001-B050
  labor: z.object({
    konstruktionMin: z.number().min(0).optional(),
    vorarbeitMin: z.number().min(0).optional(),
    nacharbeitMin: z.number().min(0).optional(),
  }).optional(),
});

export const insertOrderSchema = orderSchema.omit({ id: true, number: true, createdAt: true });
export type Order = z.infer<typeof orderSchema>;
export type InsertOrder = z.infer<typeof insertOrderSchema>;

// Costs schema
export const costsSchema = z.object({
  electricityEURperKWh: z.number().min(0).optional(),
  machineEURperHour: z.number().min(0).optional(),
  laborEURperHour: z.number().min(0).optional(),
});

export type Costs = z.infer<typeof costsSchema>;

// Settings schema
export const settingsSchema = z.object({
  azureClientId: z.string().optional(),
  defaultSite: z.string().optional(),
  defaultDrive: z.string().optional(),
  logoUrl: z.string().optional(),
});

export type Settings = z.infer<typeof settingsSchema>;