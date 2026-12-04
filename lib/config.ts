// UNCONFIRMED: prices are rough Chennai estimates from the demo (1 Dec 2026). Sibhi must confirm them before residents rely on them.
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
export const SERVICES = [
  { key: 'repairs', name: 'Home repairs', image: '/images/services/repairs.webp', href: null },
  { key: 'groceries', name: 'Groceries & vegetables', image: '/images/services/groceries.webp', href: '/groceries', eta: 'By 8 AM' },
  { key: 'ride', name: 'Book a ride', image: '/images/services/ride.webp', href: '/ride' },
  { key: 'cleaning', name: 'House cleaning', image: '/images/services/cleaning.webp', href: '/book/cleaning' },
  { key: 'laundry', name: 'Laundry', image: '/images/services/laundry.webp', href: '/book/laundry' },
  { key: 'ac', name: 'AC service', image: '/images/services/ac.webp', href: '/book/ac' },
  { key: 'pest', name: 'Pest control', image: '/images/services/pest.webp', href: '/book/pest' },
  { key: 'health', name: 'Health at home', image: '/images/services/health.webp', href: '/book/health' },
] as const
export const serviceImage = (key: string) => SERVICES.find((s) => s.key === key)?.image ?? SERVICES[0].image

// Services you pick packages for (cleaning, laundry, AC, pest control). All prices are demo estimates.
export type Pack = { id: string; name: string; price: number; time: string; includes: string[] }
export type Option = { key: string; name: string; image: string; packs: Pack[] }
export type BookableService = { key: string; name: string; intro: string; options: Option[]; health?: boolean }
const IMG = '/images/options/'
export const BOOKABLE: BookableService[] = [
  {
    key: 'cleaning', name: 'House cleaning', intro: 'Pick what to clean. The team confirms the final price on a call before they arrive.',
    options: [
      { key: 'kitchen', name: 'Kitchen', image: IMG + 'cleaning-kitchen.webp', packs: [
        { id: 'k-basic', name: 'Kitchen clean', price: 499, time: '1.5 hrs', includes: ['Counters, sink and stove top wiped', 'Floor mopped', 'Outside of cabinets cleaned'] },
        { id: 'k-deep', name: 'Kitchen deep clean', price: 899, time: '3 hrs', includes: ['Chimney, hob and wall tiles degreased', 'Cabinets cleaned inside and out', 'Sink and counters scrubbed'] },
      ] },
      { key: 'bathroom', name: 'Bathroom', image: IMG + 'cleaning-bathroom.webp', packs: [
        { id: 'b-one', name: 'Bathroom deep clean', price: 499, time: '1 hr', includes: ['Tiles and floor scrubbed', 'Toilet, basin and taps cleaned', 'Mirror and fittings wiped'] },
        { id: 'b-two', name: 'Two bathrooms', price: 899, time: '2 hrs', includes: ['Same as one bathroom, done twice', 'Cheaper than booking two separately'] },
      ] },
      { key: 'home', name: 'Whole home', image: IMG + 'cleaning-home.webp', packs: [
        { id: 'h-1', name: '1 BHK deep clean', price: 2499, time: '5 hrs', includes: ['All rooms swept and mopped', 'Kitchen and bathroom cleaned', 'Windows and fans dusted'] },
        { id: 'h-2', name: '2 BHK deep clean', price: 3499, time: '6 hrs', includes: ['All rooms swept and mopped', 'Kitchen and bathrooms cleaned', 'Windows and fans dusted'] },
        { id: 'h-3', name: '3 BHK deep clean', price: 4499, time: '8 hrs', includes: ['All rooms swept and mopped', 'Kitchen and bathrooms cleaned', 'Windows and fans dusted'] },
      ] },
      { key: 'sofa', name: 'Sofa and carpet', image: IMG + 'cleaning-sofa.webp', packs: [
        { id: 's-3', name: 'Sofa shampoo, 3 seats', price: 599, time: '1 hr', includes: ['Vacuumed and shampooed', 'Stains treated'] },
        { id: 's-5', name: 'Sofa shampoo, 5 seats', price: 899, time: '1.5 hrs', includes: ['Vacuumed and shampooed', 'Stains treated'] },
        { id: 's-c', name: 'Carpet cleaning', price: 399, time: '45 mins', includes: ['Vacuumed and shampooed', 'Price is per carpet'] },
      ] },
    ],
  },
  {
    key: 'laundry', name: 'Laundry', intro: 'We pick up from the address and bring it back within 24 hours. Weights are checked at pickup.',
    options: [
      { key: 'fold', name: 'Wash and fold', image: IMG + 'laundry-fold.webp', packs: [
        { id: 'f-5', name: 'Wash and fold, up to 5 kg', price: 350, time: 'Back in 24 hrs', includes: ['Washed and dried', 'Folded and packed'] },
        { id: 'f-10', name: 'Wash and fold, up to 10 kg', price: 650, time: 'Back in 24 hrs', includes: ['Washed and dried', 'Folded and packed'] },
      ] },
      { key: 'washiron', name: 'Wash and iron', image: IMG + 'laundry-washiron.webp', packs: [
        { id: 'w-5', name: 'Wash and iron, up to 5 kg', price: 450, time: 'Back in 24 hrs', includes: ['Washed and dried', 'Ironed and packed'] },
        { id: 'w-10', name: 'Wash and iron, up to 10 kg', price: 850, time: 'Back in 24 hrs', includes: ['Washed and dried', 'Ironed and packed'] },
      ] },
      { key: 'iron', name: 'Ironing only', image: IMG + 'laundry-iron.webp', packs: [
        { id: 'i-10', name: 'Ironing, 10 clothes', price: 100, time: 'Back in 12 hrs', includes: ['Ironed and folded'] },
        { id: 'i-25', name: 'Ironing, 25 clothes', price: 225, time: 'Back in 12 hrs', includes: ['Ironed and folded'] },
      ] },
      { key: 'blankets', name: 'Blankets and bedsheets', image: IMG + 'laundry-blankets.webp', packs: [
        { id: 'bl-s', name: 'Bedsheet set', price: 120, time: 'Back in 24 hrs', includes: ['Sheet and pillow covers washed and ironed'] },
        { id: 'bl-b', name: 'Blanket or comforter', price: 250, time: 'Back in 48 hrs', includes: ['Washed and dried', 'Price is per blanket'] },
      ] },
    ],
  },
  {
    key: 'ac', name: 'AC service', intro: 'For split ACs. The technician tells you the repair cost before starting, and you pay after the work is done.',
    options: [
      { key: 'service', name: 'Servicing', image: IMG + 'ac-service.webp', packs: [
        { id: 'a-reg', name: 'Regular service', price: 499, time: '45 mins', includes: ['Filters and coils cleaned', 'Cooling and drain checked'] },
        { id: 'a-deep', name: 'Deep service with jet wash', price: 799, time: '1 hr', includes: ['Indoor unit washed with a jet', 'Outdoor unit cleaned', 'Cooling and drain checked'] },
      ] },
      { key: 'repair', name: 'Repair', image: IMG + 'ac-repair.webp', packs: [
        { id: 'r-cool', name: 'Not cooling check-up', price: 299, time: '45 mins', includes: ['Visit charge. Repair cost is quoted before any work starts'] },
        { id: 'r-leak', name: 'Water leakage repair', price: 399, time: '1 hr', includes: ['Drain pipe cleared and checked'] },
        { id: 'r-gas', name: 'Gas refill and leak check', price: 1799, time: '1.5 hrs', includes: ['Gas topped up', 'Leaks checked'] },
      ] },
      { key: 'install', name: 'Install or remove', image: IMG + 'ac-install.webp', packs: [
        { id: 'n-in', name: 'Split AC installation', price: 1499, time: '2 hrs', includes: ['Indoor and outdoor unit fitted', 'Pipes and wiring not included'] },
        { id: 'n-out', name: 'Split AC removal', price: 699, time: '1.5 hrs', includes: ['Gas safely collected', 'Units taken down'] },
      ] },
    ],
  },
  {
    key: 'pest', name: 'Pest control', intro: 'The technician inspects first and tells you the treatment before starting.',
    options: [
      { key: 'cockroach', name: 'Cockroaches and ants', image: IMG + 'pest-cockroach.webp', packs: [
        { id: 'c-1', name: 'Cockroach and ant gel treatment, 1 BHK', price: 899, time: '1 hr', includes: ['Kitchen and bathrooms treated', 'Gel applied in cracks and corners'] },
        { id: 'c-2', name: 'Cockroach and ant gel treatment, 2 BHK', price: 1199, time: '1.5 hrs', includes: ['Kitchen and bathrooms treated', 'Gel applied in cracks and corners'] },
      ] },
      { key: 'mosquito', name: 'Mosquitoes', image: IMG + 'pest-mosquito.webp', packs: [
        { id: 'm-home', name: 'Mosquito spray, home', price: 799, time: '1 hr', includes: ['All rooms and balcony sprayed', 'Keep windows closed for 1 hour after'] },
        { id: 'm-out', name: 'Mosquito spray, garden or terrace', price: 499, time: '45 mins', includes: ['Outdoor area sprayed'] },
      ] },
      { key: 'general', name: 'Inspection', image: IMG + 'pest-general.webp', packs: [
        { id: 'g-ins', name: 'Home inspection', price: 299, time: '45 mins', includes: ['Visit charge. Treatment for termites, rats or bed bugs is quoted after the inspection'] },
      ] },
    ],
  },
  {
    // Health at home: a plain booking only. No medical details are collected (plan section 7), so the form has no free-text box.
    key: 'health', name: 'Health at home', health: true,
    intro: 'Book a visit and the team will call you to confirm. Please do not type medical details in this app.',
    options: [
      { key: 'physio', name: 'Physiotherapy', image: IMG + 'health-physio.webp', packs: [
        { id: 'p-1', name: 'Physiotherapy session at home', price: 800, time: '45 mins', includes: ['One session at your address', 'Booked by phone after you confirm'] },
        { id: 'p-5', name: 'Package of 5 sessions', price: 3500, time: '45 mins each', includes: ['Five sessions at your address', 'Dates fixed together on a call'] },
      ] },
      { key: 'vitals', name: 'Vitals check', image: IMG + 'health-vitals.webp', packs: [
        { id: 'v-1', name: 'Vitals check visit', price: 299, time: '20 mins', includes: ['Blood pressure, pulse, oxygen level and temperature measured', 'Readings written down for you'] },
        { id: 'v-4', name: 'Weekly vitals check, 4 visits', price: 999, time: '20 mins each', includes: ['One visit a week for 4 weeks', 'Readings written down for you'] },
      ] },
      { key: 'checkup', name: 'Health checkup', image: IMG + 'health-checkup.webp', packs: [
        { id: 'c-b', name: 'Basic health checkup', price: 999, time: 'About 30 mins', includes: ['Samples collected at home', 'Reports come from the lab'] },
        { id: 'c-f', name: 'Full body checkup', price: 1999, time: 'About 45 mins', includes: ['Samples collected at home', 'Reports come from the lab'] },
      ] },
      { key: 'blood', name: 'Blood tests', image: IMG + 'health-blood.webp', packs: [
        { id: 'bt-s', name: 'Blood sugar test', price: 150, time: '15 mins', includes: ['Sample collected at home'] },
        { id: 'bt-h', name: 'Haemoglobin (Hb) test', price: 150, time: '15 mins', includes: ['Sample collected at home'] },
        { id: 'bt-l', name: 'Lipid profile', price: 500, time: '15 mins', includes: ['Sample collected at home', 'Fasting may be needed. The team will tell you'] },
      ] },
      { key: 'medicine', name: 'Medicine delivery', image: IMG + 'health-medicine.webp', packs: [
        { id: 'm-d', name: 'Medicine delivery from a nearby pharmacy', price: 40, time: 'Same day', includes: ['Delivery charge only. Medicines are billed separately', 'Send your prescription on WhatsApp after you book'] },
      ] },
    ],
  },
]
export const startingPrice = (s: BookableService) => Math.min(...s.options.flatMap((o) => o.packs.map((p) => p.price)))

