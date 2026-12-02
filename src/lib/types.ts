export type Member = { user_id: string; name: string };

export type Task = {
  id: string;
  day: string; // YYYY-MM-DD
  title: string;
  done: boolean;
  assignee: string | null; // null = ikimiz
  remind_at: string | null;
  notify_partner: boolean;
  created_by: string;
};

export type NewTask = Pick<Task, "day" | "title" | "assignee" | "remind_at" | "notify_partner">;

export type Entry = { day: string; author: string; body: string; mood: string | null; updated_at: string };
export type Written = { day: string; author: string };

export type Message = {
  id: string;
  from_user: string;
  body: string;
  kind: "text" | "poke" | "sticker";
  created_at: string;
};

export type Goal = { id: string; month: string; title: string; done: boolean };
export type Habit = { id: string; month: string; name: string };
export type HabitCheck = { habit_id: string; day: string; user_id: string };

export type MonthData = {
  tasks: Task[];
  goals: Goal[];
  habits: Habit[];
  checks: HabitCheck[];
  note: string;
};

export type Table =
  | "tasks"
  | "journal_entries"
  | "messages"
  | "month_notes"
  | "monthly_goals"
  | "habits"
  | "habit_checks";

export interface Api {
  demo: boolean;
  currentUser(): Promise<string | null>;
  onAuth(cb: (uid: string | null) => void): () => void;
  signIn(email: string, password: string): Promise<string | null>;
  signUp(email: string, password: string, name: string): Promise<string | null>;
  signOut(): Promise<void>;
  members(): Promise<Member[]>;
  loadMonth(month: string, from: string, to: string): Promise<MonthData>;
  journal(): Promise<{ entries: Entry[]; written: Written[] }>;
  messages(): Promise<Message[]>;
  addTask(t: NewTask): Promise<void>;
  updateTask(id: string, patch: Partial<Task>): Promise<void>;
  deleteTask(id: string): Promise<void>;
  saveEntry(day: string, body: string, mood: string | null): Promise<void>;
  sendMessage(body: string, kind: Message["kind"]): Promise<void>;
  saveNote(month: string, body: string): Promise<void>;
  addGoal(month: string, title: string): Promise<void>;
  updateGoal(id: string, patch: Partial<Goal>): Promise<void>;
  deleteGoal(id: string): Promise<void>;
  addHabit(month: string, name: string): Promise<void>;
  deleteHabit(id: string): Promise<void>;
  setCheck(habitId: string, day: string, on: boolean): Promise<void>;
  savePush(sub: PushSubscriptionJSON): Promise<void>;
  subscribe(cb: (table: Table, row: Record<string, unknown>) => void): () => void;
}
