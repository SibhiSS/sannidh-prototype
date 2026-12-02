// DEMO VALUES (Sibhi, 1 Dec 2026): prices are rough Chennai averages for the resident demo, not real quotes.
export const APP_NAME = 'Sannidh'
export const WHATSAPP_NUMBER = '919789662300' // [OPEN-2] digits only, with country code
export const CALL_NUMBER = '+919789662300' // [OPEN-3]

export type Charge = { label: string; amount: number }
// Extra charges added on the Confirm screen, keyed by service key.
export const PRICES: Record<string, Charge[]> = {
  groceries: [{ label: 'Delivery fee', amount: 30 }],
}

export const GROCERY_CUTOFF = 'Order by 9 PM, delivered by 8 AM tomorrow' // [PROPOSED-6]

export type GroceryItem = { id: string; name: string; unit: string; price: number; photo: string; category: string }
export const GROCERY_ITEMS: GroceryItem[] = [
  { id: 'tomato', name: 'Tomato', unit: '1 kg', price: 40, photo: '/assets/items/tomato.jpg', category: 'Vegetables & fruits' },
  { id: 'onion', name: 'Onion', unit: '1 kg', price: 45, photo: '/assets/items/onion.jpg', category: 'Vegetables & fruits' },
  { id: 'potato', name: 'Potato', unit: '1 kg', price: 40, photo: '/assets/items/potato.jpg', category: 'Vegetables & fruits' },
  { id: 'carrot', name: 'Carrot', unit: '500 g', price: 35, photo: '/assets/items/carrot.jpg', category: 'Vegetables & fruits' },
  { id: 'beans', name: 'Beans', unit: '500 g', price: 40, photo: '/assets/items/beans.jpg', category: 'Vegetables & fruits' },
  { id: 'coriander', name: 'Coriander leaves', unit: '1 bunch', price: 10, photo: '/assets/items/coriander.jpg', category: 'Vegetables & fruits' },
  { id: 'banana', name: 'Banana', unit: '1 dozen', price: 60, photo: '/assets/items/banana.jpg', category: 'Vegetables & fruits' },
  { id: 'milk', name: 'Milk', unit: '500 ml', price: 28, photo: '/assets/items/milk.jpg', category: 'Dairy & eggs' },
  { id: 'curd', name: 'Curd', unit: '500 g', price: 40, photo: '/assets/items/curd.jpg', category: 'Dairy & eggs' },
  { id: 'eggs', name: 'Eggs', unit: '6 pieces', price: 42, photo: '/assets/items/eggs.jpg', category: 'Dairy & eggs' },
  { id: 'rice', name: 'Ponni rice', unit: '1 kg', price: 65, photo: '/assets/items/rice.jpg', category: 'Rice, dal & oil' },
  { id: 'dal', name: 'Toor dal', unit: '1 kg', price: 160, photo: '/assets/items/dal.jpg', category: 'Rice, dal & oil' },
  { id: 'atta', name: 'Wheat atta', unit: '1 kg', price: 55, photo: '/assets/items/atta.jpg', category: 'Rice, dal & oil' },
  { id: 'oil', name: 'Groundnut oil', unit: '1 litre', price: 180, photo: '/assets/items/oil.jpg', category: 'Rice, dal & oil' },
  { id: 'sugar', name: 'Sugar', unit: '1 kg', price: 45, photo: '/assets/items/sugar.jpg', category: 'Rice, dal & oil' },
]