export const REPAIR_TYPES = [
  { key: 'plumbing', image: '/images/options/repair-plumbing.webp', name: 'Plumbing', icon: 'pipe', visit: 199, issues: ['Tap leaking', 'Drain blocked', 'Toilet flush', 'Water motor / tank'] },
  { key: 'electrical', image: '/images/options/repair-electrical.webp', name: 'Electrical', icon: 'lightning', visit: 199, issues: ['Fan not working', 'Switch / socket', 'Light fitting', 'Power trip / MCB'] },
  { key: 'carpentry', image: '/images/options/repair-carpentry.webp', name: 'Carpentry', icon: 'hammer', visit: 249, issues: ['Door / lock', 'Cupboard hinge', 'Furniture repair', 'Curtain rod'] },
]

// Demo fares, rough Chennai estimates (Sibhi approved demo prices 1 Dec 2026).
export const VEHICLES = [
  { key: 'Auto', photo: '/assets/vehicles/auto.jpg', from: 50, seats: 3, note: 'Cheapest for short trips' },
  { key: 'Mini', photo: '/assets/vehicles/mini.jpg', from: 120, seats: 4, note: 'Small AC car' },
  { key: 'Sedan', photo: '/assets/vehicles/sedan.jpg', from: 150, seats: 4, note: 'Roomy AC car, big boot' },
  { key: 'SUV', photo: '/assets/vehicles/suv.jpg', from: 220, seats: 6, note: 'For family trips and luggage' },
]

