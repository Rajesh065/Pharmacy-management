import { z } from "zod";

export const registerSchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters").max(100),
  email: z.string().trim().email("Valid email required").toLowerCase(),
  password: z
    .string()
    .min(8, "Password must be at least 8 characters")
    .max(128),
  phone: z.string().trim().max(30).optional(),
});

export const loginSchema = z.object({
  email: z.string().trim().email("Valid email required").toLowerCase(),
  password: z.string().min(1, "Password is required"),
});

export const forgotPasswordSchema = z.object({
  email: z.string().trim().email("Valid email required").toLowerCase(),
});

export const resetPasswordSchema = z.object({
  token: z.string().trim().min(16, "Invalid reset token"),
  password: z
    .string()
    .min(8, "Password must be at least 8 characters")
    .max(128),
});

export const createPrescriptionSchema = z.object({
  branchId: z.string().min(1),
  patientClinicId: z.string().min(1),
  prescriberName: z.string().trim().min(2).max(120),
  prescriberNpi: z.string().trim().min(6).max(20),
  priority: z.enum(["ROUTINE", "URGENT", "STAT"]).default("ROUTINE"),
  notes: z.string().trim().max(1000).optional(),
  promoCode: z.string().trim().max(40).optional(),
  insuranceCopayCents: z.number().int().min(0).default(0),
  items: z
    .array(
      z.object({
        medicationId: z.string().min(1),
        batchId: z.string().optional(),
        quantity: z.number().int().min(1).max(10000),
        daysSupply: z.number().int().min(1).max(365).default(30),
        sigInstructions: z.string().trim().min(3).max(300),
      })
    )
    .min(1, "At least one medication item is required"),
});

export const advanceStageSchema = z.object({
  toStage: z.enum([
    "RECEIVED",
    "INSURANCE_CHECK",
    "COMPOUNDING_PACKING",
    "PHARMACIST_VERIFY",
    "READY_FOR_PICKUP",
    "DISPENSED",
    "CANCELLED",
  ]),
  note: z.string().trim().max(500).optional(),
});

export const clinicalVerifySchema = z.object({
  interactionStatus: z.enum([
    "CLEAR",
    "MODERATE_ALERT",
    "SEVERE_CONTRAINDICATION",
  ]),
  deaCheckPassed: z.boolean().default(true),
  counselingProvided: z.boolean().default(false),
  notes: z.string().trim().min(3).max(1000),
});

export const createQuoteSchema = z.object({
  branchId: z.string().min(1),
  patientClinicId: z.string().min(1),
  prescriptionId: z.string().optional(),
  promoCode: z.string().trim().max(40).optional(),
  insuranceCoverageCents: z.number().int().min(0).default(0),
  notes: z.string().trim().max(1000).optional(),
  items: z
    .array(
      z.object({
        medicationId: z.string().optional(),
        description: z.string().trim().min(2).max(200),
        quantity: z.number().int().min(1).max(10000),
        unitPriceCents: z.number().int().min(1).max(100_000_000),
      })
    )
    .min(1),
});

export const sandboxPaymentSchema = z.object({
  outcome: z.enum(["SUCCEEDED", "FAILED", "CANCELLED"]),
  paymentMethod: z
    .enum(["SANDBOX_CARD", "INSURANCE_ACH", "CLINIC_NET30"])
    .default("SANDBOX_CARD"),
  promoCode: z.string().trim().max(40).optional(),
});

export const inventoryBatchSchema = z.object({
  branchId: z.string().min(1),
  medicationId: z.string().min(1),
  lotNumber: z.string().trim().min(3).max(60),
  quantityOnHand: z.number().int().min(0).max(1_000_000),
  reorderThreshold: z.number().int().min(0).max(100_000).default(50),
  unitCostCents: z.number().int().min(1).max(10_000_000),
  expiryDate: z.string().min(4),
  supplierName: z.string().trim().min(2).max(120),
});

export const supportTicketSchema = z.object({
  subject: z.string().trim().min(4).max(160),
  description: z.string().trim().min(10).max(2000),
  category: z
    .enum(["REFILL", "BILLING", "INSURANCE", "COMPLIANCE", "GENERAL"])
    .default("GENERAL"),
  priority: z.enum(["LOW", "MEDIUM", "HIGH", "URGENT"]).default("MEDIUM"),
  branchId: z.string().optional(),
});

export const counselingSchema = z.object({
  prescriptionId: z.string().min(1),
  channel: z.enum(["IN_PERSON", "PHONE", "VIDEO", "PORTAL"]),
  durationMinutes: z.number().int().min(1).max(120).default(10),
  summary: z.string().trim().min(5).max(1000),
  followUpRequired: z.boolean().default(false),
});

export const globalRulesSchema = z.object({
  taxRateBps: z.number().int().min(0).max(2500),
  maxDiscountPercent: z.number().int().min(0).max(80),
  pharmacistCommissionBps: z.number().int().min(0).max(2500),
  controlledSubstanceDualVerify: z.boolean(),
});
