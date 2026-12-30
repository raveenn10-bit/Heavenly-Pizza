import availableImages from "./menu-images.json";

export type CategoryId =
  | "pizza" | "burgers" | "wraps" | "pasta" | "kottu" | "fried-rice" | "crispy-chicken" | "bites"
  | "smoothies" | "fruit-juice" | "mocktails" | "bubble-tea" | "milkshakes" | "soft-drinks" | "desserts";
export type PizzaTier = "Premium" | "Supreme" | "Deluxe" | "Classic";
export type DietTag = "veg" | "spicy" | "seafood";

/** A size, portion or rice type with its own price, or a paid extra */
export interface MenuOption {
  label: string;
  price: number;
}

export interface MenuItem {
  slug: string;
  name: string;
  category: CategoryId;
  tier?: PizzaTier;
  /** Lowest price in LKR */
  price: number;
  options?: MenuOption[];
  addons?: MenuOption[];
  /** Only what the printed menu lists */
  ingredients?: string[];
  description?: string;
  tags?: DietTag[];
  /** Path without extension. The photo shows once the file exists, see PHOTOS.md */
  image: string;
}

export interface Category {
  id: CategoryId;
  name: string;
  blurb: string;
}

export const CATEGORIES: Category[] = [
  { id: "pizza", name: "Pizza", blurb: "Sixteen pizzas in Classic, Deluxe, Supreme and Premium, each in Medium or Large." },
  { id: "burgers", name: "Burgers", blurb: "Chicken burgers, plain, crispy or cheesy." },
  { id: "wraps", name: "Wraps", blurb: "Roasted or crispy chicken, wrapped to go." },
  { id: "pasta", name: "Pasta & Lasagna", blurb: "Cheesy pasta, carbonara and chicken lasagna." },
  { id: "kottu", name: "Cheese Kottu", blurb: "The Sri Lankan favourite, finished with cheese." },
  { id: "fried-rice", name: "Fried Rice", blurb: "Basmati or Keeri Samba, in Medium or Large." },
  { id: "crispy-chicken", name: "Crispy Chicken", blurb: "By the piece, by four, or as bites." },
  { id: "bites", name: "Bites", blurb: "Fries, omelettes and devilled chicken to share." },
  { id: "smoothies", name: "Smoothies", blurb: "Mango and pineapple." },
  { id: "fruit-juice", name: "Fruit Juice", blurb: "Mango, pineapple and passion fruit." },
  { id: "mocktails", name: "Mocktails", blurb: "Mojitos, Blue Lagoon and Shirley Temple, all alcohol-free." },
  { id: "bubble-tea", name: "Bubble Tea", blurb: "Chocolate, strawberry, vanilla and caramel." },
  { id: "milkshakes", name: "Milkshakes", blurb: "Chocolate, strawberry and vanilla." },
  { id: "soft-drinks", name: "Soft Drinks", blurb: "Cold drinks and bottled water." },
  { id: "desserts", name: "Desserts", blurb: "Ice cream and lava cake." },
];

export const PIZZA_TIERS: PizzaTier[] = ["Classic", "Deluxe", "Supreme", "Premium"];

const PIZZA_ADDONS: MenuOption[] = [
  { label: "Extra Cheese", price: 300 },
  { label: "Extra Meat", price: 300 },
];
const FRIES_ADDON: MenuOption[] = [{ label: "Extra French Fries", price: 250 }];

