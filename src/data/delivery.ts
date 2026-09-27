import type {
  Delivery,
  DeliveryReceipt,
  DeliveryReceiptStatus,
  DeliveryStatus,
  DeliveryStep,
  DeliveryStepStatus,
} from "@/types";

export const DELIVERY_STEP_STATUSES: DeliveryStepStatus[] = ["Pending", "In Progress", "Completed", "Skip"];
export const DELIVERY_RECEIPT_STATUSES: DeliveryReceiptStatus[] = ["Pending", "Received", "Skip"];
export const DATA_RECEIVED_STEP_ID = "data-received";

export const DELIVERY_STEPS = [
  { id: "event-completed", label: "Event completed", description: "Shoot day wrapped" },
  { id: "data-received", label: "Data received", description: "Cards and backup copied" },
  { id: "backup-completed", label: "Backup completed", description: "Studio backup finished" },
  { id: "photo-selection", label: "Photo selection", description: "Shortlist for editing" },
  { id: "photo-editing", label: "Photo editing", description: "Edited high-resolution photos" },
  { id: "video-editing", label: "Video editing", description: "Cinematic and traditional video" },
  { id: "reels", label: "Reels", description: "Short form reels for social media" },
  { id: "album-design", label: "Album design", description: "Digital and print album design" },
  { id: "client-approval", label: "Client approval", description: "Client signed off the preview" },
  { id: "final-export", label: "Final export", description: "Master files exported" },
  { id: "upload", label: "Upload", description: "Files uploaded to drive" },
  { id: "client-delivery", label: "Client delivery", description: "Upload to client portal / drive" },
] as const;

export function isStepDone(status: DeliveryStepStatus) {
  return status === "Completed" || status === "Skip";
}

export function isStepUnlocked(steps: DeliveryStep[], index: number) {
  if (index <= 0) return true;
  return steps.slice(0, index).every((step) => isStepDone(step.status));
}

export function stepProgress(status: DeliveryStepStatus) {
  if (isStepDone(status)) return 100;
  if (status === "In Progress") return 50;
  return 0;
}

export function createDeliverySteps(doneCount = 0): DeliveryStep[] {
  return DELIVERY_STEPS.map((step, index) => ({
    id: step.id,
    status: index < doneCount ? "Completed" : "Pending",
  }));
}

export function normalizeDeliverySteps(steps?: DeliveryStep[]) {
  const byId = new Map((steps ?? []).map((step) => [step.id, step]));
  return DELIVERY_STEPS.map((step) => byId.get(step.id) ?? { id: step.id, status: "Pending" as const });
}

export function isReceiptDone(status: DeliveryReceiptStatus) {
  return status === "Received" || status === "Skip";
}

export function dataReceivedStatusFromReceipts(receipts: DeliveryReceipt[]): DeliveryStepStatus {
  if (!receipts.length) return "Pending";
  if (receipts.every((item) => item.status === "Skip")) return "Skip";
  if (receipts.every((item) => isReceiptDone(item.status))) return "Completed";
  if (receipts.some((item) => isReceiptDone(item.status))) return "In Progress";
  return "Pending";
}

export function receiptProgress(receipts: DeliveryReceipt[]) {
  if (!receipts.length) return 0;
  const done = receipts.filter((item) => isReceiptDone(item.status)).length;
  return Math.round((done / receipts.length) * 100);
}

export function syncDataReceivedReceipts(steps: DeliveryStep[], assignmentIds: number[]) {
  return normalizeDeliverySteps(steps).map((step) => {
    if (step.id !== DATA_RECEIVED_STEP_ID) return step;
    const existing = new Map((step.receipts ?? []).map((item) => [item.assignment_id, item]));
    const receipts = assignmentIds.map((assignmentId) => {
      const previous = existing.get(assignmentId);
      if (previous) return previous;
      return {
        assignment_id: assignmentId,
        status: isStepDone(step.status) ? ("Received" as const) : ("Pending" as const),
      };
    });
    return {
      ...step,
      receipts,
      status: assignmentIds.length ? dataReceivedStatusFromReceipts(receipts) : step.status,
    };
  });
}

export function deliveryStatusFromSteps(steps: DeliveryStep[]): DeliveryStatus {
  const normalized = normalizeDeliverySteps(steps);
  if (normalized.every((step) => isStepDone(step.status))) return "Delivered";
  if (normalized.some((step) => step.status === "In Progress")) return "Editing";
  if (normalized.some((step) => isStepDone(step.status))) return "Review";
  return "Queued";
}

export function deliveryItemsLabel(steps: DeliveryStep[]) {
  const done = normalizeDeliverySteps(steps).filter((step) => isStepDone(step.status)).length;
  return `${done}/${DELIVERY_STEPS.length} steps done`;
}

export function deliveryProgress(row: Pick<Delivery, "steps">) {
  const steps = normalizeDeliverySteps(row.steps);
  const done = steps.filter((step) => isStepDone(step.status)).length;
  return Math.round((done / steps.length) * 100);
}
