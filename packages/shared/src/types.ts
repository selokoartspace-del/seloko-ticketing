export type EventStatus = "draft" | "published" | "ended";
export type OrderStatus =
  | "pending"
  | "paid"
  | "expired"
  | "cancelled"
  | "failed";
export type TicketStatus = "valid" | "used" | "void";
export type UserRole = "admin" | "scanner";
export type ScanResult = "valid" | "already_used" | "invalid" | "wrong_event";

export interface EventRow {
  id: string;
  slug: string;
  title: string;
  description: string | null;
  category: string | null;
  venue: string | null;
  address: string | null;
  city: string | null;
  starts_at: string;
  ends_at: string | null;
  banner_url: string | null;
  gallery: string[] | null;
  organizer: string | null;
  status: EventStatus;
  is_featured: boolean;
  created_at: string;
  updated_at: string;
}

export interface TicketTypeRow {
  id: string;
  event_id: string;
  name: string;
  description: string | null;
  price: number;
  quota: number;
  sold: number;
  max_per_order: number;
  sales_start: string | null;
  sales_end: string | null;
  is_active: boolean;
  created_at: string;
}

export interface OrderRow {
  id: string;
  order_number: string;
  event_id: string;
  customer_name: string;
  customer_email: string;
  customer_phone: string;
  status: OrderStatus;
  subtotal: number;
  fees: number;
  total: number;
  snap_token: string | null;
  snap_redirect_url: string | null;
  payment_type: string | null;
  paid_at: string | null;
  expires_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface OrderItemRow {
  id: string;
  order_id: string;
  ticket_type_id: string;
  quantity: number;
  unit_price: number;
  subtotal: number;
}

export interface TicketRow {
  id: string;
  ticket_code: string;
  order_id: string;
  ticket_type_id: string;
  event_id: string;
  attendee_name: string | null;
  status: TicketStatus;
  checked_in_at: string | null;
  checked_in_by: string | null;
  created_at: string;
}

export interface ProfileRow {
  id: string;
  email: string;
  full_name: string | null;
  role: UserRole;
  created_at: string;
}

export interface ScanLogRow {
  id: string;
  ticket_id: string | null;
  ticket_code: string;
  event_id: string | null;
  scanned_by: string | null;
  result: ScanResult;
  device_id: string | null;
  scanned_at: string;
}

type Row<T> = T;
type Insert<T> = Partial<T>;
type Update<T> = Partial<T>;

interface TableDef<R> {
  Row: Row<R>;
  Insert: Insert<R>;
  Update: Update<R>;
  Relationships: [];
}

export interface Database {
  public: {
    Tables: {
      events: TableDef<EventRow>;
      ticket_types: TableDef<TicketTypeRow>;
      orders: TableDef<OrderRow>;
      order_items: TableDef<OrderItemRow>;
      tickets: TableDef<TicketRow>;
      profiles: TableDef<ProfileRow>;
      scan_logs: TableDef<ScanLogRow>;
    };
    Views: Record<string, never>;
    Functions: {
      increment_sold: {
        Args: { p_ticket_type_id: string; p_qty: number };
        Returns: undefined;
      };
      check_in_ticket: {
        Args: {
          p_ticket_code: string;
          p_event_id?: string | null;
          p_device_id?: string | null;
          p_scanned_at?: string;
        };
        Returns: CheckInResult;
      };
    };
    Enums: {
      event_status: EventStatus;
      order_status: OrderStatus;
      ticket_status: TicketStatus;
      user_role: UserRole;
    };
    CompositeTypes: Record<string, never>;
  };
}

export interface CheckInResult {
  result: ScanResult;
  ticket_code: string;
  attendee_name?: string | null;
  event_title?: string | null;
  ticket_type?: string | null;
  checked_in_at?: string | null;
}

export interface EventWithTicketTypes extends EventRow {
  ticket_types: TicketTypeRow[];
}

export interface CartItem {
  ticket_type_id: string;
  name: string;
  unit_price: number;
  quantity: number;
}
