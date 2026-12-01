/**
 * Seed catalogue. Admin edits are saved on top of this in browser storage
 * (or in your API once SITE_CONFIG.apiBase is set).
 * Prices are in USD.
 */
window.SEED_DATA = {

  destinations: [
    {
      id: 'san-miguel', name: 'San Miguel', country: 'Mexico', region: 'Americas',
      image: 'assets/images/popular-1.webp', rating: 4,
      text: 'A picturesque colonial town known for its vibrant culture, colourful streets and historic charm.'
    },
    {
      id: 'dubai', name: 'Burj Khalifa', country: 'Dubai', region: 'Middle East',
      image: 'assets/images/popular-2.webp', rating: 3.5,
      text: 'The tallest building in the world offers breathtaking views and is a symbol of modern architecture.'
    },
    {
      id: 'kyoto', name: 'Kyoto Temples', country: 'Japan', region: 'Asia',
      image: 'assets/images/popular-3.webp', rating: 5,
      text: 'Historic temples with traditional architecture and peaceful retreats amid lush gardens.'
    },
    {
      id: 'bali', name: 'Bali', country: 'Indonesia', region: 'Asia',
      image: 'assets/images/banner.webp', rating: 5,
      text: 'Water temples, rice terraces and beach villas — the island of the gods.'
    },
    {
      id: 'phong-nha', name: 'Phong Nha', country: 'Vietnam', region: 'Asia',
      image: 'assets/images/package-2.webp', rating: 4.5,
      text: 'Home to Hang Son Doong, the largest cave on Earth, and jungle-covered limestone karsts.'
    },
    {
      id: 'santorini', name: 'Santorini', country: 'Greece', region: 'Europe',
      image: 'assets/images/package-3.webp', rating: 5,
      text: 'Whitewashed villages, blue domes and the most famous sunsets in the Aegean.'
    },
    {
      id: 'rome', name: 'Rome', country: 'Italy', region: 'Europe',
      image: 'assets/images/gallery-5.webp', rating: 4.5,
      text: 'Two thousand years of history, from the Colosseum to the trattorias of Trastevere.'
    },
    {
      id: 'alps', name: 'Dolomites', country: 'Italy', region: 'Europe',
      image: 'assets/images/gallery-3.webp', rating: 4.5,
      text: 'Jagged peaks, alpine lakes and some of the finest hiking trails in Europe.'
    }
  ],

  packages: [
    {
      id: 'bali-magic',
      title: 'Experience the Magic of Bali',
      destinationId: 'bali', country: 'Indonesia', region: 'Asia',
      days: 4, nights: 3, price: 750, rating: 4.9, reviewsCount: 25,
      featured: true, tags: ['culture', 'beach', 'relaxation'],
      image: 'assets/images/package-1.webp',
      imageAlt: 'Ulun Danu Beratan water temple on Lake Bratan, Bali',
      gallery: ['assets/images/package-1.webp', 'assets/images/banner.webp', 'assets/images/room-2.webp', 'assets/images/prop-2.webp'],
      summary: 'A stunning water temple on Lake Bratan, Ulun Danu is known for its serene beauty, tranquil surroundings and breathtaking reflections.',
      description: 'Four days across Bali\'s highlands and coast: sunrise at Ulun Danu Beratan, the rice terraces of Jatiluwih, a Balinese cooking class in Ubud and a slow final day on the beach at Keramas. Small groups, local guides and boutique stays throughout.',
      highlights: ['Sunrise visit to Ulun Danu Beratan temple', 'Guided walk through the Jatiluwih rice terraces (UNESCO)', 'Hands-on Balinese cooking class in Ubud', 'Free afternoon at Keramas beach'],
      itinerary: [
        { title: 'Arrival in Denpasar', text: 'Airport pick-up and transfer to Ubud. Welcome dinner with a traditional Legong dance performance.' },
        { title: 'Highlands & water temple', text: 'Early start for Ulun Danu Beratan, then the Jatiluwih rice terraces and a lunch of local produce.' },
        { title: 'Ubud culture day', text: 'Morning market visit and cooking class, afternoon at the Sacred Monkey Forest and Ubud Palace.' },
        { title: 'Beach & departure', text: 'Transfer to Keramas for a beach morning, then drop-off at the airport.' }
      ],
      includes: ['3 nights boutique accommodation', 'Daily breakfast + 2 dinners', 'Private air-conditioned transport', 'English-speaking guide', 'All entrance fees'],
      excludes: ['International flights', 'Travel insurance', 'Visa on arrival fee'],
      coords: [-8.2752, 115.1668],
      groupSize: 12
    },
    {
      id: 'son-doong-adventure',
      title: 'Summer Adventure in Hang Son Doong',
      destinationId: 'phong-nha', country: 'Vietnam', region: 'Asia',
      days: 2, nights: 1, price: 1520, rating: 4.8, reviewsCount: 20,
      featured: true, tags: ['adventure', 'nature'],
      image: 'assets/images/package-2.webp',
      imageAlt: 'Inside the vast chambers of Hang Son Doong cave, Vietnam',
      gallery: ['assets/images/package-2.webp', 'assets/images/gallery-1.webp', 'assets/images/gallery-4.webp'],
      summary: 'The largest cave in the world, with its own ecosystems and breathtaking chambers — an unforgettable adventure for explorers.',
      description: 'An expedition-style overnight into Phong Nha-Ke Bang National Park. Trek through jungle, wade the river, camp beneath a cave skylight and explore chambers large enough to fit a city block. Suitable for fit travellers; full safety briefing and equipment provided.',
      highlights: ['Overnight camp inside the cave system', 'Jungle trek through Phong Nha-Ke Bang National Park', 'Expert caving guides and porters', 'Photography stops at the "Garden of Edam" skylight'],
      itinerary: [
        { title: 'Into the jungle', text: 'Safety briefing in Phong Nha town, jungle trek and river crossings to the cave entrance. Camp dinner underground.' },
        { title: 'The great chambers', text: 'Explore the giant dolines and stalagmites at first light, then trek back out for a celebration dinner.' }
      ],
      includes: ['1 night cave camping', 'All meals during the expedition', 'Helmets, headlamps and safety gear', 'Expert guides and porters', 'National park permits'],
      excludes: ['Transport to Phong Nha', 'Travel insurance (mandatory)', 'Personal hiking gear'],
      coords: [17.4567, 106.2875],
      groupSize: 10
    },
    {
      id: 'greece-weekend',
      title: 'A Weekend in Greece',
      destinationId: 'santorini', country: 'Greece', region: 'Europe',
      days: 3, nights: 2, price: 660, rating: 4.9, reviewsCount: 40,
      featured: true, tags: ['beach', 'romance', 'relaxation'],
      image: 'assets/images/package-3.webp',
      imageAlt: 'Whitewashed houses and blue domes above the sea in Santorini',
      gallery: ['assets/images/package-3.webp', 'assets/images/gallery-2.webp', 'assets/images/room-1.webp'],
      summary: 'Renowned for stunning sunsets, whitewashed buildings and crystal-clear waters — the top destination in the Aegean Sea.',
      description: 'A short, sweet escape to Santorini. Stay in a cave-style suite in Imerovigli, sail the caldera at golden hour and taste volcanic wines in Pyrgos. Plenty of free time built in.',
      highlights: ['Sunset catamaran cruise around the caldera', 'Wine tasting at a family vineyard in Pyrgos', 'Walk the Fira to Oia clifftop trail', 'Cave-suite accommodation with caldera views'],
      itinerary: [
        { title: 'Arrival & Fira', text: 'Transfer to Imerovigli, evening stroll through Fira.' },
        { title: 'Caldera sailing', text: 'Free morning, afternoon catamaran cruise with swim stops, BBQ dinner on board and the sunset off Oia.' },
        { title: 'Wine & farewell', text: 'Morning wine tasting in Pyrgos before your transfer.' }
      ],
      includes: ['2 nights caldera-view suite', 'Daily breakfast', 'Catamaran cruise with dinner', 'Wine tasting', 'Airport / port transfers'],
      excludes: ['Flights or ferries to Santorini', 'Travel insurance', 'Lunches'],
      coords: [36.4167, 25.4316],
      groupSize: 16
    },
    {
      id: 'kyoto-temples',
      title: 'Kyoto Temples & Tea Ceremony',
      destinationId: 'kyoto', country: 'Japan', region: 'Asia',
      days: 5, nights: 4, price: 1290, rating: 4.7, reviewsCount: 31,
      featured: false, tags: ['culture', 'city'],
      image: 'assets/images/popular-3.webp',
      imageAlt: 'Traditional temple pagoda in Kyoto, Japan',
      gallery: ['assets/images/popular-3.webp', 'assets/images/hero-banner.webp', 'assets/images/gallery-4.webp'],
      summary: 'Kyoto\'s historic temples, a private tea ceremony and a day trip to Mount Fuji\'s lakes.',
      description: 'Walk the vermilion gates of Fushimi Inari before the crowds, take a private tea ceremony in Gion and spend a day at Lake Kawaguchi with views of Mount Fuji. Ryokan stay with kaiseki dinner included.',
      highlights: ['Early-morning Fushimi Inari walk', 'Private tea ceremony in Gion', 'Arashiyama bamboo grove', 'Day trip to Lake Kawaguchi and Mount Fuji'],
      itinerary: [
        { title: 'Arrive in Kyoto', text: 'Check in to your ryokan, evening walk through Gion.' },
        { title: 'Shrines & gates', text: 'Fushimi Inari at dawn, Kiyomizu-dera and the Higashiyama lanes.' },
        { title: 'Arashiyama', text: 'Bamboo grove, Tenryu-ji garden and a river boat ride.' },
        { title: 'Mount Fuji day trip', text: 'Bullet train and coach to Lake Kawaguchi.' },
        { title: 'Tea & departure', text: 'Private tea ceremony, then transfer to the station.' }
      ],
      includes: ['4 nights (2 ryokan + 2 hotel)', 'Daily breakfast + 1 kaiseki dinner', '7-day rail pass', 'Guides on days 2–4', 'Tea ceremony'],
      excludes: ['International flights', 'Travel insurance', 'Most lunches & dinners'],
      coords: [35.0116, 135.7681],
      groupSize: 12
    },
    {
      id: 'dubai-skyline',
      title: 'Dubai Skyline & Desert',
      destinationId: 'dubai', country: 'Dubai', region: 'Middle East',
      days: 4, nights: 3, price: 980, rating: 4.4, reviewsCount: 18,
      featured: false, tags: ['city', 'adventure'],
      image: 'assets/images/popular-2.webp',
      imageAlt: 'The Burj Khalifa rising above the Dubai skyline',
      gallery: ['assets/images/popular-2.webp', 'assets/images/gallery-1.webp'],
      summary: 'Sky-high views from the Burj Khalifa, a desert safari under the stars and the souks of old Dubai.',
      description: 'The best of old and new Dubai: Burj Khalifa\'s observation deck at sunset, an abra ride across the creek to the spice and gold souks, and a 4x4 desert safari with a Bedouin-style camp dinner.',
      highlights: ['Burj Khalifa "At the Top" at sunset', 'Desert safari with camp dinner', 'Abra ride and the old souks', 'Dubai Fountain show'],
      itinerary: [
        { title: 'Arrival', text: 'Transfer to Downtown Dubai, evening at the Dubai Fountain.' },
        { title: 'Old Dubai', text: 'Al Fahidi district, abra ride and souks. Burj Khalifa at sunset.' },
        { title: 'Desert safari', text: 'Free morning, afternoon dune drive and camp dinner.' },
        { title: 'Departure', text: 'Free time until your airport transfer.' }
      ],
      includes: ['3 nights 4-star hotel', 'Daily breakfast', 'Burj Khalifa tickets', 'Desert safari with dinner', 'Transfers'],
      excludes: ['Flights', 'Travel insurance', 'Tourism dirham fee'],
      coords: [25.1972, 55.2744],
      groupSize: 14
    },
    {
      id: 'san-miguel-culture',
      title: 'Colours of San Miguel',
      destinationId: 'san-miguel', country: 'Mexico', region: 'Americas',
      days: 5, nights: 4, price: 840, rating: 4.6, reviewsCount: 22,
      featured: false, tags: ['culture', 'food'],
      image: 'assets/images/popular-1.webp',
      imageAlt: 'Colourful colonial street and church in San Miguel de Allende',
      gallery: ['assets/images/popular-1.webp', 'assets/images/gallery-2.webp'],
      summary: 'Cobbled streets, rooftop sunsets and a hands-on Mexican cooking class in a UNESCO-listed town.',
      description: 'Five relaxed days in San Miguel de Allende with a local host: market tours, a mezcal tasting, hot springs and a day trip to the silver city of Guanajuato.',
      highlights: ['Walking tour of the historic centre', 'Mexican cooking class', 'Hot springs afternoon', 'Day trip to Guanajuato'],
      itinerary: [
        { title: 'Bienvenidos', text: 'Arrival and welcome dinner on a rooftop terrace.' },
        { title: 'Historic centre', text: 'Walking tour, Parroquia church and artisan markets.' },
        { title: 'Kitchen day', text: 'Market visit and cooking class.' },
        { title: 'Guanajuato', text: 'Day trip to the colourful tunnels and alleys of Guanajuato.' },
        { title: 'Hot springs & departure', text: 'Morning soak, then transfer to the airport.' }
      ],
      includes: ['4 nights boutique hotel', 'Daily breakfast + 2 dinners', 'Cooking class', 'Guanajuato day trip', 'Transfers from León airport'],
      excludes: ['Flights', 'Travel insurance', 'Tips'],
      coords: [20.9144, -100.7452],
      groupSize: 12
    },
    {
      id: 'rome-classics',
      title: 'Roman Holiday',
      destinationId: 'rome', country: 'Italy', region: 'Europe',
      days: 4, nights: 3, price: 890, rating: 4.7, reviewsCount: 35,
      featured: false, tags: ['culture', 'city', 'food'],
      image: 'assets/images/gallery-5.webp',
      imageAlt: 'Traveller with a map in front of the Colosseum, Rome',
      gallery: ['assets/images/gallery-5.webp', 'assets/images/gallery-2.webp'],
      summary: 'Skip-the-line Colosseum and Vatican tours, Trastevere food walk and plenty of gelato.',
      description: 'See the highlights of the Eternal City without the queues. Expert guides for the Colosseum, Roman Forum and Vatican Museums, plus an evening food tour in Trastevere.',
      highlights: ['Skip-the-line Colosseum & Forum', 'Vatican Museums and Sistine Chapel', 'Trastevere evening food tour', 'Central hotel near Piazza Navona'],
      itinerary: [
        { title: 'Arrival', text: 'Check in and evening passeggiata through Piazza Navona and the Pantheon.' },
        { title: 'Ancient Rome', text: 'Colosseum, Roman Forum and Palatine Hill.' },
        { title: 'Vatican', text: 'Vatican Museums, Sistine Chapel and St Peter\'s. Food tour at night.' },
        { title: 'Arrivederci', text: 'Free morning, airport transfer.' }
      ],
      includes: ['3 nights central hotel', 'Daily breakfast', 'Guided tours & tickets', 'Food tour', 'Airport transfers'],
      excludes: ['Flights', 'Travel insurance', 'City tax'],
      coords: [41.8902, 12.4922],
      groupSize: 15
    },
    {
      id: 'dolomites-hike',
      title: 'Dolomites Hiking Escape',
      destinationId: 'alps', country: 'Italy', region: 'Europe',
      days: 6, nights: 5, price: 1180, rating: 4.8, reviewsCount: 14,
      featured: false, tags: ['adventure', 'nature'],
      image: 'assets/images/gallery-3.webp',
      imageAlt: 'Hiker with arms raised above an alpine lake valley',
      gallery: ['assets/images/gallery-3.webp', 'assets/images/gallery-4.webp', 'assets/images/gallery-2.webp'],
      summary: 'Hut-to-hut hiking among dramatic peaks and turquoise lakes, with mountain-lodge dinners.',
      description: 'Six days of guided day hikes in the Dolomites, staying in family-run mountain lodges. Moderate fitness needed; luggage is transferred for you.',
      highlights: ['Tre Cime di Lavaredo circuit', 'Lago di Braies at dawn', 'Seceda ridge walk', 'Luggage transfers between lodges'],
      itinerary: [
        { title: 'Cortina', text: 'Meet your guide in Cortina d\'Ampezzo.' },
        { title: 'Tre Cime', text: 'Full-day loop around the three peaks.' },
        { title: 'Lakes', text: 'Lago di Braies and Lago di Sorapis.' },
        { title: 'Val Gardena', text: 'Transfer and Seceda ridge hike.' },
        { title: 'Alpe di Siusi', text: 'Gentle walk across Europe\'s largest alpine meadow.' },
        { title: 'Departure', text: 'Transfer to Venice or Innsbruck.' }
      ],
      includes: ['5 nights mountain lodges', 'Breakfast & dinner daily', 'Certified mountain guide', 'Luggage transfers', 'Cable car tickets'],
      excludes: ['Flights', 'Travel insurance', 'Lunches'],
      coords: [46.6186, 12.3020],
      groupSize: 10
    }
  ],

  stays: [
    {
      id: 'swan-paradise', name: 'Swan Paradise', type: 'resort', area: 'Gianyar', stars: 4,
      rating: 4.3, reviewsCount: 871,
      image: 'assets/images/room-1.webp', imageAlt: 'Canopy bed in a garden-view suite at Swan Paradise',
      gallery: ['assets/images/room-1.webp', 'assets/images/prop-2.webp', 'assets/images/banner.webp'],
      roomName: 'One-Bedroom Suite with Garden View', price: 220, maxGuests: 2, rooms: 4,
      summary: 'A Pramana Experience has an outdoor swimming pool, fitness centre and terrace in Gianyar. This 4-star resort offers a bar.',
      description: 'Set among rice fields in Gianyar, Swan Paradise pairs Balinese architecture with modern comforts. Suites open onto private gardens, and the infinity pool looks out over the valley.',
      amenities: ['Outdoor pool', 'Fitness centre', 'Bar', 'Free Wi-Fi', 'Airport shuttle', 'Breakfast included'],
      coords: [-8.5374, 115.3277]
    },
    {
      id: 'keramas-villas', name: 'Keramas Villas', type: 'villa', area: 'Keramas', stars: 5,
      rating: 4.9, reviewsCount: 949,
      image: 'assets/images/room-2.webp', imageAlt: 'Private pool villa surrounded by tropical garden at Keramas',
      gallery: ['assets/images/room-2.webp', 'assets/images/prop-3.webp', 'assets/images/prop-2.webp'],
      roomName: 'Two-Bedroom Pool Villa', price: 350, maxGuests: 4, rooms: 3,
      summary: 'Luxurious villas with a private swimming pool and garden. Free Wi-Fi and parking are provided.',
      description: 'Each villa at Keramas has its own pool, open-air living area and two king bedrooms. Keramas beach — famous for surfing — is a five-minute walk away.',
      amenities: ['Private pool', 'Garden', 'Free parking', 'Free Wi-Fi', 'Kitchen', 'Beach nearby'],
      coords: [-8.5735, 115.3527]
    },
    {
      id: 'aashaya-jasri', name: 'Aashaya Jasri', type: 'resort', area: 'Karangasem', stars: 3,
      rating: 4.0, reviewsCount: 173,
      image: 'assets/images/room-3.webp', imageAlt: 'Rustic bamboo bungalow room at Aashaya Jasri',
      gallery: ['assets/images/room-3.webp', 'assets/images/prop-1.webp'],
      roomName: 'Superior Twin Room with Private Bathroom', price: 190, maxGuests: 2, rooms: 6,
      summary: 'A garden which ends at Jasri Beach. Rustic bungalows and villas with a private bathroom await guests.',
      description: 'A quiet eco-resort on Bali\'s east coast. Bamboo bungalows, a beachfront restaurant and snorkelling straight off the shore.',
      amenities: ['Beachfront', 'Restaurant', 'Garden', 'Snorkelling', 'Free Wi-Fi'],
      coords: [-8.4870, 115.6170]
    },
    {
      id: 'ubud-garden-hotel', name: 'Ubud Garden Hotel', type: 'hotel', area: 'Ubud', stars: 4,
      rating: 4.5, reviewsCount: 412,
      image: 'assets/images/prop-1.webp', imageAlt: 'Modern hotel room with warm wood panelling',
      gallery: ['assets/images/prop-1.webp', 'assets/images/room-1.webp'],
      roomName: 'Deluxe King Room', price: 140, maxGuests: 2, rooms: 10,
      summary: 'Contemporary rooms a short walk from Ubud Palace, with a spa and rooftop breakfast.',
      description: 'A calm base in the centre of Ubud. Rooms have rain showers and blackout blinds, and the rooftop terrace serves breakfast with jungle views.',
      amenities: ['Spa', 'Rooftop terrace', 'Free Wi-Fi', 'Breakfast included', 'Air conditioning'],
      coords: [-8.5069, 115.2625]
    },
    {
      id: 'seminyak-beach-resort', name: 'Seminyak Palm Resort', type: 'resort', area: 'Seminyak', stars: 5,
      rating: 4.7, reviewsCount: 1204,
      image: 'assets/images/prop-2.webp', imageAlt: 'Palm-lined pathway lit at dusk leading to a resort',
      gallery: ['assets/images/prop-2.webp', 'assets/images/room-2.webp'],
      roomName: 'Garden Pool Suite', price: 290, maxGuests: 3, rooms: 5,
      summary: 'Palm-lined resort steps from Seminyak beach, with three pools and a beach club.',
      description: 'Seminyak Palm Resort is all about sunsets: beach club loungers, three pools and a kids\' club for families.',
      amenities: ['3 pools', 'Beach club', 'Kids\' club', 'Spa', 'Free Wi-Fi'],
      coords: [-8.6913, 115.1571]
    },
    {
      id: 'uluwatu-cliff-villas', name: 'Uluwatu Cliff Villas', type: 'villa', area: 'Uluwatu', stars: 4,
      rating: 4.6, reviewsCount: 288,
      image: 'assets/images/prop-3.webp', imageAlt: 'Modern two-storey villa with a lawn and pool',
      gallery: ['assets/images/prop-3.webp', 'assets/images/room-2.webp'],
      roomName: 'Three-Bedroom Ocean Villa', price: 480, maxGuests: 6, rooms: 2,
      summary: 'Clifftop villas with ocean views, ideal for families and groups.',
      description: 'Spacious villas with a full kitchen, private pool and daily housekeeping, minutes from Uluwatu temple and the surf breaks.',
      amenities: ['Private pool', 'Ocean view', 'Full kitchen', 'Daily housekeeping', 'Free parking'],
      coords: [-8.8291, 115.0849]
    }
  ],

  reviews: [
    { itemId: 'bali-magic', name: 'Hannah K.', rating: 5, date: '2026-08-14', text: 'The sunrise at Ulun Danu was worth the early start. Our guide Made was brilliant.' },
    { itemId: 'bali-magic', name: 'Tomás R.', rating: 5, date: '2026-07-02', text: 'Perfectly paced — enough free time without feeling like we missed anything.' },
    { itemId: 'son-doong-adventure', name: 'Priya S.', rating: 5, date: '2026-06-20', text: 'Hard work but the most incredible place I have ever slept. Safety briefing was thorough.' },
    { itemId: 'greece-weekend', name: 'Liam O.', rating: 5, date: '2026-09-03', text: 'The catamaran sunset was the highlight of our honeymoon.' },
    { itemId: 'greece-weekend', name: 'Sophie M.', rating: 4, date: '2026-05-28', text: 'Beautiful suite. I would add one more night if you can.' },
    { itemId: 'kyoto-temples', name: 'Daniel W.', rating: 5, date: '2026-04-11', text: 'Fushimi Inari before 7am, with nobody else there. Magical.' },
    { itemId: 'swan-paradise', name: 'Aisha B.', rating: 4, date: '2026-08-30', text: 'Lovely gardens and pool, breakfast could be more varied.' },
    { itemId: 'keramas-villas', name: 'Mark T.', rating: 5, date: '2026-09-18', text: 'Private pool, quiet, and the staff could not do enough for us.' }
  ],

  testimonials: [
    { name: 'Emma L.', trip: 'Experience the Magic of Bali', text: 'Every detail was taken care of. We just turned up and enjoyed the best week of our year.' },
    { name: 'Carlos D.', trip: 'Summer Adventure in Hang Son Doong', text: 'A once-in-a-lifetime trip handled by people who clearly love what they do.' },
    { name: 'Mei T.', trip: 'Kyoto Temples & Tea Ceremony', text: 'Small group, brilliant guides and none of the crowds I was worried about.' },
    { name: 'Jack & Ruby', trip: 'A Weekend in Greece', text: 'Booked on a Wednesday, sailing the caldera on Saturday. Smooth from start to finish.' }
  ]
};
