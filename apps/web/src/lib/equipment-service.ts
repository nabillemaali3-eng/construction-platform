import { prisma } from '@construction/database';

export async function getEquipmentList(
  companyId: string,
  status?: string,
  type?: string
) {
  const where: any = { companyId };
  if (status) where.status = status;
  if (type) where.type = type;
  return prisma.equipment.findMany({
    where,
    include: {
      _count: { select: { assignments: true, maintenance: true } },
    },
    orderBy: { name: 'asc' },
  });
}

export async function getEquipment(id: string, companyId: string) {
  return prisma.equipment.findFirst({
    where: { id, companyId },
    include: {
      assignments: {
        include: {
          project: { select: { id: true, name: true } },
          operator: { select: { id: true, firstName: true, lastName: true } },
        },
        orderBy: { startDate: 'desc' },
      },
      maintenance: { orderBy: { scheduledDate: 'desc' } },
      usageLogs: {
        include: {
          operator: { select: { id: true, firstName: true, lastName: true } },
        },
        orderBy: { date: 'desc' },
      },
    },
  });
}

interface CreateEquipmentData {
  name: string;
  type: string;
  model?: string;
  serialNo?: string;
  plateNo?: string;
  year?: number;
  fuelType?: string;
  capacity?: string;
  photoUrl?: string;
  notes?: string;
}

export async function createEquipment(companyId: string, data: CreateEquipmentData) {
  return prisma.equipment.create({
    data: {
      companyId,
      name: data.name,
      type: data.type,
      model: data.model,
      serialNo: data.serialNo,
      plateNo: data.plateNo,
      year: data.year,
      fuelType: data.fuelType,
      capacity: data.capacity,
      photoUrl: data.photoUrl,
      notes: data.notes,
    },
  });
}

interface UpdateEquipmentData {
  name?: string;
  type?: string;
  model?: string;
  serialNo?: string;
  plateNo?: string;
  status?: string;
  year?: number;
  fuelType?: string;
  capacity?: string;
  photoUrl?: string;
  notes?: string;
}

export async function updateEquipment(id: string, companyId: string, data: UpdateEquipmentData) {
  return prisma.equipment.updateMany({
    where: { id, companyId },
    data,
  });
}

export async function deleteEquipment(id: string, companyId: string) {
  return prisma.equipment.deleteMany({
    where: { id, companyId },
  });
}

export async function getAssignments(equipmentId?: string) {
  const where: any = {};
  if (equipmentId) where.equipmentId = equipmentId;
  return prisma.equipmentAssignment.findMany({
    where,
    include: {
      equipment: { select: { id: true, name: true, type: true } },
      project: { select: { id: true, name: true } },
      operator: { select: { id: true, firstName: true, lastName: true } },
    },
    orderBy: { startDate: 'desc' },
  });
}

interface CreateAssignmentData {
  equipmentId: string;
  projectId: string;
  startDate: string;
  endDate?: string;
  operatorId?: string;
  hourlyRate?: number;
  notes?: string;
}

export async function createAssignment(data: CreateAssignmentData) {
  return prisma.equipmentAssignment.create({
    data: {
      equipmentId: data.equipmentId,
      projectId: data.projectId,
      startDate: new Date(data.startDate),
      endDate: data.endDate ? new Date(data.endDate) : null,
      operatorId: data.operatorId,
      hourlyRate: data.hourlyRate,
      notes: data.notes,
    },
  });
}

interface UpdateAssignmentData {
  equipmentId?: string;
  projectId?: string;
  startDate?: string;
  endDate?: string;
  operatorId?: string;
  hourlyRate?: number;
  notes?: string;
}

export async function updateAssignment(id: string, data: UpdateAssignmentData) {
  const updateData: any = { ...data };
  if (data.startDate) updateData.startDate = new Date(data.startDate);
  if (data.endDate) updateData.endDate = new Date(data.endDate);
  else if (data.endDate === null) updateData.endDate = null;
  return prisma.equipmentAssignment.update({
    where: { id },
    data: updateData,
  });
}

export async function deleteAssignment(id: string) {
  return prisma.equipmentAssignment.delete({ where: { id } });
}

export async function getMaintenance(equipmentId?: string) {
  const where: any = {};
  if (equipmentId) where.equipmentId = equipmentId;
  return prisma.equipmentMaintenance.findMany({
    where,
    include: {
      equipment: { select: { id: true, name: true, type: true } },
    },
    orderBy: { scheduledDate: 'desc' },
  });
}

interface CreateMaintenanceData {
  equipmentId: string;
  type: string;
  scheduledDate: string;
  description: string;
  cost?: number;
  performedBy?: string;
  nextDueDate?: string;
  notes?: string;
}

export async function createMaintenance(data: CreateMaintenanceData) {
  return prisma.equipmentMaintenance.create({
    data: {
      equipmentId: data.equipmentId,
      type: data.type,
      scheduledDate: new Date(data.scheduledDate),
      description: data.description,
      cost: data.cost,
      performedBy: data.performedBy,
      nextDueDate: data.nextDueDate ? new Date(data.nextDueDate) : null,
      notes: data.notes,
    },
  });
}

interface UpdateMaintenanceData {
  type?: string;
  scheduledDate?: string;
  completedDate?: string;
  description?: string;
  cost?: number;
  performedBy?: string;
  nextDueDate?: string;
  status?: string;
  notes?: string;
}

export async function updateMaintenance(id: string, data: UpdateMaintenanceData) {
  const updateData: any = { ...data };
  if (data.scheduledDate) updateData.scheduledDate = new Date(data.scheduledDate);
  if (data.completedDate) updateData.completedDate = new Date(data.completedDate);
  if (data.nextDueDate) updateData.nextDueDate = new Date(data.nextDueDate);
  return prisma.equipmentMaintenance.update({
    where: { id },
    data: updateData,
  });
}

export async function deleteMaintenance(id: string) {
  return prisma.equipmentMaintenance.delete({ where: { id } });
}

export async function getUsageLogs(equipmentId: string, assignmentId?: string) {
  const where: any = { equipmentId };
  if (assignmentId) where.assignmentId = assignmentId;
  return prisma.equipmentUsageLog.findMany({
    where,
    include: {
      operator: { select: { id: true, firstName: true, lastName: true } },
    },
    orderBy: { date: 'desc' },
  });
}

interface CreateUsageLogData {
  equipmentId: string;
  assignmentId?: string;
  date: string;
  hours: number;
  fuelUsed?: number;
  meterReading?: number;
  operatorId?: string;
  notes?: string;
}

export async function createUsageLog(data: CreateUsageLogData) {
  return prisma.equipmentUsageLog.create({
    data: {
      equipmentId: data.equipmentId,
      assignmentId: data.assignmentId,
      date: new Date(data.date),
      hours: data.hours,
      fuelUsed: data.fuelUsed,
      meterReading: data.meterReading,
      operatorId: data.operatorId,
      notes: data.notes,
    },
  });
}
