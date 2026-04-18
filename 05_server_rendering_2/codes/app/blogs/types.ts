export type ActionState = {
  status: "error" | "success" | "confirm" | null;
  message?: string;
};

export const initialState: ActionState = { status: null };
