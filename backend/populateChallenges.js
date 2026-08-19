const mongoose = require('mongoose');
require('dotenv').config();
const Challenge = require('./models/Challenge');

// 100 eco challenges — 5 per dayIndex (dayIndex 0–19)
const challenges = [
  // ── Day 0 ──
  { dayIndex:0,  title:'No Plastic Day',             description:'Go the entire day without using any single-use plastic. Bring your own bag, bottle and cutlery.', category:'Plastic',   difficulty:'Easy'   },
  { dayIndex:0,  title:'Meatless Monday',             description:'Eat only plant-based food today. No meat, no poultry, no seafood.',                               category:'Food',      difficulty:'Easy'   },
  { dayIndex:0,  title:'5-Minute Cold Shower',        description:'Take a cold shower under 5 minutes to save water and energy.',                                    category:'Water',     difficulty:'Easy'   },
  { dayIndex:0,  title:'Turn Off All Standby',        description:'Unplug every device on standby before going to bed tonight.',                                     category:'Energy',    difficulty:'Easy'   },
  { dayIndex:0,  title:'Walk Instead of Drive',       description:'Walk or cycle for every trip under 2 km today instead of taking a vehicle.',                      category:'Transport', difficulty:'Easy'   },
  // ── Day 1 ──
  { dayIndex:1,  title:'Plant a Seed',                description:'Plant any seed — flower, herb or vegetable — in a pot or your garden.',                           category:'Nature',    difficulty:'Easy'   },
  { dayIndex:1,  title:'Carry a Reusable Bag',        description:'Use only cloth or jute bags for all shopping today. Refuse plastic at every counter.',             category:'Plastic',   difficulty:'Easy'   },
  { dayIndex:1,  title:'Recycle Paper',               description:'Collect all paper waste at home and drop it in a recycling bin.',                                  category:'Waste',     difficulty:'Easy'   },
  { dayIndex:1,  title:'3-Minute Shower',             description:'Limit your shower to exactly 3 minutes. Use a timer.',                                             category:'Water',     difficulty:'Easy'   },
  { dayIndex:1,  title:'Use Public Transport',        description:'Use bus, metro or train for all travel today instead of a personal vehicle.',                      category:'Transport', difficulty:'Medium' },
  // ── Day 2 ──
  { dayIndex:2,  title:'Start a Compost Bin',         description:'Set up a compost container and add your kitchen scraps — veggie peels, coffee grounds, eggshells.',category:'Waste',     difficulty:'Medium' },
  { dayIndex:2,  title:'Fix a Leaky Tap',             description:'Inspect all taps at home and fix any that drip to prevent water waste.',                           category:'Water',     difficulty:'Medium' },
  { dayIndex:2,  title:'Buy Local Produce',           description:'Purchase fruits and vegetables only from local farmers or markets today.',                         category:'Food',      difficulty:'Easy'   },
  { dayIndex:2,  title:'Switch to LED',               description:'Replace at least one incandescent or CFL bulb with an LED bulb.',                                  category:'Energy',    difficulty:'Easy'   },
  { dayIndex:2,  title:'Bike to Work',                description:'Commute to work or school entirely by bicycle today.',                                             category:'Transport', difficulty:'Medium' },
  // ── Day 3 ──
  { dayIndex:3,  title:'Zero Food Waste Day',         description:'Plan your meals so that no food is wasted. Use leftovers creatively.',                             category:'Food',      difficulty:'Medium' },
  { dayIndex:3,  title:'Pick Up Litter',              description:'Spend 20 minutes picking up litter in your street, park or beach.',                                category:'Community', difficulty:'Easy'   },
  { dayIndex:3,  title:'Air-Dry Laundry',             description:'Hang all laundry to dry in the sun instead of using a dryer.',                                     category:'Energy',    difficulty:'Easy'   },
  { dayIndex:3,  title:'Reuse Glass Jars',            description:'Wash and reuse old glass jars for storage instead of buying new containers.',                      category:'Plastic',   difficulty:'Easy'   },
  { dayIndex:3,  title:'Donate Old Clothes',          description:'Collect at least 5 clothing items you no longer wear and donate them.',                            category:'Waste',     difficulty:'Easy'   },
  // ── Day 4 ──
  { dayIndex:4,  title:'Grow a Herb',                 description:'Plant basil, mint, coriander or any herb in a pot on your windowsill.',                            category:'Nature',    difficulty:'Easy'   },
  { dayIndex:4,  title:'No Paper Towels Day',         description:'Use cloth rags or reusable wipes instead of paper towels all day.',                                category:'Waste',     difficulty:'Easy'   },
  { dayIndex:4,  title:'Collect Rainwater',           description:'Place a bucket outside to collect rainwater and use it to water plants.',                          category:'Water',     difficulty:'Easy'   },
  { dayIndex:4,  title:'Unsubscribe Junk Mail',       description:'Unsubscribe from 10 promotional emails to reduce your digital carbon footprint.',                  category:'Digital',   difficulty:'Easy'   },
  { dayIndex:4,  title:'Eat Seasonal Food',           description:'Eat only fruits and vegetables that are in season in your region today.',                          category:'Food',      difficulty:'Easy'   },
  // ── Day 5 ──
  { dayIndex:5,  title:'Plant a Tree',                description:'Plant a sapling in your garden, a park or a community space and photograph it.',                   category:'Nature',    difficulty:'Hard'   },
  { dayIndex:5,  title:'No Car Day',                  description:'Do not use a car or motorbike for the entire day. Walk, cycle or use transit.',                    category:'Transport', difficulty:'Medium' },
  { dayIndex:5,  title:'DIY Natural Cleaner',         description:'Make your own cleaning spray using vinegar, baking soda and lemon. No chemical bottles.',          category:'Chemicals', difficulty:'Medium' },
  { dayIndex:5,  title:'Repair Don\'t Replace',       description:'Fix a broken item at home — sew a button, glue a sole, patch a hole — instead of discarding.',    category:'Waste',     difficulty:'Medium' },
  { dayIndex:5,  title:'Screen-Free Evening',         description:'Turn off all screens after 7 PM. Read, walk or talk instead — saves energy too.',                  category:'Energy',    difficulty:'Easy'   },
  // ── Day 6 ──
  { dayIndex:6,  title:'Refill Water Bottle',         description:'Carry a refillable bottle all day and refill it instead of buying packaged water.',                category:'Plastic',   difficulty:'Easy'   },
  { dayIndex:6,  title:'Cook a Vegan Meal',           description:'Cook and eat a fully vegan meal — no animal products of any kind.',                                category:'Food',      difficulty:'Medium' },
  { dayIndex:6,  title:'Clean a Water Body',          description:'Spend an hour cleaning a nearby lake, river, pond or drain.',                                      category:'Community', difficulty:'Hard'   },
  { dayIndex:6,  title:'Switch Off WiFi at Night',    description:'Turn off your WiFi router every night before sleeping to save standby energy.',                    category:'Energy',    difficulty:'Easy'   },
  { dayIndex:6,  title:'Share an Eco Tip',            description:'Post an eco-tip on social media or WhatsApp to inspire at least 10 people.',                       category:'Community', difficulty:'Easy'   },
  // ── Day 7 ──
  { dayIndex:7,  title:'Thrift Shopping',             description:'Buy at least one item from a thrift store or second-hand platform instead of buying new.',         category:'Waste',     difficulty:'Easy'   },
  { dayIndex:7,  title:'Water Plants with Greywater', description:'Reuse water from washing vegetables or rice to water your plants.',                                 category:'Water',     difficulty:'Easy'   },
  { dayIndex:7,  title:'Reduce AC by 2°C',            description:'Raise your AC target temperature by 2°C for the full day to save electricity.',                    category:'Energy',    difficulty:'Easy'   },
  { dayIndex:7,  title:'Buy Organic',                 description:'Purchase at least 3 organic food items today, supporting pesticide-free farming.',                  category:'Food',      difficulty:'Easy'   },
  { dayIndex:7,  title:'Neighbourhood Clean-Up',      description:'Organise or join a clean-up drive in your neighbourhood with at least 3 people.',                  category:'Community', difficulty:'Hard'   },
  // ── Day 8 ──
  { dayIndex:8,  title:'Create a Bird Feeder',        description:'Make or hang a bird feeder using a recycled bottle or box in your garden or balcony.',             category:'Nature',    difficulty:'Easy'   },
  { dayIndex:8,  title:'Refuse Plastic Straws',       description:'Refuse plastic straws all day. Use paper, bamboo, metal or no straw.',                             category:'Plastic',   difficulty:'Easy'   },
  { dayIndex:8,  title:'Read an Eco Book',            description:'Read at least 30 pages of a book on sustainability, climate or ecology.',                          category:'Education', difficulty:'Easy'   },
  { dayIndex:8,  title:'Walk Every Trip Under 1km',   description:'Replace every trip under 1 km with walking — no exceptions all day.',                              category:'Transport', difficulty:'Easy'   },
  { dayIndex:8,  title:'Use Beeswax Wraps',           description:'Replace cling film with beeswax wraps or reusable covers for all food storage today.',             category:'Plastic',   difficulty:'Easy'   },
  // ── Day 9 ──
  { dayIndex:9,  title:'Make a Terrarium',            description:'Build a small terrarium using a glass jar, soil, pebbles and small plants.',                       category:'Nature',    difficulty:'Medium' },
  { dayIndex:9,  title:'Paperless Day',               description:'Go completely paperless — use digital notes, e-receipts and email only.',                          category:'Waste',     difficulty:'Easy'   },
  { dayIndex:9,  title:'Carpool Today',               description:'Share a vehicle with at least one other person for all journeys today.',                           category:'Transport', difficulty:'Medium' },
  { dayIndex:9,  title:'Zero-Waste Packed Lunch',     description:'Bring a homemade, zero-waste packed lunch to work or school — no disposable packaging.',           category:'Food',      difficulty:'Easy'   },
  { dayIndex:9,  title:'Home Energy Audit',           description:'Check insulation, draughts and appliance ratings at home and list 3 improvements.',                category:'Energy',    difficulty:'Medium' },
  // ── Day 10 ──
  { dayIndex:10, title:'Beach or Park Clean-Up',      description:'Spend at least 30 minutes collecting waste at a beach, park or public green space.',               category:'Community', difficulty:'Medium' },
  { dayIndex:10, title:'Decline Paper Receipts',      description:'Decline paper receipts at every shop today. Ask for digital or no receipt.',                       category:'Waste',     difficulty:'Easy'   },
  { dayIndex:10, title:'Grow Vegetables at Home',     description:'Start growing at least one vegetable at home — tomato, chilli or spinach in a pot.',               category:'Nature',    difficulty:'Medium' },
  { dayIndex:10, title:'Charge with Solar Power',     description:'Charge at least one device using a solar charger or solar power bank today.',                      category:'Energy',    difficulty:'Medium' },
  { dayIndex:10, title:'Mend Clothing',               description:'Repair torn or worn clothing — sew, patch or dye — instead of discarding it.',                    category:'Waste',     difficulty:'Easy'   },
  // ── Day 11 ──
  { dayIndex:11, title:'Digital Detox Day',           description:'Limit screen time to under 2 hours. No Netflix, no social media scrolling.',                       category:'Digital',   difficulty:'Medium' },
  { dayIndex:11, title:'Plant Wildflowers',           description:'Scatter wildflower seeds in a patch of unused land or your garden.',                               category:'Nature',    difficulty:'Easy'   },
  { dayIndex:11, title:'Reusable Coffee Cup',         description:'Use a reusable cup or thermos for every hot drink today. Refuse all disposable cups.',             category:'Plastic',   difficulty:'Easy'   },
  { dayIndex:11, title:'Cold Wash Laundry',           description:'Wash all laundry on a cold cycle (30°C or below) to save energy.',                                 category:'Energy',    difficulty:'Easy'   },
  { dayIndex:11, title:'Teach a Child About Eco',     description:'Spend 20 minutes teaching a child about recycling, plants or saving water.',                       category:'Education', difficulty:'Easy'   },
  // ── Day 12 ──
  { dayIndex:12, title:'Upcycle Something',           description:'Turn an old item into something new — bottles into planters, jars into candles, tyres into seats.',category:'Waste',     difficulty:'Medium' },
  { dayIndex:12, title:'No Fast Food Day',            description:'Avoid all fast food and packaged snacks today. Cook every meal from scratch.',                     category:'Food',      difficulty:'Easy'   },
  { dayIndex:12, title:'Tap Off While Brushing',      description:'Turn off the tap while brushing teeth — both morning and night.',                                  category:'Water',     difficulty:'Easy'   },
  { dayIndex:12, title:'Watch an Eco Documentary',    description:'Watch a full environmental documentary and write 3 things you learned.',                           category:'Education', difficulty:'Easy'   },
  { dayIndex:12, title:'Bamboo Toothbrush Switch',    description:'Switch to a bamboo toothbrush and dispose of your old plastic one responsibly.',                   category:'Plastic',   difficulty:'Easy'   },
  // ── Day 13 ──
  { dayIndex:13, title:'Plant a Fruit Tree',          description:'Plant a fruit-bearing tree — mango, lemon or guava — in your garden or community.',                category:'Nature',    difficulty:'Hard'   },
  { dayIndex:13, title:'Skip the Dryer All Day',      description:'Air-dry 100% of your laundry today, including towels and bedsheets.',                              category:'Energy',    difficulty:'Easy'   },
  { dayIndex:13, title:'Make Seed Bombs',             description:'Mix clay, soil and wildflower seeds into seed bombs and scatter them in bare patches of land.',    category:'Nature',    difficulty:'Medium' },
  { dayIndex:13, title:'Cook in Bulk to Avoid Waste', description:'Cook one big batch meal so all leftovers are eaten — zero food in the bin today.',                 category:'Food',      difficulty:'Easy'   },
  { dayIndex:13, title:'Switch to Solid Shampoo',     description:'Replace your plastic shampoo bottle with a solid shampoo bar today.',                             category:'Plastic',   difficulty:'Easy'   },
  // ── Day 14 ──
  { dayIndex:14, title:'Plan a Green Commute Week',   description:'Plan and commit to a full week of green commuting — bus, cycle or walk every day.',                category:'Transport', difficulty:'Hard'   },
  { dayIndex:14, title:'Install a Tap Aerator',       description:'Fit a tap aerator on at least one tap to reduce water flow without losing pressure.',              category:'Water',     difficulty:'Medium' },
  { dayIndex:14, title:'Plastic-Free Grocery Shop',   description:'Do your full grocery shop using zero plastic — bring your own containers and bags.',               category:'Plastic',   difficulty:'Hard'   },
  { dayIndex:14, title:'Write to a Local Leader',     description:'Send an email or letter to your local representative about one environmental issue.',              category:'Community', difficulty:'Medium' },
  { dayIndex:14, title:'Build a Bug Hotel',           description:'Make a small insect hotel from wood offcuts, bamboo tubes and pine cones for pollinators.',        category:'Nature',    difficulty:'Medium' },
  // ── Day 15 ──
  { dayIndex:15, title:'Solar Cooking',               description:'Cook at least one meal using a solar cooker or sun-facing reflective oven.',                       category:'Energy',    difficulty:'Hard'   },
  { dayIndex:15, title:'Natural Fabric Dye',          description:'Dye a faded piece of clothing using natural dyes — turmeric, beetroot or tea.',                   category:'Waste',     difficulty:'Medium' },
  { dayIndex:15, title:'Community Tree Planting',     description:'Organise or join a group tree-planting event with at least 5 people.',                            category:'Community', difficulty:'Hard'   },
  { dayIndex:15, title:'Track Your Carbon Footprint', description:'Use an online carbon footprint calculator and log your result in a diary.',                        category:'Education', difficulty:'Easy'   },
  { dayIndex:15, title:'Set Up Vermicompost',         description:'Set up a worm bin with red wigglers to convert kitchen scraps into rich compost.',                 category:'Waste',     difficulty:'Hard'   },
  // ── Day 16 ──
  { dayIndex:16, title:'Natural Light Only Day',      description:'Turn off all artificial lights during daylight hours and rely solely on natural light.',           category:'Energy',    difficulty:'Easy'   },
  { dayIndex:16, title:'Plastic-Free Bathroom Day',   description:'Replace all single-use plastic bathroom items with eco alternatives for one full day.',            category:'Plastic',   difficulty:'Medium' },
  { dayIndex:16, title:'Forage Wild Edibles',         description:'Responsibly forage edible plants, herbs or berries from nature for part of your meal.',           category:'Food',      difficulty:'Hard'   },
  { dayIndex:16, title:'Sponsor a Tree Online',       description:'Donate to a verified tree-planting organisation and share proof of your contribution.',           category:'Community', difficulty:'Easy'   },
  { dayIndex:16, title:'No Online Shopping Day',      description:'Resist all online purchases today to avoid packaging waste and delivery emissions.',               category:'Waste',     difficulty:'Easy'   },
  // ── Day 17 ──
  { dayIndex:17, title:'Learn About Biodiversity',    description:'Watch a documentary or read about local biodiversity and note 5 things you learned.',              category:'Education', difficulty:'Easy'   },
  { dayIndex:17, title:'Legumes Instead of Meat',     description:'Replace all meat today with lentils, chickpeas, beans or tofu.',                                  category:'Food',      difficulty:'Easy'   },
  { dayIndex:17, title:'Create a Mini Wildlife Pond', description:'Fill a container with water, pebbles and native aquatic plants to support wildlife.',             category:'Nature',    difficulty:'Medium' },
  { dayIndex:17, title:'Green Roof or Wall Planting', description:'Plant sedum, moss or grass on a flat roof, shed top or balcony railing planter.',                 category:'Nature',    difficulty:'Hard'   },
  { dayIndex:17, title:'Refill Cleaning Products',    description:'Buy a concentrated cleaner refill or make your own instead of a new full plastic bottle.',        category:'Plastic',   difficulty:'Easy'   },
  // ── Day 18 ──
  { dayIndex:18, title:'Use an E-Bike or E-Scooter',  description:'Use an electric bicycle or e-scooter for all travel today.',                                      category:'Transport', difficulty:'Medium' },
  { dayIndex:18, title:'Buy Nothing Day',             description:'Do not buy a single new item today. Use only what you already have.',                              category:'Waste',     difficulty:'Easy'   },
  { dayIndex:18, title:'Plant Native Species',        description:'Plant at least 3 plants native to your region to support local insects and birds.',                category:'Nature',    difficulty:'Medium' },
  { dayIndex:18, title:'Host an Eco Workshop',        description:'Run a short workshop at home, school or work on composting, recycling or saving energy.',         category:'Community', difficulty:'Hard'   },
  { dayIndex:18, title:'Offset Your Travel Emissions',description:'Calculate and offset your monthly travel emissions through a verified carbon credit scheme.',     category:'Transport', difficulty:'Medium' },
  // ── Day 19 ──
  { dayIndex:19, title:'Make Eco Bricks',             description:'Pack clean dry soft plastics tightly into a plastic bottle to make an eco brick for construction.',category:'Plastic',   difficulty:'Medium' },
  { dayIndex:19, title:'Adopt a Street Stretch',      description:'Keep a stretch of your street litter-free for a full day — clean it morning and evening.',        category:'Community', difficulty:'Medium' },
  { dayIndex:19, title:'Harvest Seeds',               description:'Collect seeds from ripe fruits or flowers to grow or share next season.',                         category:'Nature',    difficulty:'Easy'   },
  { dayIndex:19, title:'Zero Landfill for 24 Hours',  description:'Produce zero landfill waste for an entire day — compost, recycle or reuse everything.',           category:'Waste',     difficulty:'Hard'   },
  { dayIndex:19, title:'Challenge 5 Friends',         description:'Personally challenge 5 friends to complete one eco task today and share this app with them.',     category:'Community', difficulty:'Easy'   },
];

async function run() {
  await mongoose.connect(process.env.MONGO_URI);
  console.log('✅ MongoDB connected');

  await Challenge.deleteMany({});
  console.log('🗑️  Old challenges cleared');

  const docs = challenges.map(c => ({
    ...c,
    eCoins: 50,
    type: 'Daily',
    expectedKeyword: c.category.toLowerCase()
  }));

  const inserted = await Challenge.insertMany(docs);
  console.log(`🌱 ${inserted.length} eco challenges seeded!`);
  console.log('📅 20 days × 5 tasks = 100 challenges');
  console.log('💰 Each task = 50 EcoCoins');
  process.exit(0);
}

run().catch(err => {
  console.error('❌ Error:', err.message);
  process.exit(1);
});
