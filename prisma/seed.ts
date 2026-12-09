import { PrismaClient } from "@prisma/client";
import { hashPassword } from "../src/lib/crypto";
import { calculatePharmacyPricing } from "../src/lib/pricing";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding VeridianRx database...");

  await prisma.billingRecord.deleteMany();
  await prisma.auditLog.deleteMany();
  await prisma.supportTicket.deleteMany();
  await prisma.notification.deleteMany();
  await prisma.deliveryMilestone.deleteMany();
  await prisma.counselingActivity.deleteMany();
  await prisma.quoteLineItem.deleteMany();
  await prisma.pharmacyQuote.deleteMany();
  await prisma.clinicalVerificationLog.deleteMany();
  await prisma.prescriptionStageEvent.deleteMany();
  await prisma.prescriptionItem.deleteMany();
  await prisma.prescription.deleteMany();
  await prisma.inventoryBatch.deleteMany();
  await prisma.medication.deleteMany();
  await prisma.savedClinic.deleteMany();
  await prisma.partnerClinic.deleteMany();
  await prisma.promoCopayRule.deleteMany();
  await prisma.globalRuleConfig.deleteMany();
  await prisma.devOutbox.deleteMany();
  await prisma.verificationToken.deleteMany();
  await prisma.session.deleteMany();
  await prisma.user.deleteMany();
  await prisma.pharmacyBranch.deleteMany();

  const boston = await prisma.pharmacyBranch.create({
    data: {
      code: "VRX-BOS-01",
      name: "VeridianRx Boston Clinical Apothecary",
      address: "420 Boylston Street, Suite 210",
      city: "Boston",
      state: "MA",
      zip: "02116",
      phone: "(617) 555-0142",
      deaNumber: "BV4829104",
      npiNumber: "1942857103",
      dailyCapacity: 320,
    },
  });

  const nyc = await prisma.pharmacyBranch.create({
    data: {
      code: "VRX-NYC-02",
      name: "VeridianRx Midtown Specialty Dispensary",
      address: "885 Lexington Avenue, Floor 3",
      city: "New York",
      state: "NY",
      zip: "10065",
      phone: "(212) 555-0188",
      deaNumber: "BV7710293",
      npiNumber: "1853940211",
      dailyCapacity: 400,
    },
  });

  const sfo = await prisma.pharmacyBranch.create({
    data: {
      code: "VRX-SFO-03",
      name: "VeridianRx Bay Area Compounding Hub",
      address: "550 Howard Street, Suite 100",
      city: "San Francisco",
      state: "CA",
      zip: "94105",
      phone: "(415) 555-0194",
      deaNumber: "BV9021847",
      npiNumber: "1729304855",
      dailyCapacity: 280,
    },
  });

  const demoPasswordHash = hashPassword("DemoPass2026!");

  const owner = await prisma.user.create({
    data: {
      email: "owner@veridianrx.local",
      passwordHash: demoPasswordHash,
      name: "Dr. Eleanor Vance, PharmD",
      role: "OWNER",
      phone: "(617) 555-0101",
      licenseNumber: "MA-PH-90112",
      emailVerified: true,
    },
  });

  const admin = await prisma.user.create({
    data: {
      email: "admin@veridianrx.local",
      passwordHash: demoPasswordHash,
      name: "Marcus Sterling",
      role: "ADMIN",
      phone: "(617) 555-0102",
      emailVerified: true,
    },
  });

  const manager = await prisma.user.create({
    data: {
      email: "manager@veridianrx.local",
      passwordHash: demoPasswordHash,
      name: "Priya Nair",
      role: "MANAGER",
      phone: "(617) 555-0103",
      branchId: boston.id,
      emailVerified: true,
    },
  });

  const pharmacist = await prisma.user.create({
    data: {
      email: "pharmacist@veridianrx.local",
      passwordHash: demoPasswordHash,
      name: "Dr. Julian Thorne, PharmD",
      role: "PHARMACIST",
      phone: "(617) 555-0104",
      licenseNumber: "MA-PH-44820",
      branchId: boston.id,
      emailVerified: true,
    },
  });

  const pharmacistNyc = await prisma.user.create({
    data: {
      email: "pharmacist.nyc@veridianrx.local",
      passwordHash: demoPasswordHash,
      name: "Dr. Elena Rostova, PharmD",
      role: "PHARMACIST",
      phone: "(212) 555-0144",
      licenseNumber: "NY-PH-88310",
      branchId: nyc.id,
      emailVerified: true,
    },
  });

  const client = await prisma.user.create({
    data: {
      email: "client@veridianrx.local",
      passwordHash: demoPasswordHash,
      name: "Harborview Medical Clinic",
      role: "CLIENT",
      phone: "(617) 555-0155",
      emailVerified: true,
    },
  });

  const clientTwo = await prisma.user.create({
    data: {
      email: "client.two@veridianrx.local",
      passwordHash: demoPasswordHash,
      name: "Chelsea Community Health",
      role: "CLIENT",
      phone: "(212) 555-0166",
      emailVerified: true,
    },
  });

  const globalConfig = await prisma.globalRuleConfig.create({
    data: {
      key: "DEFAULT",
      taxRateBps: 625,
      maxDiscountPercent: 35,
      pharmacistCommissionBps: 450,
      controlledSubstanceDualVerify: true,
      updatedById: owner.id,
    },
  });

  await prisma.promoCopayRule.createMany({
    data: [
      {
        code: "COPAY20",
        description: "Patient Copay Assistance — 20% off out-of-pocket balance",
        discountType: "PERCENT",
        value: 20,
        maxDiscountCents: 15000,
        minSubtotalCents: 2000,
        isActive: true,
      },
      {
        code: "CLINIC15",
        description: "Partner Clinic Institutional 15% Formulary Discount",
        discountType: "PERCENT",
        value: 15,
        maxDiscountCents: 50000,
        minSubtotalCents: 5000,
        isActive: true,
      },
      {
        code: "WELCOME10",
        description: "$10.00 Flat Welcome Copay Credit",
        discountType: "FIXED_CENTS",
        value: 1000,
        maxDiscountCents: 1000,
        minSubtotalCents: 1500,
        isActive: true,
      },
    ],
  });

  const clinicHarborview = await prisma.partnerClinic.create({
    data: {
      name: "Harborview Medical Clinic — Outpatient",
      type: "CLINIC",
      email: "rx-desk@harborview.local",
      phone: "(617) 555-0155",
      address: "110 Atlantic Ave, Boston, MA 02110",
      npiNumber: "1456789012",
      insurancePlan: "BlueCross Clinical PPO",
      branchId: boston.id,
      ownerUserId: client.id,
    },
  });

  const patientClara = await prisma.partnerClinic.create({
    data: {
      name: "Clara Jensen (Patient Profile)",
      type: "PATIENT",
      email: "client@veridianrx.local",
      phone: "(617) 555-0159",
      address: "74 Newbury St, Apt 4B, Boston, MA 02116",
      insurancePlan: "Aetna Select Rx",
      branchId: boston.id,
      ownerUserId: client.id,
    },
  });

  const clinicChelsea = await prisma.partnerClinic.create({
    data: {
      name: "Chelsea Community Health Center",
      type: "CLINIC",
      email: "orders@chelseahealth.local",
      phone: "(212) 555-0166",
      address: "240 W 23rd St, New York, NY 10011",
      npiNumber: "1987654321",
      insurancePlan: "Empire HealthChoice",
      branchId: nyc.id,
      ownerUserId: clientTwo.id,
    },
  });

  await prisma.savedClinic.create({
    data: {
      userId: client.id,
      clinicId: clinicHarborview.id,
      notes: "Primary outpatient clinic account",
    },
  });

  const meds = await Promise.all([
    prisma.medication.create({
      data: {
        ndc: "00093-3109-05",
        name: "Amoxicillin 500mg",
        genericName: "Amoxicillin Trihydrate",
        dosageForm: "Capsule",
        strength: "500 mg",
        manufacturer: "Teva Pharmaceuticals",
        deaSchedule: "NONE",
        unitPriceCents: 85,
        interactionNotes: "Monitor INR if co-administered with warfarin.",
      },
    }),
    prisma.medication.create({
      data: {
        ndc: "00071-0155-23",
        name: "Atorvastatin 20mg",
        genericName: "Atorvastatin Calcium",
        dosageForm: "Tablet",
        strength: "20 mg",
        manufacturer: "Pfizer Labs",
        deaSchedule: "NONE",
        unitPriceCents: 140,
        interactionNotes: "Avoid strong CYP3A4 inhibitors and excessive grapefruit.",
      },
    }),
    prisma.medication.create({
      data: {
        ndc: "00002-1433-80",
        name: "Tirzepatide 5mg/0.5mL",
        genericName: "Tirzepatide",
        dosageForm: "Subcutaneous Pen",
        strength: "5 mg / 0.5 mL",
        manufacturer: "Eli Lilly",
        deaSchedule: "NONE",
        unitPriceCents: 26500,
        requiresRefrigeration: true,
        interactionNotes: "Store at 2C-8C. Delays gastric emptying; review oral contraceptives.",
      },
    }),
    prisma.medication.create({
      data: {
        ndc: "00406-0512-01",
        name: "Oxycodone-Acetaminophen 5-325mg",
        genericName: "Oxycodone HCl / Acetaminophen",
        dosageForm: "Tablet",
        strength: "5 mg / 325 mg",
        manufacturer: "Mallinckrodt",
        deaSchedule: "CII",
        unitPriceCents: 310,
        interactionNotes: "DEA C-II controlled. Check PDMP and avoid CNS depressants/benzodiazepines.",
      },
    }),
    prisma.medication.create({
      data: {
        ndc: "00009-0029-01",
        name: "Alprazolam 0.5mg",
        genericName: "Alprazolam",
        dosageForm: "Tablet",
        strength: "0.5 mg",
        manufacturer: "Greenstone",
        deaSchedule: "CIV",
        unitPriceCents: 115,
        interactionNotes: "DEA C-IV controlled. Black box warning with opioids.",
      },
    }),
    prisma.medication.create({
      data: {
        ndc: "00169-4132-12",
        name: "Insulin Glargine 100U/mL",
        genericName: "Insulin Glargine",
        dosageForm: "Injectable Pen",
        strength: "100 units/mL",
        manufacturer: "Novo Nordisk",
        deaSchedule: "NONE",
        unitPriceCents: 9800,
        requiresRefrigeration: true,
        interactionNotes: "Refrigerate unopened pens. Monitor blood glucose with beta-blockers.",
      },
    }),
    prisma.medication.create({
      data: {
        ndc: "00378-1805-01",
        name: "Levothyroxine 50mcg",
        genericName: "Levothyroxine Sodium",
        dosageForm: "Tablet",
        strength: "50 mcg",
        manufacturer: "Mylan",
        deaSchedule: "NONE",
        unitPriceCents: 65,
        interactionNotes: "Take on empty stomach; separate 4h from calcium/iron supplements.",
      },
    }),
    prisma.medication.create({
      data: {
        ndc: "00069-3060-75",
        name: "Azithromycin 250mg",
        genericName: "Azithromycin Dihydrate",
        dosageForm: "Tablet",
        strength: "250 mg",
        manufacturer: "Pfizer",
        deaSchedule: "NONE",
        unitPriceCents: 210,
        interactionNotes: "Evaluate QT prolongation risk with amiodarone or sotalol.",
      },
    }),
  ]);

  const now = new Date();
  const daysFromNow = (d: number) => new Date(now.getTime() + d * 86_400_000);

  const batches = await Promise.all([
    prisma.inventoryBatch.create({
      data: {
        branchId: boston.id,
        medicationId: meds[0].id,
        lotNumber: "LOT-AMX-2601A",
        quantityOnHand: 480,
        reorderThreshold: 100,
        unitCostCents: 42,
        expiryDate: daysFromNow(240),
        supplierName: "McKesson Clinical Supply",
        status: "ACTIVE",
      },
    }),
    prisma.inventoryBatch.create({
      data: {
        branchId: boston.id,
        medicationId: meds[1].id,
        lotNumber: "LOT-ATV-2604B",
        quantityOnHand: 36,
        reorderThreshold: 60,
        unitCostCents: 70,
        expiryDate: daysFromNow(180),
        supplierName: "Cardinal Health",
        status: "ACTIVE",
      },
    }),
    prisma.inventoryBatch.create({
      data: {
        branchId: boston.id,
        medicationId: meds[2].id,
        lotNumber: "LOT-TZP-2602C",
        quantityOnHand: 24,
        reorderThreshold: 10,
        unitCostCents: 21000,
        expiryDate: daysFromNow(22), // Near expiry alert!
        supplierName: "AmerisourceBergen Cold-Chain",
        status: "ACTIVE",
      },
    }),
    prisma.inventoryBatch.create({
      data: {
        branchId: boston.id,
        medicationId: meds[3].id,
        lotNumber: "LOT-OXY-9901D",
        quantityOnHand: 120,
        reorderThreshold: 40,
        unitCostCents: 165,
        expiryDate: daysFromNow(300),
        supplierName: "Cardinal Controlled Vault",
        status: "ACTIVE",
      },
    }),
    prisma.inventoryBatch.create({
      data: {
        branchId: nyc.id,
        medicationId: meds[5].id,
        lotNumber: "LOT-INS-4410E",
        quantityOnHand: 45,
        reorderThreshold: 15,
        unitCostCents: 7200,
        expiryDate: daysFromNow(150),
        supplierName: "McKesson Cold-Chain",
        status: "ACTIVE",
      },
    }),
    prisma.inventoryBatch.create({
      data: {
        branchId: sfo.id,
        medicationId: meds[6].id,
        lotNumber: "LOT-LEV-1182F",
        quantityOnHand: 0,
        reorderThreshold: 80,
        unitCostCents: 30,
        expiryDate: daysFromNow(-5),
        supplierName: "AmerisourceBergen",
        status: "EXPIRED",
      },
    }),
  ]);

  const rx1Pricing = calculatePharmacyPricing({
    items: [
      { quantity: 30, unitPriceCents: meds[0].unitPriceCents },
      { quantity: 30, unitPriceCents: meds[1].unitPriceCents },
    ],
    insuranceCoverageCents: 3500,
    config: globalConfig,
  });

  const rx1 = await prisma.prescription.create({
    data: {
      rxNumber: "RX-2026-1001",
      branchId: boston.id,
      patientClinicId: clinicHarborview.id,
      prescriberName: "Dr. Hannah Lin, MD",
      prescriberNpi: "1334567890",
      pharmacistId: pharmacist.id,
      stage: "PHARMACIST_VERIFY",
      priority: "URGENT",
      notes: "Outpatient post-op antibiotic + statin maintenance.",
      interactionChecked: true,
      controlledVerified: true,
      subtotalCents: rx1Pricing.subtotalCents,
      insuranceCopayCents: rx1Pricing.insuranceCoverageCents,
      discountCents: rx1Pricing.discountCents,
      taxCents: rx1Pricing.taxCents,
      commissionCents: rx1Pricing.commissionCents,
      totalCents: rx1Pricing.totalCents,
      paymentStatus: "PENDING",
      dueDate: daysFromNow(1),
      items: {
        create: [
          {
            medicationId: meds[0].id,
            batchId: batches[0].id,
            quantity: 30,
            daysSupply: 10,
            sigInstructions: "Take 1 capsule by mouth every 8 hours for 10 days",
            unitPriceCents: meds[0].unitPriceCents,
            lineTotalCents: 30 * meds[0].unitPriceCents,
          },
          {
            medicationId: meds[1].id,
            batchId: batches[1].id,
            quantity: 30,
            daysSupply: 30,
            sigInstructions: "Take 1 tablet by mouth once daily at bedtime",
            unitPriceCents: meds[1].unitPriceCents,
            lineTotalCents: 30 * meds[1].unitPriceCents,
          },
        ],
      },
      stageEvents: {
        create: [
          {
            fromStage: null,
            toStage: "RECEIVED",
            actorId: pharmacist.id,
            actorRole: "PHARMACIST",
            note: "e-Prescribe intake validated",
          },
          {
            fromStage: "RECEIVED",
            toStage: "INSURANCE_CHECK",
            actorId: pharmacist.id,
            actorRole: "PHARMACIST",
            note: "BlueCross PPO copay adjudicated ($35.00 covered)",
          },
          {
            fromStage: "INSURANCE_CHECK",
            toStage: "COMPOUNDING_PACKING",
            actorId: pharmacist.id,
            actorRole: "PHARMACIST",
            note: "Lot LOT-AMX-2601A & LOT-ATV-2604B picked",
          },
          {
            fromStage: "COMPOUNDING_PACKING",
            toStage: "PHARMACIST_VERIFY",
            actorId: pharmacist.id,
            actorRole: "PHARMACIST",
            note: "Ready for final pharmacist sign-off",
          },
        ],
      },
      verificationLogs: {
        create: {
          pharmacistId: pharmacist.id,
          interactionStatus: "CLEAR",
          deaCheckPassed: true,
          counselingProvided: true,
          notes: "No major interactions; advised patient on completion of full 10-day antibiotic course.",
        },
      },
      counselingLogs: {
        create: {
          pharmacistId: pharmacist.id,
          channel: "PHONE",
          durationMinutes: 8,
          summary: "Reviewed amoxicillin GI tolerance and atorvastatin evening dosing.",
          followUpRequired: false,
        },
      },
      milestones: {
        create: [
          { title: "e-Rx Intake & Adjudication", status: "COMPLETED", completedAt: now },
          { title: "Lot Picking & Labeling", status: "COMPLETED", completedAt: now },
          { title: "Pharmacist Clinical Release", status: "IN_PROGRESS" },
          { title: "Clinic Courier Dispatch", status: "PENDING" },
        ],
      },
    },
  });

  const rx2Pricing = calculatePharmacyPricing({
    items: [{ quantity: 2, unitPriceCents: meds[2].unitPriceCents }],
    insuranceCoverageCents: 30000,
    config: globalConfig,
  });

  const rx2 = await prisma.prescription.create({
    data: {
      rxNumber: "RX-2026-1002",
      branchId: boston.id,
      patientClinicId: patientClara.id,
      prescriberName: "Dr. Samuel Brooks, MD",
      prescriberNpi: "1556677889",
      pharmacistId: pharmacist.id,
      stage: "READY_FOR_PICKUP",
      priority: "ROUTINE",
      notes: "Cold-chain insulated pack required.",
      interactionChecked: true,
      controlledVerified: true,
      subtotalCents: rx2Pricing.subtotalCents,
      insuranceCopayCents: rx2Pricing.insuranceCoverageCents,
      discountCents: rx2Pricing.discountCents,
      taxCents: rx2Pricing.taxCents,
      commissionCents: rx2Pricing.commissionCents,
      totalCents: rx2Pricing.totalCents,
      paymentStatus: "SUCCEEDED",
      dueDate: daysFromNow(2),
      items: {
        create: [
          {
            medicationId: meds[2].id,
            batchId: batches[2].id,
            quantity: 2,
            daysSupply: 28,
            sigInstructions: "Inject 5 mg subcutaneously once weekly",
            unitPriceCents: meds[2].unitPriceCents,
            lineTotalCents: 2 * meds[2].unitPriceCents,
          },
        ],
      },
      milestones: {
        create: [
          { title: "Cold-Chain Verification", status: "COMPLETED", completedAt: now },
          { title: "Ready at Boston Pickup Counter", status: "COMPLETED", completedAt: now },
        ],
      },
    },
  });

  const rx3Pricing = calculatePharmacyPricing({
    items: [{ quantity: 20, unitPriceCents: meds[3].unitPriceCents }],
    insuranceCoverageCents: 2500,
    config: globalConfig,
  });

  await prisma.prescription.create({
    data: {
      rxNumber: "RX-2026-1003",
      branchId: boston.id,
      patientClinicId: clinicHarborview.id,
      prescriberName: "Dr. David Chen, MD",
      prescriberNpi: "1667788990",
      pharmacistId: pharmacist.id,
      stage: "INSURANCE_CHECK",
      priority: "STAT",
      notes: "DEA Schedule II acute pain order — dual verification required.",
      interactionChecked: false,
      controlledVerified: false,
      subtotalCents: rx3Pricing.subtotalCents,
      insuranceCopayCents: rx3Pricing.insuranceCoverageCents,
      discountCents: rx3Pricing.discountCents,
      taxCents: rx3Pricing.taxCents,
      commissionCents: rx3Pricing.commissionCents,
      totalCents: rx3Pricing.totalCents,
      paymentStatus: "PENDING",
      items: {
        create: [
          {
            medicationId: meds[3].id,
            batchId: batches[3].id,
            quantity: 20,
            daysSupply: 5,
            sigInstructions: "Take 1 tablet every 6 hours as needed for severe pain",
            unitPriceCents: meds[3].unitPriceCents,
            lineTotalCents: 20 * meds[3].unitPriceCents,
          },
        ],
      },
    },
  });

  const rx4Pricing = calculatePharmacyPricing({
    items: [{ quantity: 4, unitPriceCents: meds[5].unitPriceCents }],
    insuranceCoverageCents: 22000,
    config: globalConfig,
  });

  await prisma.prescription.create({
    data: {
      rxNumber: "RX-2026-1004",
      branchId: nyc.id,
      patientClinicId: clinicChelsea.id,
      prescriberName: "Dr. Maya Patel, MD",
      prescriberNpi: "1778899001",
      pharmacistId: pharmacistNyc.id,
      stage: "DISPENSED",
      priority: "ROUTINE",
      interactionChecked: true,
      controlledVerified: true,
      subtotalCents: rx4Pricing.subtotalCents,
      insuranceCopayCents: rx4Pricing.insuranceCoverageCents,
      discountCents: rx4Pricing.discountCents,
      taxCents: rx4Pricing.taxCents,
      commissionCents: rx4Pricing.commissionCents,
      totalCents: rx4Pricing.totalCents,
      paymentStatus: "SUCCEEDED",
      items: {
        create: [
          {
            medicationId: meds[5].id,
            batchId: batches[4].id,
            quantity: 4,
            daysSupply: 30,
            sigInstructions: "Inject 20 units subcutaneously once nightly",
            unitPriceCents: meds[5].unitPriceCents,
            lineTotalCents: 4 * meds[5].unitPriceCents,
          },
        ],
      },
    },
  });

  const q1Pricing = calculatePharmacyPricing({
    items: [
      { quantity: 100, unitPriceCents: meds[0].unitPriceCents },
      { quantity: 60, unitPriceCents: meds[7].unitPriceCents },
    ],
    insuranceCoverageCents: 5000,
    config: globalConfig,
  });

  const quote1 = await prisma.pharmacyQuote.create({
    data: {
      quoteNumber: "QT-2026-401",
      branchId: boston.id,
      patientClinicId: clinicHarborview.id,
      createdById: pharmacist.id,
      prescriptionId: rx1.id,
      status: "SENT",
      subtotalCents: q1Pricing.subtotalCents,
      insuranceCoverageCents: q1Pricing.insuranceCoverageCents,
      discountCents: q1Pricing.discountCents,
      taxCents: q1Pricing.taxCents,
      totalCents: q1Pricing.totalCents,
      validUntil: daysFromNow(14),
      notes: "Monthly clinic antibiotic & respiratory restock quote.",
      items: {
        create: [
          {
            medicationId: meds[0].id,
            description: "Amoxicillin 500mg Capsules (100ct)",
            quantity: 100,
            unitPriceCents: meds[0].unitPriceCents,
            lineTotalCents: 100 * meds[0].unitPriceCents,
          },
          {
            medicationId: meds[7].id,
            description: "Azithromycin 250mg Tablets (60ct)",
            quantity: 60,
            unitPriceCents: meds[7].unitPriceCents,
            lineTotalCents: 60 * meds[7].unitPriceCents,
          },
        ],
      },
    },
  });

  await prisma.billingRecord.create({
    data: {
      prescriptionId: rx2.id,
      branchId: boston.id,
      amountCents: rx2.totalCents,
      commissionCents: rx2.commissionCents,
      status: "SUCCEEDED",
      paymentMethod: "SANDBOX_CARD",
      referenceCode: "PAY-VRX-2026001",
    },
  });

  await prisma.supportTicket.createMany({
    data: [
      {
        ticketNumber: "TKT-2026-801",
        userId: client.id,
        branchId: boston.id,
        subject: "Cold-chain courier window for Tirzepatide refill",
        description: "Requesting morning delivery window (8am-11am) for RX-2026-1002.",
        category: "REFILL",
        priority: "MEDIUM",
        status: "IN_PROGRESS",
        assignedToId: manager.id,
      },
      {
        ticketNumber: "TKT-2026-802",
        userId: pharmacist.id,
        branchId: boston.id,
        subject: "Atorvastatin 20mg lot reorder below 60-unit threshold",
        description: "LOT-ATV-2604B is at 36 units. Requesting McKesson replenishment approval.",
        category: "COMPLIANCE",
        priority: "HIGH",
        status: "OPEN",
        assignedToId: admin.id,
      },
    ],
  });

  await prisma.notification.createMany({
    data: [
      {
        userId: owner.id,
        title: "Near-Expiry Cold-Chain Lot Alert",
        message: "LOT-TZP-2602C (Tirzepatide 5mg/0.5mL) at Boston expires in 22 days.",
        category: "EXPIRY_ALERT",
        linkUrl: "/dashboard/owner",
      },
      {
        userId: pharmacist.id,
        title: "STAT Controlled Rx Assigned",
        message: "RX-2026-1003 (Oxycodone-Acetaminophen) requires DEA & interaction verification.",
        category: "RX_UPDATE",
        linkUrl: `/prescriptions/${rx1.id}`,
      },
      {
        userId: client.id,
        title: "New Institutional Quote Ready",
        message: `Quote ${quote1.quoteNumber} is ready for review and sandbox acceptance.`,
        category: "QUOTE",
        linkUrl: `/prescriptions/${rx1.id}`,
      },
    ],
  });

  await prisma.devOutbox.create({
    data: {
      toEmail: "client@veridianrx.local",
      subject: "Welcome to VeridianRx Clinical Portal",
      body: "Your Harborview Medical Clinic account is active. Use the portal to track prescriptions and copay quotes.",
      type: "NOTIFICATION",
    },
  });

  await prisma.auditLog.create({
    data: {
      actorId: owner.id,
      actorRole: "OWNER",
      action: "SYSTEM_SEED_COMPLETED",
      entityType: "PharmacyPlatform",
      entityId: globalConfig.id,
      metadataJson: JSON.stringify({ branches: 3, medications: meds.length }),
    },
  });

  console.log("VeridianRx seed completed successfully.");
}

main()
  .catch((err) => {
    console.error("Seed failed:", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
