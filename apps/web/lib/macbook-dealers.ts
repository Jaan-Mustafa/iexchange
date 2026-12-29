export type MacbookDealer = {
  name: string;
  rating: number;
  reviews?: number;
  speciality: string;
  address: string;
  phone: string;
  website?: string;
  mapsUrl: string;
};

export type DealerArea = {
  area: string;
  blurb: string;
  dealers: MacbookDealer[];
};

export const MACBOOK_DEALERS: DealerArea[] = [
  {
    area: "SP Road (Nagarathpete)",
    blurb:
      "Bengaluru's old-school electronics market, the highest concentration of repair counters, refurbishers and laptop shops in the city. Go with a list, compare 2–3 shops, and test before paying.",
    dealers: [
      {
        name: "ApplecareX, Sales and Service",
        rating: 5.0,
        speciality: "Apple sales & service",
        address: "No 6, Asare, 2nd floor, 18th Main, 1st Cross Rd",
        phone: "079967 70143",
        website: "http://www.applecarex.in/",
        mapsUrl: "https://www.google.com/maps/place/ApplecareX+%7C+Sales+and+Service",
      },
      {
        name: "Eco Spark Technologies, MacBook & Laptop Sales/Service",
        rating: 5.0,
        speciality: "MacBook & laptop sales/service",
        address: "8, Malvalli Tank Bund Rd",
        phone: "097422 29617",
        mapsUrl: "https://www.google.com/maps/place/Eco+Spark+Technologies",
      },
      {
        name: "Lorentec, Refurbished Laptops & Desktops",
        rating: 5.0,
        speciality: "Refurbished laptops & desktops",
        address: "869, 1st Stage, opposite Sumathi Nursing Home",
        phone: "084948 13444",
        website: "https://lorentec.in/",
        mapsUrl: "https://www.google.com/maps/place/Lorentec",
      },
      {
        name: "VENIRA Laptop Circle",
        rating: 5.0,
        speciality: "Used laptops",
        address: "165, 1st Floor, Sampige Rd, 9th Cross",
        phone: "088671 65553",
        website: "https://www.laptopcircle.in/",
        mapsUrl: "https://www.google.com/maps/place/VENIRA+LAPTOP+CIRCLE",
      },
      {
        name: "Mac Techzone, MacBook Services",
        rating: 4.8,
        speciality: "MacBook sales & service",
        address: "1st Floor, Karthika Plaza, 67, Sadar Patrappa Rd",
        phone: "063636 26256",
        website: "https://nfc.dgtechsoln.com/mac-techzone/",
        mapsUrl: "https://www.google.com/maps/place/Mac+Techzone",
      },
    ],
  },
  {
    area: "Indiranagar",
    blurb:
      "The most convenient cluster if you live in east Bengaluru, several used-MacBook specialists and laptop stores along 100 Ft Road, CMH Road and 12th Main.",
    dealers: [
      {
        name: "Tech Pursuit, MacBook & Laptop Repair",
        rating: 5.0,
        reviews: 86,
        speciality: "MacBook & laptop repair + sales",
        address: "Chinmaya Mission Hospital Rd, opposite Titan Showroom",
        phone: "094493 53431",
        mapsUrl: "https://www.google.com/maps/place/Tech+Pursuit",
      },
      {
        name: "Genuine Macbooks",
        rating: 5.0,
        speciality: "MacBook specialist",
        address: "Ground floor, 1503, 2nd F Cross, Indiranagar",
        phone: "095394 71444",
        mapsUrl: "https://www.google.com/maps/place/Genuine+macbooks",
      },
      {
        name: "MojoMacStore",
        rating: 5.0,
        speciality: "Used MacBooks",
        address: "2nd Floor, No 130, Chithary House, 5th Main Rd",
        phone: "090369 15500",
        mapsUrl: "https://www.google.com/maps/place/MojoMacStore",
      },
      {
        name: "iPro Technologies, Used Laptops Store",
        rating: 4.8,
        speciality: "Used laptops",
        address: "234, Ground Floor, 16th Cross, 9th Main Rd",
        phone: "063637 25585",
        mapsUrl: "https://www.google.com/maps/place/iPro+Technologies",
      },
      {
        name: "Agnisio Smartphone & MacBook Repair Center",
        rating: 4.8,
        speciality: "MacBook repair & sales",
        address: "27th Main Rd",
        phone: "099802 11855",
        website: "https://agnisio.com/",
        mapsUrl: "https://www.google.com/maps/place/Agnisio",
      },
    ],
  },
  {
    area: "Jayanagar",
    blurb:
      "A quieter alternative to SP Road with several established refurbishers and second-hand laptop shops around 4th Block and 11th Main.",
    dealers: [
      {
        name: "MOBBIFY, Used Phone Store",
        rating: 4.9,
        speciality: "Second-hand phones & gadgets",
        address: "301/3, 10th Main Rd, opposite Ambika Grand",
        phone: "084314 44049",
        mapsUrl: "https://www.google.com/maps/place/MOBBIFY",
      },
      {
        name: "Refurb-Zone Private Limited",
        rating: 4.9,
        speciality: "Used/refurbished computers",
        address: "31/1, 15th Cross, 11th Main Rd",
        phone: "082770 02277",
        website: "https://refurb-zone.com/",
        mapsUrl: "https://www.google.com/maps/place/Refurb-Zone",
      },
      {
        name: "Techno World",
        rating: 5.0,
        speciality: "Used laptops & computers",
        address: "1702, 10th Main, 2nd Block, Srinivasa Nagar",
        phone: "095385 68586",
        website: "https://www.instagram.com/techno_world_bng/",
        mapsUrl: "https://www.google.com/maps/place/Techno+World",
      },
      {
        name: "Computer Shop JL Solutions",
        rating: 4.9,
        speciality: "Used computers",
        address: "5th Block, 247/12, 67th Cross Rd, 12th Main Rd",
        phone: "074111 86672",
        mapsUrl: "https://www.google.com/maps/place/Computer+Shop+JL+Solutions",
      },
      {
        name: "E-Refurb Technologies, Sales Unit",
        rating: 4.7,
        speciality: "Refurbished laptop sales",
        address: "1st Floor, Industrial Estate, 785, 4th Main Rd",
        phone: "098860 06601",
        website: "http://www.erefurb.in/",
        mapsUrl: "https://www.google.com/maps/place/E-Refurb+Technologies",
      },
    ],
  },
  {
    area: "Koramangala",
    blurb:
      "Handy if you're in south-east Bengaluru, a few solid used-laptop shops around 80 Ft Road and Ejipura.",
    dealers: [
      {
        name: "Laptops24",
        rating: 5.0,
        speciality: "Used laptops",
        address: "Hermain Complex, 933, 16th Main Rd, near Udupi Garden",
        phone: "063520 60903",
        website: "https://www.laptops24.in/",
        mapsUrl: "https://www.google.com/maps/place/Laptops24",
      },
      {
        name: "LaptopEx, Bangalore Head Office",
        rating: 4.9,
        speciality: "Used laptops",
        address: "Basement, 78, 14th Main Rd",
        phone: "093535 07300",
        website: "https://www.laptopex.com/second-hand-laptop-in-bangalore/",
        mapsUrl: "https://www.google.com/maps/place/LaptopEx",
      },
      {
        name: "RG Computers, Used Laptop Store Koramangala",
        rating: 4.8,
        speciality: "Used laptops",
        address: "21, Ejipura Main Rd, near 23rd Cross Rd",
        phone: "088619 28886",
        website: "https://www.rgcomputers.in/",
        mapsUrl: "https://www.google.com/maps/place/RG+Computers",
      },
    ],
  },
  {
    area: "Whitefield / ITPL",
    blurb:
      "East Bengaluru's IT corridor has its own set of laptop shops, great if you want to avoid a trip to SP Road.",
    dealers: [
      {
        name: "Laptone Tech Solutions",
        rating: 4.9,
        speciality: "Used laptops",
        address: "161, 4th Main Rd, Whitefield",
        phone: "090003 64622",
        website: "https://laptoneservices.com/",
        mapsUrl: "https://www.google.com/maps/place/Laptone+Tech+Solutions",
      },
      {
        name: "i for Apple",
        rating: 4.9,
        speciality: "Apple laptop store",
        address: "ITPL Main Rd, opposite Bharat Petrol Pump, Rajpalya",
        phone: "099000 03894",
        website: "https://iforapple.in/",
        mapsUrl: "https://www.google.com/maps/place/i+for+Apple",
      },
      {
        name: "NextGen Gadgets, We Buy Used Gadgets",
        rating: 4.8,
        speciality: "Used gadgets & laptops",
        address: "11th Cross, ITPL Main Rd, above Laddoos",
        phone: "097420 57770",
        website: "https://sellgadgets.in/",
        mapsUrl: "https://www.google.com/maps/place/NextGen+Gadgets",
      },
    ],
  },
  {
    area: "Around Bengaluru",
    blurb:
      "Nine more highly rated shops spread across the city, sorted by area so you can pick the closest.",
    dealers: [
      {
        name: "Laptop Outlet",
        rating: 5.0,
        speciality: "Used laptops",
        address: "1st Floor, 59/1, Cock Burn Rd, Shivajinagar",
        phone: "091102 86346",
        mapsUrl: "https://www.google.com/maps/place/Laptop+Outlet",
      },
      {
        name: "Laptop Waves",
        rating: 5.0,
        speciality: "Used laptops",
        address: "157, 10th Main Rd, Banashankari 1st Stage",
        phone: "096639 43526",
        mapsUrl: "https://www.google.com/maps/place/Laptop+waves",
      },
      {
        name: "Networkz",
        rating: 5.0,
        speciality: "Used computers",
        address: "10, 12th Cross, Shampura Main Rd, Malleshwaram",
        phone: "074110 82788",
        website: "https://networkz.co.in/",
        mapsUrl: "https://www.google.com/maps/place/Networkz",
      },
      {
        name: "LAPTOP OCEAN, Refurbished Laptops",
        rating: 5.0,
        speciality: "Refurbished laptops & services",
        address: "698, 1st Floor, 45/1, Varthur Main Rd, Marathahalli",
        phone: "078291 40205",
        mapsUrl: "https://www.google.com/maps/place/LAPTOP+OCEAN",
      },
      {
        name: "Refurbished Macbooks",
        rating: 5.0,
        speciality: "Refurbished MacBooks",
        address: "BNR Complex, opposite RBI Layout, JP Nagar",
        phone: "081473 84091",
        website: "https://techcititechnologies.in/",
        mapsUrl: "https://www.google.com/maps/place/Refurbished+Macbooks",
      },
      {
        name: "Renewed Store by Aarna Computers",
        rating: 4.9,
        speciality: "Certified refurbished laptops",
        address: "Sri Vinayaka Complex, No 6, 1st A Main Rd, Rajajinagar",
        phone: "078929 61747",
        website: "https://renewedstore.in/",
        mapsUrl: "https://www.google.com/maps/place/Renewed+Store+by+Aarna+Computers",
      },
      {
        name: "RG Computers Bellandur",
        rating: 4.9,
        speciality: "Used / pre-owned laptops",
        address: "Bellandur",
        phone: "091106 15686",
        website: "https://renewedlaptops.net/",
        mapsUrl: "https://www.google.com/maps/place/RG+Computers+Bellandur",
      },
      {
        name: "Saharacart, iPhone, MacBook & Watch",
        rating: 4.9,
        speciality: "Buys & sells Apple devices",
        address: "BTM Layout",
        phone: "080754 17274",
        website: "http://www.saharacart.in/",
        mapsUrl: "https://www.google.com/maps/place/Saharacart",
      },
      {
        name: "GreenGadgets Computer Store",
        rating: 4.9,
        speciality: "Used computers",
        address: "SLV Complex, BSF Reva Circle, Yelahanka",
        phone: "082962 78641",
        website: "http://www.greengadgetsindia.com/",
        mapsUrl: "https://www.google.com/maps/place/GreenGadgets",
      },
    ],
  },
];

export function telHref(phone: string): string {
  const digits = phone.replace(/\D/g, "");
  const national = digits.startsWith("0") ? digits.slice(1) : digits;
  return `tel:+91${national}`;
}
