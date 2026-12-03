/**
 * Centralized Service Categories for WorkBridge.
 * Future Supabase table: `service_categories`
 */
export const SERVICE_CATEGORIES = [
  {
    id: 'cat-electrician',
    name: 'Electrician',
    icon: 'Zap',
    description: 'Home wiring, MCB boards, inverter setup, motor repairs, and fault diagnostics.',
    startingRate: 350,
    imageUrl: 'https://images.unsplash.com/photo-1621905251189-08b45d6a269e?auto=format&fit=crop&w=600&q=80',
  },
  {
    id: 'cat-plumber',
    name: 'Plumber',
    icon: 'Wrench',
    description: 'Pipe fitting, borewell motor lines, bathroom fixtures, tank cleaning, and leak repair.',
    startingRate: 300,
    imageUrl: 'https://images.unsplash.com/photo-1607472586893-edb57bdc0e39?auto=format&fit=crop&w=600&q=80',
  },
  {
    id: 'cat-carpenter',
    name: 'Carpenter',
    icon: 'Hammer',
    description: 'Custom doors, wooden furniture, kitchen cabinets, locks, and farm shed woodwork.',
    startingRate: 450,
    imageUrl: 'https://images.unsplash.com/photo-1504148455328-c376907d081c?auto=format&fit=crop&w=600&q=80',
  },
  {
    id: 'cat-welder',
    name: 'Welder',
    icon: 'Flame',
    description: 'Iron gates, window grills, agricultural trolley repair, and steel truss fabrication.',
    startingRate: 500,
    imageUrl: 'https://images.unsplash.com/photo-1504328345606-18bbc8c9d7d1?auto=format&fit=crop&w=600&q=80',
  },
  {
    id: 'cat-fitter',
    name: 'Fitter',
    icon: 'Cog',
    description: 'Industrial machinery assembly, pipeline alignment, pump fitting, and metal fabrication.',
    startingRate: 450,
    imageUrl: 'https://images.unsplash.com/photo-1581092160562-40aa08e78837?auto=format&fit=crop&w=600&q=80',
  },
  {
    id: 'cat-painter',
    name: 'Painter',
    icon: 'Paintbrush',
    description: 'Interior and exterior wall painting, waterproofing, texture coats, and wood polish.',
    startingRate: 400,
    imageUrl: 'https://images.unsplash.com/photo-1589939705384-5185137a7f0f?auto=format&fit=crop&w=600&q=80',
  },
  {
    id: 'cat-mechanic',
    name: 'Mechanic',
    icon: 'Settings',
    description: 'Two-wheeler, car, tractor, and diesel water-pump servicing and roadside repair.',
    startingRate: 350,
    imageUrl: 'https://images.unsplash.com/photo-1619642751034-765dfdf7c58e?auto=format&fit=crop&w=600&q=80',
  },
  {
    id: 'cat-mason',
    name: 'Mason',
    icon: 'BrickWall',
    description: 'Brickwork, plastering, tile laying, compound walls, and home renovation masonry.',
    startingRate: 550,
    imageUrl: 'https://images.unsplash.com/photo-1541888946425-d81bb19240f5?auto=format&fit=crop&w=600&q=80',
  },
  {
    id: 'cat-ac-technician',
    name: 'AC Technician',
    icon: 'Wind',
    description: 'Split and window AC installation, gas refilling, deep jet servicing, and PCB repair.',
    startingRate: 499,
    imageUrl: 'https://images.unsplash.com/photo-1621905252507-b35492cc74b4?auto=format&fit=crop&w=600&q=80',
  },
  {
    id: 'cat-other',
    name: 'Other',
    icon: 'Briefcase',
    description: 'Solar panel installation, CCTV setup, RO water purifier service, and general helpers.',
    startingRate: 300,
    imageUrl: 'https://images.unsplash.com/photo-1581092918056-0c4c3acd3789?auto=format&fit=crop&w=600&q=80',
  },
];

export const CATEGORY_NAMES = SERVICE_CATEGORIES.map((c) => c.name);
