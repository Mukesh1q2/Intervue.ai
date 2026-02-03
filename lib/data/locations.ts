export interface LocationData {
    continent: string;
    countries: {
        name: string;
        code: string; // ISO Code
        cities: string[];
    }[];
}

export const LOCATIONS: LocationData[] = [
    {
        continent: 'Asia',
        countries: [
            {
                name: 'India',
                code: 'IN',
                cities: ['Bangalore', 'Mumbai', 'Delhi', 'Gurgaon', 'Hyderabad', 'Chennai', 'Pune', 'Noida', 'Kolkata']
            },
            {
                name: 'Singapore',
                code: 'SG',
                cities: ['Singapore']
            },
            {
                name: 'Japan',
                code: 'JP',
                cities: ['Tokyo', 'Osaka', 'Kyoto']
            }
        ]
    },
    {
        continent: 'North America',
        countries: [
            {
                name: 'United States',
                code: 'US',
                cities: ['San Francisco', 'New York', 'Seattle', 'Austin', 'Boston', 'Los Angeles', 'Chicago']
            },
            {
                name: 'Canada',
                code: 'CA',
                cities: ['Toronto', 'Vancouver', 'Montreal']
            }
        ]
    },
    {
        continent: 'Europe',
        countries: [
            {
                name: 'United Kingdom',
                code: 'GB',
                cities: ['London', 'Manchester', 'Edinburgh']
            },
            {
                name: 'Germany',
                code: 'DE',
                cities: ['Berlin', 'Munich', 'Hamburg']
            },
            {
                name: 'Netherlands',
                code: 'NL',
                cities: ['Amsterdam', 'Rotterdam']
            }
        ]
    },
    {
        continent: 'Australia',
        countries: [
            {
                name: 'Australia',
                code: 'AU',
                cities: ['Sydney', 'Melbourne', 'Brisbane']
            }
        ]
    }
];

export const MAJOR_CITIES_FLAT = LOCATIONS.flatMap(c => c.countries.flatMap(co => co.cities));

// Helper to check if a location string matches any of our target locations
export const isTargetLocation = (location: string): boolean => {
    const loc = location.toLowerCase();
    return MAJOR_CITIES_FLAT.some(city => loc.includes(city.toLowerCase())) ||
        LOCATIONS.some(cont => cont.countries.some(country => loc.includes(country.name.toLowerCase())));
};