/** The 66 items and prices of the printed menu dated 10 December 2026 */
export const MENU: MenuItem[] = [
  {
    slug: "heavenly-mix-pizza",
    name: "Heavenly Mix Pizza",
    category: "pizza",
    tier: "Premium",
    price: 1900,
    options: [{ label: "Medium", price: 1900 }, { label: "Large", price: 2700 }],
    addons: PIZZA_ADDONS,
    ingredients: ["Cuttlefish", "Prawns", "Tuna", "Spicy chicken", "Sausage", "Cheese", "Bell pepper", "Black olives", "Onion", "Olive oil", "Dried oregano"],
    tags: ["seafood", "spicy"],
    image: "/images/menu/pizza/premium/heavenly-mix-pizza",
  },
  {
    slug: "seafood-pizza",
    name: "Seafood Pizza",
    category: "pizza",
    tier: "Premium",
    price: 1650,
    options: [{ label: "Medium", price: 1650 }, { label: "Large", price: 2400 }],
    addons: PIZZA_ADDONS,
    ingredients: ["Cuttlefish", "Prawns", "Tuna", "Cheese", "Bell pepper", "Onion", "Olive oil", "Dried oregano"],
    tags: ["seafood"],
    image: "/images/menu/pizza/premium/seafood-pizza",
  },
  {
    slug: "double-chicken-pizza",
    name: "Double Chicken Pizza",
    category: "pizza",
    tier: "Supreme",
    price: 1450,
    options: [{ label: "Medium", price: 1450 }, { label: "Large", price: 2200 }],
    addons: PIZZA_ADDONS,
    ingredients: ["Spicy chicken", "Sausages", "Onion", "Cheese", "Bell pepper", "Olive oil", "Dried oregano"],
    tags: ["spicy"],
    image: "/images/menu/pizza/supreme/double-chicken-pizza",
  },
  {
    slug: "devilled-chicken-pizza",
    name: "Devilled Chicken Pizza",
    category: "pizza",
    tier: "Supreme",
    price: 1450,
    options: [{ label: "Medium", price: 1450 }, { label: "Large", price: 2200 }],
    addons: PIZZA_ADDONS,
    ingredients: ["Devilled chicken", "Capsicum", "Onion", "Cheese", "Olive oil", "Dried oregano"],
    tags: ["spicy"],
    image: "/images/menu/pizza/supreme/devilled-chicken-pizza",
  },
  {
    slug: "hot-and-spicy-chicken-pizza",
    name: "Hot & Spicy Chicken Pizza",
    category: "pizza",
    tier: "Supreme",
    price: 1450,
    options: [{ label: "Medium", price: 1450 }, { label: "Large", price: 2200 }],
    addons: PIZZA_ADDONS,
    ingredients: ["Spicy chicken", "Nai miris pickle", "Green chilli", "Cheese", "Olive oil", "Dried oregano"],
    tags: ["spicy"],
    image: "/images/menu/pizza/supreme/hot-and-spicy-chicken-pizza",
  },
  {
    slug: "twin-meat-delight-pizza",
    name: "Twin Meat Delight Pizza",
    category: "pizza",
    tier: "Supreme",
    price: 1450,
    options: [{ label: "Medium", price: 1450 }, { label: "Large", price: 2200 }],
    addons: PIZZA_ADDONS,
    ingredients: ["Chicken salami", "Sausages", "Onion", "Cheese", "Bell pepper", "Olive oil", "Dried oregano"],
    image: "/images/menu/pizza/supreme/twin-meat-delight-pizza",
  },
  {
    slug: "hawaiian-pizza",
    name: "Hawaiian Pizza",
    category: "pizza",
    tier: "Supreme",
    price: 1450,
    options: [{ label: "Medium", price: 1450 }, { label: "Large", price: 2200 }],
    addons: PIZZA_ADDONS,
    ingredients: ["Chicken ham", "Pineapple", "Cheese", "Onion", "Olive oil", "Bell pepper", "Dried oregano"],
    image: "/images/menu/pizza/supreme/hawaiian-pizza",
  },
  {
    slug: "bbq-pizza",
    name: "BBQ Pizza",
    category: "pizza",
    tier: "Supreme",
    price: 1450,
    options: [{ label: "Medium", price: 1450 }, { label: "Large", price: 2200 }],
    addons: PIZZA_ADDONS,
    ingredients: ["BBQ chicken", "Capsicum", "Onion", "Cheese", "Olive oil", "Dried oregano"],
    image: "/images/menu/pizza/supreme/bbq-pizza",
  },
  {
    slug: "tandoori-chicken-pizza",
    name: "Tandoori Chicken Pizza",
    category: "pizza",
    tier: "Deluxe",
    price: 1200,
    options: [{ label: "Medium", price: 1200 }, { label: "Large", price: 1900 }],
    addons: PIZZA_ADDONS,
    ingredients: ["Tandoori chicken", "Bell pepper", "Onion", "Cheese", "Olive oil", "Dried oregano"],
    image: "/images/menu/pizza/deluxe/tandoori-chicken-pizza",
  },
  {
    slug: "butter-chicken-pizza",
    name: "Butter Chicken Pizza",
    category: "pizza",
    tier: "Deluxe",
    price: 1200,
    options: [{ label: "Medium", price: 1200 }, { label: "Large", price: 1900 }],
    addons: PIZZA_ADDONS,
    ingredients: ["Butter chicken", "Onion", "Cheese", "Olive oil", "Dried oregano"],
    image: "/images/menu/pizza/deluxe/butter-chicken-pizza",
  },
  {
    slug: "spicy-chicken-pizza",
    name: "Spicy Chicken Pizza",
    category: "pizza",
    tier: "Deluxe",
    price: 1200,
    options: [{ label: "Medium", price: 1200 }, { label: "Large", price: 1900 }],
    addons: PIZZA_ADDONS,
    ingredients: ["Spicy chicken", "Green chilli", "Onion", "Cheese", "Olive oil", "Dried oregano"],
    tags: ["spicy"],
    image: "/images/menu/pizza/deluxe/spicy-chicken-pizza",
  },
  {
    slug: "heavenly-fresh-pizza",
    name: "Heavenly Fresh Pizza",
    category: "pizza",
    tier: "Deluxe",
    price: 1200,
    options: [{ label: "Medium", price: 1200 }, { label: "Large", price: 1900 }],
    addons: PIZZA_ADDONS,
    ingredients: ["Mushroom", "Onion", "Capsicum", "Sweet corn", "Tomato", "Bell pepper", "Cheese", "Olive oil", "Dried oregano"],
    tags: ["veg"],
    image: "/images/menu/pizza/deluxe/heavenly-fresh-pizza",
  },
  {
    slug: "sausage-pizza",
    name: "Sausage Pizza",
    category: "pizza",
    tier: "Classic",
    price: 1050,
    options: [{ label: "Medium", price: 1050 }, { label: "Large", price: 1650 }],
    addons: PIZZA_ADDONS,
    ingredients: ["Chicken sausages", "Onion", "Cheese", "Olive oil", "Bell pepper", "Dried oregano"],
    image: "/images/menu/pizza/classic/sausage-pizza",
  },
  {
    slug: "margherita-pizza",
    name: "Margherita Pizza",
    category: "pizza",
    tier: "Classic",
    price: 1050,
    options: [{ label: "Medium", price: 1050 }, { label: "Large", price: 1650 }],
    addons: PIZZA_ADDONS,
    ingredients: ["Cheese", "Tomato", "Bell pepper", "Onion", "Olive oil", "Dried oregano", "Fresh basil"],
    tags: ["veg"],
    image: "/images/menu/pizza/classic/margherita-pizza",
  },
  {
    slug: "chicken-salami-pizza",
    name: "Chicken Salami Pizza",
    category: "pizza",
    tier: "Classic",
    price: 1050,
    options: [{ label: "Medium", price: 1050 }, { label: "Large", price: 1650 }],
    addons: PIZZA_ADDONS,
    ingredients: ["Chicken salami", "Onion", "Cheese", "Bell pepper", "Olive oil", "Dried oregano"],
    image: "/images/menu/pizza/classic/chicken-salami-pizza",
  },
  {
    slug: "bolognese-pizza",
    name: "Bolognese Pizza",
    category: "pizza",
    tier: "Classic",
    price: 1050,
    options: [{ label: "Medium", price: 1050 }, { label: "Large", price: 1650 }],
    addons: PIZZA_ADDONS,
    ingredients: ["Chicken bolognese sauce", "Cheese", "Bell pepper", "Onion", "Dried oregano"],
    image: "/images/menu/pizza/classic/bolognese-pizza",
  },
  {
    slug: "chicken-burger",
    name: "Chicken Burger",
    category: "burgers",
    price: 650,
    addons: FRIES_ADDON,
    description: "Our chicken burger, simple and satisfying.",
    image: "/images/menu/burgers/chicken-burger",
  },
  {
    slug: "crispy-chicken-burger",
    name: "Crispy Chicken Burger",
    category: "burgers",
    price: 750,
    addons: FRIES_ADDON,
    description: "A burger with crispy fried chicken.",
    image: "/images/menu/burgers/crispy-chicken-burger",
  },
  {
    slug: "cheesy-chicken-burger",
    name: "Cheesy Chicken Burger",
    category: "burgers",
    price: 850,
    addons: FRIES_ADDON,
    description: "Our chicken burger with cheese.",
    image: "/images/menu/burgers/cheesy-chicken-burger",
  },
  {
    slug: "cheesy-crispy-chicken-burger",
    name: "Cheesy Crispy Chicken Burger",
    category: "burgers",
    price: 950,
    addons: FRIES_ADDON,
    description: "Crispy fried chicken and cheese in a burger.",
    image: "/images/menu/burgers/cheesy-crispy-chicken-burger",
  },
  {
    slug: "roasted-chicken-wrap",
    name: "Roasted Chicken Wrap",
    category: "wraps",
    price: 650,
    addons: FRIES_ADDON,
    description: "Roasted chicken in a soft wrap.",
    image: "/images/menu/wraps/roasted-chicken-wrap",
  },
  {
    slug: "crispy-chicken-wrap",
    name: "Crispy Chicken Wrap",
    category: "wraps",
    price: 750,
    addons: FRIES_ADDON,
    description: "Crispy chicken in a soft wrap.",
    image: "/images/menu/wraps/crispy-chicken-wrap",
  },
  {
    slug: "cheesy-pasta",
    name: "Cheesy Pasta",
    category: "pasta",
    price: 1200,
    description: "Pasta in a cheesy sauce.",
    image: "/images/menu/pasta/cheesy-pasta",
  },
  {
    slug: "carbonara-pasta",
    name: "Carbonara Pasta",
    category: "pasta",
    price: 1400,
    description: "Pasta in a creamy carbonara style.",
    image: "/images/menu/pasta/carbonara-pasta",
  },
  {
    slug: "chicken-lasagna",
    name: "Chicken Lasagna",
    category: "pasta",
    price: 950,
    description: "Baked lasagna with chicken.",
    image: "/images/menu/lasagna/chicken-lasagna",
  },
  {
    slug: "vege-cheese-kottu",
    name: "Vege Cheese Kottu",
    category: "kottu",
    price: 1500,
    description: "Vegetable kottu finished with cheese.",
    tags: ["veg"],
    image: "/images/menu/kottu/vege-cheese-kottu",
  },
  {
    slug: "chicken-cheese-kottu",
    name: "Chicken Cheese Kottu",
    category: "kottu",
    price: 1700,
    description: "Chicken kottu finished with cheese.",
    image: "/images/menu/kottu/chicken-cheese-kottu",
  },
  {
    slug: "seafood-cheese-kottu",
    name: "Seafood Cheese Kottu",
    category: "kottu",
    price: 1900,
    description: "Seafood kottu finished with cheese.",
    tags: ["seafood"],
    image: "/images/menu/kottu/seafood-cheese-kottu",
  },
  {
    slug: "mixed-cheese-kottu",
    name: "Mixed Cheese Kottu",
    category: "kottu",
    price: 2000,
    description: "Mixed kottu finished with cheese.",
    image: "/images/menu/kottu/mixed-cheese-kottu",
  },
  {
    slug: "vegetable-fried-rice",
    name: "Vegetable Fried Rice",
    category: "fried-rice",
    price: 500,
    options: [{ label: "Basmati, Medium", price: 650 }, { label: "Basmati, Large", price: 900 }, { label: "Keeri Samba, Medium", price: 500 }, { label: "Keeri Samba, Large", price: 700 }],
    description: "Fried rice with vegetables.",
    tags: ["veg"],
    image: "/images/menu/fried-rice/vegetable-fried-rice",
  },
  {
    slug: "egg-fried-rice",
    name: "Egg Fried Rice",
    category: "fried-rice",
    price: 700,
    options: [{ label: "Basmati, Medium", price: 900 }, { label: "Basmati, Large", price: 1100 }, { label: "Keeri Samba, Medium", price: 700 }, { label: "Keeri Samba, Large", price: 900 }],
    description: "Fried rice with egg.",
    image: "/images/menu/fried-rice/egg-fried-rice",
  },
  {
    slug: "chicken-fried-rice",
    name: "Chicken Fried Rice",
    category: "fried-rice",
    price: 850,
    options: [{ label: "Basmati, Medium", price: 1100 }, { label: "Basmati, Large", price: 1600 }, { label: "Keeri Samba, Medium", price: 850 }, { label: "Keeri Samba, Large", price: 1300 }],
    ingredients: ["Rice", "Eggs", "Chicken"],
    image: "/images/menu/fried-rice/chicken-fried-rice",
  },
  {
    slug: "seafood-fried-rice",
    name: "Seafood Fried Rice",
    category: "fried-rice",
    price: 1100,
    options: [{ label: "Basmati, Medium", price: 1400 }, { label: "Basmati, Large", price: 2000 }, { label: "Keeri Samba, Medium", price: 1100 }, { label: "Keeri Samba, Large", price: 1550 }],
    ingredients: ["Rice", "Eggs", "Cuttlefish", "Prawns", "Tuna"],
    tags: ["seafood"],
    image: "/images/menu/fried-rice/seafood-fried-rice",
  },
  {
    slug: "mixed-fried-rice",
    name: "Mixed Fried Rice",
    category: "fried-rice",
    price: 1200,
    options: [{ label: "Basmati, Medium", price: 1550 }, { label: "Basmati, Large", price: 2200 }, { label: "Keeri Samba, Medium", price: 1200 }, { label: "Keeri Samba, Large", price: 1800 }],
    ingredients: ["Rice", "Eggs", "Chicken", "Cuttlefish", "Prawns", "Tuna", "Sausage"],
    tags: ["seafood"],
    image: "/images/menu/fried-rice/mixed-fried-rice",
  },
  {
    slug: "crispy-chicken-fried-rice",
    name: "Crispy Chicken Fried Rice",
    category: "fried-rice",
    price: 1100,
    options: [{ label: "Basmati, Medium", price: 1100 }, { label: "Basmati, Large", price: 1700 }],
    ingredients: ["Basmati rice", "Eggs", "Crispy chicken"],
    image: "/images/menu/fried-rice/crispy-chicken-fried-rice",
  },
  {
    slug: "heavenly-special-rice",
    name: "Heavenly Special Rice",
    category: "fried-rice",
    price: 2500,
    options: [{ label: "2 persons", price: 2500 }, { label: "4 persons", price: 4800 }],
    ingredients: ["Basmati rice", "Eggs", "Crispy chicken"],
    image: "/images/menu/fried-rice/heavenly-special-rice",
  },
  {
    slug: "crispy-chicken-1-pc",
    name: "Crispy Chicken, 1 pc",
    category: "crispy-chicken",
    price: 450,
    description: "One piece of crispy fried chicken.",
    image: "/images/menu/crispy-chicken/crispy-chicken-1-pc",
  },
  {
    slug: "crispy-chicken-4-pcs",
    name: "Crispy Chicken, 4 pcs",
    category: "crispy-chicken",
    price: 1700,
    description: "Four pieces of crispy fried chicken.",
    image: "/images/menu/crispy-chicken/crispy-chicken-4-pcs",
  },
  {
    slug: "crispy-chicken-bites",
    name: "Crispy Chicken Bites",
    category: "crispy-chicken",
    price: 600,
    description: "Bite-size crispy fried chicken.",
    image: "/images/menu/crispy-chicken/crispy-chicken-bites",
  },
  {
    slug: "french-fries",
    name: "French Fries",
    category: "bites",
    price: 600,
    description: "Crispy potato fries.",
    image: "/images/menu/bites/french-fries",
  },
  {
    slug: "sri-lankan-omelette",
    name: "Sri Lankan Omelette",
    category: "bites",
    price: 600,
    description: "A Sri Lankan style omelette.",
    image: "/images/menu/bites/sri-lankan-omelette",
  },
  {
    slug: "cheesy-omelette",
    name: "Cheesy Omelette",
    category: "bites",
    price: 700,
    description: "An omelette with cheese.",
    image: "/images/menu/bites/cheesy-omelette",
  },
  {
    slug: "devilled-chicken",
    name: "Devilled Chicken",
    category: "bites",
    price: 1500,
    description: "Sri Lankan style devilled chicken.",
    tags: ["spicy"],
    image: "/images/menu/bites/devilled-chicken",
  },
  {
    slug: "mango-smoothie",
    name: "Mango Smoothie",
    category: "smoothies",
    price: 450,
    description: "A chilled mango smoothie.",
    image: "/images/menu/smoothies/mango-smoothie",
  },
  {
    slug: "pineapple-smoothie",
    name: "Pineapple Smoothie",
    category: "smoothies",
    price: 450,
    description: "A chilled pineapple smoothie.",
    image: "/images/menu/smoothies/pineapple-smoothie",
  },
  {
    slug: "mango-juice",
    name: "Mango Juice",
    category: "fruit-juice",
    price: 350,
    description: "Chilled mango juice.",
    image: "/images/menu/fruit-juice/mango-juice",
  },
  {
    slug: "pineapple-juice",
    name: "Pineapple Juice",
    category: "fruit-juice",
    price: 350,
    description: "Chilled pineapple juice.",
    image: "/images/menu/fruit-juice/pineapple-juice",
  },
  {
    slug: "passion-fruit-juice",
    name: "Passion Fruit Juice",
    category: "fruit-juice",
    price: 350,
    description: "Chilled passion fruit juice.",
    image: "/images/menu/fruit-juice/passion-fruit-juice",
  },
  {
    slug: "virgin-mojito",
    name: "Virgin Mojito",
    category: "mocktails",
    price: 450,
    description: "An alcohol-free mocktail, served over ice.",
    image: "/images/menu/mocktails/virgin-mojito",
  },
  {
    slug: "strawberry-mojito",
    name: "Strawberry Mojito",
    category: "mocktails",
    price: 500,
    description: "An alcohol-free mocktail, served over ice.",
    image: "/images/menu/mocktails/strawberry-mojito",
  },
  {
    slug: "passion-mojito",
    name: "Passion Mojito",
    category: "mocktails",
    price: 500,
    description: "An alcohol-free mocktail, served over ice.",
    image: "/images/menu/mocktails/passion-mojito",
  },
  {
    slug: "blue-lagoon",
    name: "Blue Lagoon",
    category: "mocktails",
    price: 650,
    description: "An alcohol-free mocktail, served over ice.",
    image: "/images/menu/mocktails/blue-lagoon",
  },
  {
    slug: "shirley-temple",
    name: "Shirley Temple",
    category: "mocktails",
    price: 650,
    description: "An alcohol-free mocktail, served over ice.",
    image: "/images/menu/mocktails/shirley-temple",
  },
  {
    slug: "chocolate-bubble-tea",
    name: "Chocolate Bubble Tea",
    category: "bubble-tea",
    price: 450,
    description: "Chocolate bubble tea with chewy pearls.",
    image: "/images/menu/bubble-tea/chocolate-bubble-tea",
  },
  {
    slug: "strawberry-bubble-tea",
    name: "Strawberry Bubble Tea",
    category: "bubble-tea",
    price: 450,
    description: "Strawberry bubble tea with chewy pearls.",
    image: "/images/menu/bubble-tea/strawberry-bubble-tea",
  },
  {
    slug: "vanilla-bubble-tea",
    name: "Vanilla Bubble Tea",
    category: "bubble-tea",
    price: 450,
    description: "Vanilla bubble tea with chewy pearls.",
    image: "/images/menu/bubble-tea/vanilla-bubble-tea",
  },
  {
    slug: "caramel-bubble-tea",
    name: "Caramel Bubble Tea",
    category: "bubble-tea",
    price: 450,
    description: "Caramel bubble tea with chewy pearls.",
    image: "/images/menu/bubble-tea/caramel-bubble-tea",
  },
  {
    slug: "chocolate-milkshake",
    name: "Chocolate Milkshake",
    category: "milkshakes",
    price: 400,
    description: "A creamy chocolate milkshake.",
    image: "/images/menu/milkshakes/chocolate-milkshake",
  },
  {
    slug: "strawberry-milkshake",
    name: "Strawberry Milkshake",
    category: "milkshakes",
    price: 400,
    description: "A creamy strawberry milkshake.",
    image: "/images/menu/milkshakes/strawberry-milkshake",
  },
  {
    slug: "vanilla-milkshake",
    name: "Vanilla Milkshake",
    category: "milkshakes",
    price: 400,
    description: "A creamy vanilla milkshake.",
    image: "/images/menu/milkshakes/vanilla-milkshake",
  },
  {
    slug: "coca-cola",
    name: "Coca Cola",
    category: "soft-drinks",
    price: 200,
    description: "Served chilled.",
    image: "/images/menu/soft-drinks/coca-cola",
  },
  {
    slug: "sprite",
    name: "Sprite",
    category: "soft-drinks",
    price: 200,
    description: "Served chilled.",
    image: "/images/menu/soft-drinks/sprite",
  },
  {
    slug: "pepsi",
    name: "Pepsi",
    category: "soft-drinks",
    price: 200,
    description: "Served chilled.",
    image: "/images/menu/soft-drinks/pepsi",
  },
  {
    slug: "water-bottle-1l",
    name: "Water Bottle 1L",
    category: "soft-drinks",
    price: 120,
    description: "One litre bottled water.",
    image: "/images/menu/soft-drinks/water-bottle-1l",
  },
  {
    slug: "ice-cream",
    name: "Ice Cream",
    category: "desserts",
    price: 300,
    description: "A cold, sweet finish.",
    image: "/images/menu/desserts/ice-cream",
  },
  {
    slug: "lava-cake",
    name: "Lava Cake",
    category: "desserts",
    price: 500,
    description: "Warm cake with a molten centre.",
    image: "/images/menu/desserts/lava-cake",
  },
];

