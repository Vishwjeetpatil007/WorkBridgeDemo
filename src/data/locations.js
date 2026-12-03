/**
 * Hierarchical Maharashtra Location Dataset (State -> District -> City/Town -> Village)
 * Used for cascading filters and profile location management.
 * Future Supabase table: `locations` or normalized columns on `profiles`.
 */
export const INDIA_LOCATIONS = [
  {
    state: 'Maharashtra',
    districts: [
      {
        district: 'Pune',
        cities: ['Pune', 'Baramati', 'Pimpri-Chinchwad', 'Junnar'],
        villages: ['Jejuri', 'Morgaon', 'Malegaon Bk', 'Supe', 'Narayangaon', 'Shirur'],
      },
      {
        district: 'Nashik',
        cities: ['Nashik', 'Sinnar', 'Malegaon', 'Igatpuri'],
        villages: ['Ozar', 'Pimpalgaon', 'Ghoti', 'Niphad', 'Yeola'],
      },
      {
        district: 'Satara',
        cities: ['Satara', 'Karad', 'Wai', 'Phaltan'],
        villages: ['Panchgani', 'Koregaon', 'Rahimatpur', 'Mahabaleshwar'],
      },
      {
        district: 'Kolhapur',
        cities: ['Kolhapur', 'Ichalkaranji', 'Jaysingpur'],
        villages: ['Panhala', 'Kagal', 'Gadhinglaj', 'Shirol'],
      },
      {
        district: 'Chhatrapati Sambhajinagar',
        cities: ['Chhatrapati Sambhajinagar', 'Paithan', 'Vaijapur'],
        villages: ['Khuldabad', 'Gangapur', 'Kannad', 'Sillod'],
      },
      {
        district: 'Nagpur',
        cities: ['Nagpur', 'Kamptee', 'Hingna'],
        villages: ['Ramtek', 'Umred', 'Saoner', 'Katol'],
      },
      {
        district: 'Ahilyanagar',
        cities: ['Ahilyanagar', 'Sangamner', 'Shrirampur'],
        villages: ['Shirdi', 'Rahata', 'Kopargaon', 'Parner'],
      },
      {
        district: 'Solapur',
        cities: ['Solapur', 'Pandharpur', 'Barshi'],
        villages: ['Akluj', 'Mohol', 'Akkalkot', 'Mangalwedha'],
      },
    ],
  },
];
