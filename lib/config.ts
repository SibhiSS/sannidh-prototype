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

export type GroceryItem = { id: string; name: string; unit: string; price: number; icon: string; category: string }
export const GROCERY_ITEMS: GroceryItem[] = [
  { id: 'tomato', name: 'Tomato', unit: '1 kg', price: 40, icon: '/assets/3d/tomato.png', category: 'Vegetables & fruits' },
  { id: 'onion', name: 'Onion', unit: '1 kg', price: 45, icon: '/assets/3d/onion.png', category: 'Vegetables & fruits' },
  { id: 'potato', name: 'Potato', unit: '1 kg', price: 40, icon: '/assets/3d/potato.png', category: 'Vegetables & fruits' },
  { id: 'carrot', name: 'Carrot', unit: '500 g', price: 35, icon: '/assets/3d/carrot.png', category: 'Vegetables & fruits' },
  { id: 'beans', name: 'Beans', unit: '500 g', price: 40, icon: '/assets/3d/beans.png', category: 'Vegetables & fruits' },
  { id: 'coriander', name: 'Coriander leaves', unit: '1 bunch', price: 10, icon: '/assets/3d/coriander.png', category: 'Vegetables & fruits' },
  { id: 'banana', name: 'Banana', unit: '1 dozen', price: 60, icon: '/assets/3d/banana.png', category: 'Vegetables & fruits' },
  { id: 'milk', name: 'Milk', unit: '500 ml', price: 28, icon: '/assets/3d/milk.png', category: 'Dairy & eggs' },
  { id: 'curd', name: 'Curd', unit: '500 g', price: 40, icon: '/assets/3d/curd.png', category: 'Dairy & eggs' },
  { id: 'eggs', name: 'Eggs', unit: '6 pieces', price: 42, icon: '/assets/3d/eggs.png', category: 'Dairy & eggs' },
  { id: 'rice', name: 'Ponni rice', unit: '1 kg', price: 65, icon: '/assets/3d/rice.png', category: 'Rice, dal & oil' },
  { id: 'dal', name: 'Toor dal', unit: '1 kg', price: 160, icon: '/assets/3d/dal.png', category: 'Rice, dal & oil' },
  { id: 'atta', name: 'Wheat atta', unit: '1 kg', price: 55, icon: '/assets/3d/atta.png', category: 'Rice, dal & oil' },
  { id: 'oil', name: 'Groundnut oil', unit: '1 litre', price: 180, icon: '/assets/3d/oil.png', category: 'Rice, dal & oil' },
  { id: 'sugar', name: 'Sugar', unit: '1 kg', price: 45, icon: '/assets/3d/sugar.png', category: 'Rice, dal & oil' },
]

export const SERVICES = [
  { key: 'repairs', name: 'Home repairs', icon: '/assets/3d/repairs.png', href: null, badge: '60 mins', bg: 'bg-sky-100' },
  { key: 'groceries', name: 'Groceries & vegetables', icon: '/assets/3d/groceries.png', href: '/groceries', badge: 'By 8 AM', bg: 'bg-lime-100' },
  { key: 'ride', name: 'Book a ride', icon: '/assets/3d/ride.png', href: '/ride', badge: '5 mins', bg: 'bg-amber-100' },
] as const

export const REPAIR_TYPES = [
  { key: 'plumbing', name: 'Plumbing', icon: '/assets/3d/plumbing.png', visit: 199, issues: ['Tap leaking', 'Drain blocked', 'Toilet flush', 'Water motor / tank'] },
  { key: 'electrical', name: 'Electrical', icon: '/assets/3d/electrical.png', visit: 199, issues: ['Fan not working', 'Switch / socket', 'Light fitting', 'Power trip / MCB'] },
  { key: 'carpentry', name: 'Carpentry', icon: '/assets/3d/carpentry.png', visit: 249, issues: ['Door / lock', 'Cupboard hinge', 'Furniture repair', 'Curtain rod'] },
]

export const VEHICLES = [
  { key: 'Auto', icon: '/assets/3d/ride.png', from: 50, eta: 'About 4 mins away', seats: 3 },
  { key: 'Cab', icon: '/assets/3d/taxi.png', from: 150, eta: 'About 7 mins away', seats: 4 },
]

export const COMING_SOON = [
  { name: 'Medicine delivery', icon: '/assets/3d/medicine.png' },
  { name: 'Doctor visit', icon: '/assets/3d/doctor.png' },
  { name: 'Lab tests at home', icon: '/assets/3d/lab.png' },
  { name: 'House cleaning', icon: '/assets/3d/cleaning.png' },
  { name: 'Laundry', icon: '/assets/3d/laundry.png' },
  { name: 'Elder care', icon: '/assets/3d/eldercare.png' },
  { name: 'Pest control', icon: '/assets/3d/pest.png' },
  { name: 'AC service', icon: '/assets/3d/ac.png' },
]

export const serviceName = (key: string) => SERVICES.find((s) => s.key === key)?.name ?? key
export const money = (n: number) => `₹${n.toLocaleString('en-IN')}`
