// DEMO DATA: made-up people and addresses for the resident feedback demo (Sibhi, 1 Dec 2026). Not real residents.
import type { Data } from './store'

export function demoData(): Data {
  const home = { id: 'a-home', label: 'Home', text: 'Flat 3B, Lakshmi Apartments, 2nd Main Road, Besant Nagar, Chennai 600090' }
  const amma = { id: 'a-amma', label: "Amma's home", text: '12, Kalakshetra Colony, Thiruvanmiyur, Chennai 600041' }
  const priya = { id: 'a-priya', label: "Priya's flat", text: 'B-204, Green Park Apartments, Velachery, Chennai 600042' }
  return {
    name: 'Ravi',
    addresses: [home],
    selectedId: home.id,
    members: [
      { id: 'm-amma', name: 'Kamala', relation: 'Amma', address: amma },
      { id: 'm-priya', name: 'Priya', relation: 'Sister', address: priya },
    ],
    requests: [
      { id: 'm-arun', name: 'Arun', relation: 'Cousin', address: { id: 'a-arun', label: "Arun's home", text: '7, Gandhi Street, Adyar, Chennai 600020' } },
    ],
    family: { name: "Ravi's family", code: 'SNDH42' },
    joinCode: null,
    orders: [
      {
        id: 'demo-1', service: 'groceries', title: 'Groceries & vegetables', href: '/groceries', forName: 'Kamala', address: amma,
        details: { 'Tomato (1 kg)': '× 1', 'Milk (500 ml)': '× 2', 'Ponni rice (1 kg)': '× 2' },
        bill: [{ label: 'Items', amount: 226 }, { label: 'Delivery fee', amount: 30 }],
        status: 'confirmed', createdAt: '2026-11-30T18:40:00+05:30',
      },
      {
        id: 'demo-2', service: 'repairs', title: 'Electrical', href: '/repairs/electrical', forName: 'Kamala', address: amma,
        details: { Issue: 'Fan not working', When: 'As soon as possible' },
        bill: [{ label: 'Visit charge', amount: 199 }],
        status: 'done', createdAt: '2026-11-27T10:15:00+05:30',
      },
      {
        id: 'demo-3', service: 'ride', title: 'Auto ride', href: '/ride', forName: 'Ravi', address: home,
        details: { Drop: 'Chennai Central', Vehicle: 'Auto', When: 'As soon as possible', Fare: 'From ₹50, pay the driver' },
        status: 'done', createdAt: '2026-11-22T08:05:00+05:30',
      },
    ],
  }
}