// Coming soon: Nithya's list of services to add (answers [OPEN-8]). Not bookable. Spelling tidied, wording kept.
// Already live, so not repeated: home cleaning, washing clothes, ironing, and (since the demo) physiotherapy, vitals, health checkup, blood tests and medicine delivery under Health at home.
export type SoonItem = { name: string; icon: string }
export const COMING_SOON: { group: string; items: SoonItem[] }[] = [
  { group: 'Personal care', items: [
    { name: 'Hair cut services', icon: 'scissors' }, { name: 'Massage', icon: 'massage' },
  ] },
  { group: 'Home and errands', items: [
    { name: 'Home cooking', icon: 'cooking' }, { name: 'Pet care', icon: 'paw' }, { name: 'Gardening support', icon: 'plant' },
    { name: 'Auto mobile care', icon: 'car' }, { name: 'Document filling services', icon: 'file' }, { name: 'Printing services', icon: 'printer' },
  ] },
  { group: 'Faith and community', items: [
    { name: 'Bhajans / Prayer meeting', icon: 'music' }, { name: 'Ritual services at home', icon: 'fire' }, { name: 'Sastrigal services', icon: 'book' },
    { name: 'Flower selling during functions', icon: 'flower' }, { name: 'Recreation events organising', icon: 'confetti' },
  ] },
]