// image: cut-out photo on a transparent background, shown on the neutral tile colour.
// core: shown in Simple mode; the rest are hidden there so elderly users see three large tiles.
export const SERVICES = [
  { key: 'repairs', name: 'Home repairs', image: '/images/services/repairs.webp', href: null, eta: '60 mins', core: true },
  { key: 'groceries', name: 'Groceries & vegetables', image: '/images/services/groceries.webp', href: '/groceries', eta: 'By 8 AM', core: true },
  { key: 'ride', name: 'Book a ride', image: '/images/services/ride.webp', href: '/ride', eta: '5 mins', core: true },
  { key: 'cleaning', name: 'House cleaning', image: '/images/services/cleaning.webp', href: '/book/cleaning', eta: 'Today', core: false },
  { key: 'laundry', name: 'Laundry', image: '/images/services/laundry.webp', href: '/book/laundry', eta: '24 hrs', core: false },
  { key: 'ac', name: 'AC service', image: '/images/services/ac.webp', href: '/book/ac', eta: 'Same day', core: false },
  { key: 'pest', name: 'Pest control', image: '/images/services/pest.webp', href: '/book/pest', eta: 'Next day', core: false },
] as const
export const serviceImage = (key: string) => SERVICES.find((s) => s.key === key)?.image ?? SERVICES[0].image

// Booking details for the visit-style services (same flow as home repairs). Charges are demo estimates.
export type BookableService = { key: string; name: string; charge: { label: string; amount: number }; intro: string; question: string; issues: string[] }
export const BOOKABLE: BookableService[] = [
  { key: 'cleaning', name: 'House cleaning', charge: { label: 'Starting price', amount: 599 }, intro: 'Starting price shown. The team confirms the final price on a call before they arrive.', question: 'What needs cleaning?', issues: ['Kitchen', 'Bathrooms', 'Whole home', 'Sofa and carpet'] },
  { key: 'laundry', name: 'Laundry', charge: { label: 'Pickup charge', amount: 49 }, intro: 'We pick up from the address and bring it back within 24 hours. Washing is charged by weight.', question: 'What do you need?', issues: ['Wash and fold', 'Wash and iron', 'Ironing only', 'Blankets and bedsheets'] },
  { key: 'ac', name: 'AC service', charge: { label: 'Visit charge', amount: 299 }, intro: 'The technician tells you the repair cost before starting. You pay only after the work is done.', question: 'What is the problem?', issues: ['Regular servicing', 'Not cooling', 'Water leaking', 'Gas refill', 'New installation'] },
  { key: 'pest', name: 'Pest control', charge: { label: 'Inspection charge', amount: 299 }, intro: 'The technician inspects first and quotes the treatment before starting.', question: 'Which pest?', issues: ['Cockroaches', 'Mosquitoes', 'Ants', 'Termites', 'Rats'] },
]

export const REPAIR_TYPES = [
  { key: 'plumbing', name: 'Plumbing', icon: 'pipe', visit: 199, issues: ['Tap leaking', 'Drain blocked', 'Toilet flush', 'Water motor / tank'] },
  { key: 'electrical', name: 'Electrical', icon: 'lightning', visit: 199, issues: ['Fan not working', 'Switch / socket', 'Light fitting', 'Power trip / MCB'] },
  { key: 'carpentry', name: 'Carpentry', icon: 'hammer', visit: 249, issues: ['Door / lock', 'Cupboard hinge', 'Furniture repair', 'Curtain rod'] },
]

// Demo fares, rough Chennai estimates (Sibhi approved demo prices 1 Dec 2026).
export const VEHICLES = [
  { key: 'Auto', photo: '/assets/vehicles/auto.jpg', from: 50, eta: 'About 4 mins away', seats: 3, note: 'Cheapest for short trips' },
  { key: 'Mini', photo: '/assets/vehicles/mini.jpg', from: 120, eta: 'About 6 mins away', seats: 4, note: 'Small AC car' },
  { key: 'Sedan', photo: '/assets/vehicles/sedan.jpg', from: 150, eta: 'About 7 mins away', seats: 4, note: 'Roomy AC car, big boot' },
  { key: 'SUV', photo: '/assets/vehicles/suv.jpg', from: 220, eta: 'About 10 mins away', seats: 6, note: 'For family trips and luggage' },
]

// Health services are handled by other faculty contacts (plan section 2), so they stay text-only.
export const COMING_SOON = ['medicine delivery', 'doctor visits', 'lab tests', 'elder care']

export const serviceName = (key: string) => SERVICES.find((s) => s.key === key)?.name ?? key
export const money = (n: number) => `₹${n.toLocaleString('en-IN')}`