const images = availableImages as Record<string, string>;

/** A food photo by its path under images/menu, such as "burgers/chicken-burger" */
export const menuPhoto = (path: string) => images[`/images/menu/${path}`] ?? `/images/menu/${path}.webp`;

/** The photo of an item, matching the chosen rice type or portion when there is one */
export const itemPhoto = (item: MenuItem, option?: MenuOption): string | undefined => {
  if (option?.label.startsWith("Keeri Samba")) return images[`${item.image}-keeri-samba`] ?? images[item.image];
  if (option?.label === "4 persons") return images[`${item.image}-4-persons`] ?? images[item.image];
  return images[item.image];
};

export const getItem = (slug: string): MenuItem => {
  const item = MENU.find((i) => i.slug === slug);
  if (!item) throw new Error(`Unknown menu item: ${slug}`);
  return item;
};

export const itemsIn = (category: CategoryId) => MENU.filter((i) => i.category === category);

export const formatLKR = (n: number) => `LKR ${n.toLocaleString("en-US")}`;

export const priceLabel = (item: MenuItem) =>
  (item.options?.some((o) => o.price !== item.price) ? "From " : "") + formatLKR(item.price);

export const summary = (item: MenuItem) =>
  item.description ?? item.ingredients?.filter((i) => !["Olive oil", "Dried oregano"].includes(i)).join(", ") ?? "";