export const serviceName = (key: string) => SERVICES.find((s) => s.key === key)?.name ?? key
export const money = (n: number) => `₹${n.toLocaleString('en-IN')}`

// Every rate the admin dashboard can change. Saved rates (Supabase `prices`) are applied over the built-in ones
// above by applyRates, so screens keep reading GROCERY_ITEMS, BOOKABLE, etc. as before.
export type Rate = { id: string; group: string; label: string; get: () => number; set: (n: number) => void }
export const RATES: Rate[] = [
  ...GROCERY_ITEMS.map((i) => ({ id: `grocery:${i.id}`, group: 'Groceries & vegetables', label: `${i.name} (${i.unit})`, get: () => i.price, set: (n: number) => { i.price = n } })),
  ...PRICES.groceries.map((c) => ({ id: 'grocery-fee', group: 'Groceries & vegetables', label: c.label, get: () => c.amount, set: (n: number) => { c.amount = n } })),
  ...REPAIR_TYPES.map((r) => ({ id: `repair:${r.key}`, group: 'Home repairs', label: `${r.name} visit charge`, get: () => r.visit, set: (n: number) => { r.visit = n } })),
  ...VEHICLES.map((v) => ({ id: `ride:${v.key}`, group: 'Book a ride', label: `${v.key}, starting fare`, get: () => v.from, set: (n: number) => { v.from = n } })),
  ...BOOKABLE.flatMap((s) => s.options.flatMap((o) => o.packs.map((p) => ({ id: `pack:${s.key}:${p.id}`, group: s.name, label: `${o.name} · ${p.name}`, get: () => p.price, set: (n: number) => { p.price = n } })))),
]
const BUILT_IN = Object.fromEntries(RATES.map((r) => [r.id, r.get()]))
export const builtInRate = (id: string) => BUILT_IN[id]
/** Puts saved rates in place; any rate without a saved value goes back to its built-in price. */
export function applyRates(saved: Record<string, number>) {
  for (const r of RATES) r.set(Number.isInteger(saved[r.id]) && saved[r.id] >= 0 ? saved[r.id] : BUILT_IN[r.id])
}
