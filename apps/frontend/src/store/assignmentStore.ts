import { create } from "zustand";
import { AssignmentFormValues } from "../lib/validations";

interface AssignmentState {
  formData: AssignmentFormValues | null;
  setFormData: (data: AssignmentFormValues) => void;
  assignmentId: string | null;
  setAssignmentId: (id: string | null) => void;
}

export const useAssignmentStore = create<AssignmentState>((set) => ({
  formData: null,
  setFormData: (data) => set({ formData: data }),
  assignmentId: null,
  setAssignmentId: (id) => set({ assignmentId: id }),
}));
