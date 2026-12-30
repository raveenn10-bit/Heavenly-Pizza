export type MenuCategory =
  | "all"
  | "premium-supreme"
  | "deluxe-classic"
  | "pasta-lasagna"
  | "kottu"
  | "burgers-chicken"
  | "fried-rice"
  | "bites"
  | "drinks"
  | "desserts";

export type DietaryTag = "all" | "popular" | "spicy" | "seafood" | "budget";

/** A size, rice type or flavour the guest must pick, with its own price */
export interface MenuOption {
  label: string;
  price: number;
}

export interface MenuItem {
  id: string;
  name: string;
  category: MenuCategory;
  tier: string;
  /** Lowest price; equals the first option when options exist */
  price: number;
  options?: MenuOption[];
  /** Optional paid extras */
  addons?: MenuOption[];
  desc: string;
  tags: string[];
  badge: string;
  /** Omitted when there is no real photo of the dish yet */
  img?: string;
}

export interface CartItem {
  id: string;
  name: string;
  price: number;
  qty: number;
}

export type OrderMode = "Dine-In" | "Takeaway" | "Delivery";

export interface CustomTopping {
  name: string;
  price: number;
}

export interface CustomPizzaState {
  size: string;
  sizePrice: number;
  crust: string;
  crustPrice: number;
  spice: string;
  toppings: CustomTopping[];
}

export interface ReservationFormData {
  name: string;
  phone: string;
  date: string;
  time: string;
  guests: string;
  seating: string;
  occasion: string;
  notes: string;
}
