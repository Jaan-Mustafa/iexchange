export type GuideCode = { label?: string; cmd: string; note?: string };

export type GuideSection = {
  heading: string;
  body?: string[];
  list?: string[];
  code?: GuideCode[];
  table?: { headers: string[]; rows: string[][] };
};

export type GuideFaq = { q: string; a: string };

export type Guide = {
  slug: string;
  device: string;
  category: string;
  title: string;
  description: string;
  image: string;
  updatedAt: string;
  readTime: string;
  intro: string;
  sections: GuideSection[];
  faq: GuideFaq[];
};

export const GUIDE_IMAGES: Record<string, string> = {
  iphones: "/categories/iphones.webp",
  macbooks: "/categories/macbooks.webp",
  ipads: "/categories/ipads.webp",
  watches: "/categories/watches.webp",
  airpods: "/categories/airpods.webp",
  accessories: "/categories/accessories.webp",
};

const SHARED_CHECKS: GuideSection = {
  heading: "The 8-point checklist we run on every listing",
  list: [
    "Verify the serial or IMEI number in Settings → General → About, and match it against the box or bill if there is one.",
    "Make sure Activation Lock is OFF — checkicloud.com/settings/find-my with the IMEI before you pay anything.",
    "Open Settings → Battery → Battery Health. Anything above 85% maximum capacity is comfortable; below 80% the battery needs replacing.",
    "Test the camera, flashlight, speakers, vibration, microphone and both charging directions.",
    "Check for Face ID or Touch ID working, and test every physical button.",
    "Look for deep scratches, dents or a screen replaced outside Apple service (the tint may look off).",
    "Confirm the seller provides an original bill or invoice if you ever need to claim warranty service.",
    "Never pay an advance or token amount. Inspect in person and pay only after the checks pass.",
  ],
};

export const GUIDES: Guide[] = [
  {
    slug: "buy-second-hand-iphone",
    device: "iPhone",
    category: "iphones",
    title: "How to buy a second-hand iPhone in Bangalore — the complete checklist",
    description:
      "What to check before buying a used or refurbished iPhone in Bangalore: battery health, Activation Lock, IMEI verification, model traps and fair prices.",
    image: GUIDE_IMAGES.iphones,
    updatedAt: "2026-11-10",
    readTime: "7 min read",
    intro:
      "A second-hand iPhone is the cheapest way to get Apple hardware in Bangalore — often 30% to 60% below the new price. The catch: a bad deal can land you a locked, bent or battery-dead phone. This guide covers exactly what to inspect, which models hold value, and how to avoid the scams that are common on classifieds sites.",
    sections: [
      {
        heading: "Check Activation Lock first — it is the number one trap",
        body: [
          "An iPhone that is still signed in to someone else's Apple ID is a paperweight. Even after a factory reset, Activation Lock will demand the original owner's password. Buyer beware: stolen iPhones are sold cheap precisely because they cannot be unlocked.",
          "Before paying, ask the seller to open Settings → General → Transfer or Reset iPhone → Erase All Content and Settings in front of you. After the erase, the phone should boot to a normal 'Hello' setup screen with no Apple ID password prompt.",
        ],
      },
      {
        heading: "Battery health tells you how the phone was treated",
        body: [
          "Open Settings → Battery → Battery Health & Charging. Maximum Capacity above 85% is good, 80–85% is acceptable at the right price, and anything below 80% means the battery is due for a ₹2,000–4,000 replacement.",
          "Also look for a 'Service' message or an 'Unknown Part' warning — an aftermarket or repaired battery can misbehave and hurt resale value.",
        ],
      },
      {
        heading: "Verify the IMEI and the actual model",
        body: [
          "Dial *#06# or read the IMEI in Settings → General → About, then check it on Apple's coverage page at checkcoverage.apple.com. You will instantly see the exact model and whether the serial number was replaced (a red flag after a motherboard swap).",
          "Set the device country to India in Settings → General → Language & Region if the phone arrived from abroad. Grey-market imports have no Apple warranty in India and may miss the 5G bands that Jio and Airtel use.",
        ],
      },
      {
        heading: "iPhone-specific physical tests",
        list: [
          "Test every camera lens — front, wide, ultra-wide and telephoto — plus zoom switching between lenses.",
          "Make a call on speaker and on earpiece to test both microphones and the earpiece speaker.",
          "Try Face ID enrolment and payment; a failed repair can break the TrueDepth module permanently.",
          "Press all buttons, toggle the silent switch and test haptics.",
          "Check the charging port with two different cables — a loosely seated cable indicates a worn port.",
          "Look at the frame under bright light for bends or dents, especially the corners.",
        ],
      },
      {
        heading: "Which models are worth buying used",
        body: [
          "The sweet spot is usually 2–4 generations behind the newest release. As of 2026, an iPhone 13 or 14 gives you 5G, fast performance and years of iOS updates at roughly half the new price. The iPhone 12 remains the most affordable 5G entry point, while the mini models suit smaller hands but trade battery life.",
          "Compare the asking price against certified refurb prices for the same model, then discount further for a missing bill, low battery health or no warranty.",
        ],
      },
      SHARED_CHECKS,
      {
        heading: "Red flags that should make you walk away",
        list: [
          "Seller refuses a live settings walk-through or insists on shipping first.",
          "Price drastically below market — locked and stolen iPhones are usually 40% under market value.",
          "Bill missing AND battery health below 85%.",
          "'Just adjust this setting' or 'call me after paying' behaviour.",
        ],
      },
    ],
    faq: [
      {
        q: "What battery health is good for a second-hand iPhone?",
        a: "85% maximum capacity or higher is ideal. 80–85% is fine at a discounted price; below 80% the battery legally qualifies for Apple's service program and needs a replacement soon.",
      },
      {
        q: "Is it safe to buy a second-hand iPhone without a box or bill?",
        a: "It can be safe if you verify the IMEI on Apple's coverage page and confirm Activation Lock is off. A bill mainly preserves warranty claims and resale value, so a no-bill phone should cost noticeably less.",
      },
      {
        q: "How much discount should a used iPhone give over the new price?",
        a: "Roughly 30% for a 1-year-old device with a bill, 45–60% for a 2–3-year-old device, depending on battery health and accessories.",
      },
      {
        q: "Can a stolen iPhone be used after factory reset?",
        a: "No — Activation Lock will still require the original owner's Apple ID password. That is exactly why you must watch the erase happen in person before buying.",
      },
    ],
  },
  {
    slug: "buy-second-hand-macbook",
    device: "MacBook",
    category: "macbooks",
    title: "How to buy a second-hand MacBook in Bangalore — the complete buyer's guide",
    description:
      "Buying a used or refurbished MacBook in Bangalore? Our 6-step check covers MDM unlock, battery diagnostics, Apple Diagnostics, parts history, dead-pixel tests and fair local pricing.",
    image: GUIDE_IMAGES.macbooks,
    updatedAt: "2026-11-10",
    readTime: "12 min read",
    intro:
      "Used MacBooks hold extremely good value in Bangalore — which makes overpaying surprisingly easy. The good news: a MacBook tells you almost everything about its history if you know where to look. This 6-step programme takes 20 minutes at the seller's table and catches locked units, hidden MDM enrolment, fake screens and swapped parts before you hand over a rupee.",
    sections: [
      {
        heading: "Step 1: Pre-inspection preparation",
        body: [
          "Pack a small 'test kit' before leaving home. The seller should expect a live walk-through — any resistance is itself a red flag.",
        ],
        list: [
          "Bring a USB-C flash drive or external SSD — you will use it to test data transfer and every Thunderbolt/USB-C port.",
          "Bring a pair of 3.5 mm wired headphones — the only reliable way to test the headphone jack if the model has one.",
          "Set up a mobile hotspot on your phone — you need Wi-Fi for the MDM unlock test, Diagnostics and online serial checks.",
          "Bookmark the free lab-test sites in Step 6 on your phone so you can drive the Mac while testing.",
        ],
      },
      {
        heading: "Step 2: Know the chip era before you negotiate",
        body: [
          "M1, M2 and M3 MacBooks (2020 onward) are faster, cooler and much quieter than their Intel predecessors, and still receive the newest macOS versions. Unless the price is exceptional, prefer Apple silicon over any remaining Intel model.",
          "For everyday use, an 8 GB M1 or M2 is enough for students and office work. For developers and creators, look at 16 GB RAM and a Pro or Max chip. Use the  → About This Mac screen to confirm the chip, RAM and macOS version exactly match the listing — and confirm the 256/512 GB storage actually exists.",
        ],
      },
      {
        heading: "Step 2b: Physical & visual inspection",
        list: [
          "Bottom screws: examine the 6 pentalobe screws on the bottom plate for micro-scratches or stripped heads — a sign a local repair shop opened it.",
          "Chassis seam: run a fingernail along the seam where the aluminium bottom plate meets the body, looking for pry marks or uneven gaps where a tool released the clips.",
          "Display gasket: run a finger along the rubber seal around the screen — replaced displays often show uneven adhesive or gaps along the trim.",
          "Keyboard wear: look for shiny, polished keycaps (Spacebar, E, S, A). Heavy shine indicates high usage regardless of what the cycle count says.",
          "Anti-reflective coating: clean the screen and check for keyboard imprints or peeling anti-reflective coating ('Staingate') under bright light.",
          "Hinge & corners: open and close the lid to test hinge tightness with no creaking, and inspect all corners for drop dents.",
        ],
      },
      {
        heading:
          "Step 3: Crucial security & MDM verification (100% mandatory)",
        body: [
          "This step is the single most important one for corporate-era MacBooks. Ex-employee machines sold cheap in Bangalore's grey market are often still enrolled in company MDM (Mobile Device Management) — meaning the employer can remotely lock or wipe the Mac long after you buy it.",
        ],
        list: [
          "iCloud & Find My: open System Settings → [the seller's name] and watch the seller sign out of their Apple ID, then turn off Find My Mac.",
          "Remote management wipe test: go to System Settings → General → Transfer or Reset → Erase All Content and Settings and let the Mac wipe to the 'Hello' setup screen.",
          "Connect to your mobile hotspot Wi-Fi and proceed through setup.",
          "Pass: setup goes directly to creating a local user account. Fail: a 'Remote Management' screen with a company logo appears — walk away, the Mac will never leave the employer's control.",
        ],
        code: [
          {
            label: "Terminal MDM check",
            cmd: "sudo profiles status -type enrollment",
            note: "'Enrolled via DEP' and 'MDM enrollment' must both output 'No'. Any 'Yes' means the Mac is still managed remotely — do not buy.",
          },
        ],
      },
      {
        heading: "Step 4: Hardware checks & part authenticity",
        list: [
          "Parts & Service History: open System Settings → General → About and look below the storage section. No 'Parts & Service History' section means 100% factory-original parts — the best outcome. 'Genuine Apple Part' means an authorised service replaced something correctly. 'Unknown Part' means a third-party, possibly uncalibrated component — discount the price accordingly.",
          "Serial & AppleCare: enter the serial number at Apple's coverage page (checkcoverage.apple.com) to confirm the serial is genuine and see any remaining warranty or AppleCare+.",
          "Apple Diagnostics: shut down the Mac, hold the power/Touch ID button until 'Loading startup options' appears, press Command (⌘) + D, and let the 3-minute hardware scan run.",
          "Pass code ADP000 = no hardware issues found. Codes like PPP007 (power/battery) or VFD002 (display) flag faulty internal parts.",
        ],
        code: [
          {
            label: "Battery diagnostics",
            cmd: 'ioreg -rn AppleSmartBattery | grep -E "DeviceName|DesignCapacity|MaxCapacity|CycleCount|AppleRawMaxCapacity"',
            note: "Battery health % = AppleRawMaxCapacity ÷ DesignCapacity × 100. Compare the result against the seller's claims.",
          },
        ],
        body: [
          "On the same Terminal output, check CycleCount: under 300 cycles is excellent, 500–800 is typical for a 2–3 year old machine, and anything above 1000 hits Apple's design limit and usually means an imminent replacement battery.",
        ],
      },
      {
        heading: "Screen originality: True Tone & ProMotion",
        body: [
          "If the screen was replaced with a cheap third-party panel, certain Apple display features break or disappear:",
        ],
        list: [
          "Open System Settings → Displays and look for the True Tone toggle — if it is missing or greyed out, the panel is non-original or the sensor transfer was botched.",
          "On a Pro model, check that ProMotion (120 Hz) is selectable in the same panel. Cheap aftermarket replacement screens are often capped at 60 Hz.",
          "Show a plain white background at full brightness to reveal pressure marks and stains, then a dark video to expose backlight bleed along the panel edges.",
        ],
      },
      {
        heading: "Step 5: Screen, audio, ports & keyboard testing",
        list: [
          "Keyboard & trackpad: press every single key including the function row and backlight adjustment, then test trackpad force-click and all gestures.",
          "Ports & charger: plug your USB drive into every Thunderbolt/USB-C port, then connect the charger and verify MagSafe LED or USB-C charging works from each port.",
          "Speakers & mics: play an audio track at 100% volume listening for blown or crackling drivers, then open Voice Memos and test every microphone.",
          "Webcam: open Photo Booth and confirm the FaceTime HD camera is sharp with no flicker.",
          "Headphone jack: plug in your wired headphones and confirm clean audio output.",
          "Wi-Fi & Bluetooth: connect to your hotspot and pair a Bluetooth device to confirm both radios work.",
        ],
      },
      {
        heading: "Step 6: Free web tools to run during testing",
        body: [
          "Bookmark these websites on your phone or run them directly on the Mac while the seller watches:",
        ],
        table: {
          headers: ["Test purpose", "Website / utility", "What to do"],
          rows: [
            [
              "Dead pixel & backlight check",
              "https://deadpixeltest.org",
              "Cycle through full-screen white, black, red, green and blue to expose dead pixels or backlight bleed.",
            ],
            [
              "Every-key keyboard test",
              "https://keyboardtester.com",
              "Press each key and confirm every key switch registers cleanly in the on-screen display.",
            ],
            [
              "Webcam & mic test",
              "https://webcamtests.com",
              "Test the camera sensor, focus and microphone clarity directly in the browser.",
            ],
            [
              "Deep battery analytics",
              "https://coconut-flavour.com/coconutbattery",
              "Free macOS app — shows the exact battery manufacture date versus the Mac's own manufacture date, exposing battery swaps.",
            ],
            [
              "SSD health check",
              "diskutil info / (Terminal)",
              "Verify capacity matches the listing and read/write stats are normal.",
            ],
          ],
        },
      },
      SHARED_CHECKS,
      {
        heading: "Realistic pricing for a used MacBook in Bangalore",
        body: [
          "An M1 Air (256 GB) in good condition trades around 45–55% of its launch price after three years; M2 and M3 Airs hold a little better. Pro models depreciate faster in absolute rupees but remain strong for resale thanks to sustained demand from developers.",
          "Always compare two or three live listings with the same config and cycle count before deciding. Add ₹4,000–8,000 to any price if the machine still carries AppleCare.",
        ],
      },
    ],
    faq: [
      {
        q: "How do I check if a used MacBook has corporate MDM lock?",
        a: "Erase the Mac with System Settings → General → Transfer or Reset → Erase All Content and Settings, connect to Wi-Fi, and run setup. If a 'Remote Management' screen appears instead of the local-account creation screen, the Mac is still enrolled in a company's device management and should be avoided. You can also run 'sudo profiles status -type enrollment' in Terminal — both values must say 'No'.",
      },
      {
        q: "How many battery cycles is OK for a used MacBook?",
        a: "Under 300 cycles is excellent, 300–700 is normal for a 2–3 year old machine, and over 1000 means the battery is near Apple's design limit and will need replacement.",
      },
      {
        q: "Is an Intel MacBook still worth buying in 2026?",
        a: "Only at a steep discount. Apple has ended new macOS support for most recent Intel models, so buy Apple silicon (M1 or newer) unless the price is very low.",
      },
      {
        q: "What does 'Unknown Part' mean in Parts & Service History?",
        a: "It means a component was replaced at a third-party shop with an aftermarket or uncalibrated part. Performance can suffer and warnings appear in macOS. Such a MacBook should be priced meaningfully below one with factory-original parts.",
      },
      {
        q: "How do I check if a used MacBook is stolen or locked?",
        a: "Ask the seller to open System Settings, click their Apple ID and sign out of Find My Mac in front of you, then complete the erase-and-setup test. A MacBook that lands on the Activation Lock screen is unusable without the owner's password.",
      },
      {
        q: "8 GB or 16 GB RAM for a used MacBook?",
        a: "8 GB is fine for browsing, documents and office work. Choose 16 GB for development, design, video editing or heavy multitasking — RAM cannot be upgraded later on Apple silicon.",
      },
    ],
  },
  {
    slug: "buy-second-hand-ipad",
    device: "iPad",
    category: "ipads",
    title: "Second-hand iPad buying guide — what to check before you pay",
    description:
      "A complete checklist for buying a used iPad in Bangalore: iPadOS update support, Apple Pencil compatibility, battery, cellular models and fair local pricing.",
    image: GUIDE_IMAGES.ipads,
    updatedAt: "2026-11-10",
    readTime: "6 min read",
    intro:
      "iPads are among the easiest Apple devices to buy used — few moving parts, long software support, and honest condition indicators. This guide covers the model traps (generations, Pencil compatibility, cellular vs Wi-Fi) and the checks that separate a bargain from a lemon.",
    sections: [
      {
        heading: "Confirm the model still gets iPadOS updates",
        body: [
          "Apple supports iPads for roughly 6–7 years of major updates. Check Settings → General → About for the model name, then verify that generation is listed on Apple's iPadOS compatibility page. An iPad three generations past update support costs far less but also loses app updates over time.",
          "Storage matters more on iPads than people expect — 64 GB models feel cramped quickly. The used market's comfort zone is 128 GB or 256 GB.",
        ],
      },
      {
        heading: "Apple Pencil compatibility is a hidden variable",
        body: [
          "There are two Pencil generations and they are not interchangeable: USB-C iPads take USB-C Pencil, Lightning iPads take 1st generation, and Pro models take 2nd generation. Check Apple's compatibility table for the exact model before you budget for a Pencil — buying the wrong one is a common ₹9,000 mistake.",
          "If a Pencil is included in the sale, test both pressure sensitivity and pairing on the spot.",
        ],
      },
      {
        heading: "Physical and display checks",
        list: [
          "Inspect for battery-swelling (screen lifting from the frame is an early sign).",
          "Test the touchscreen across the whole surface, including edges — separate dead zones indicate a digitiser fault.",
          "Check the Smart Connector and both cameras, plus the microphone.",
          "For cellular models, insert a SIM and confirm signal detection; cellular adds ₹5,000–8,000 value used.",
          "Verify speaker output on both edges (same side loudness means stereo, older models have one-sided speakers).",
        ],
      },
      SHARED_CHECKS,
      {
        heading: "How much should a used iPad cost in Bangalore",
        body: [
          "Expect roughly 55–65% of launch price after two years for standard iPads in good condition, 50% for Wi-Fi-only older models, and a premium of ₹5,000–8,000 for cellular variants. iPads with AppleCare+ warrant a similar premium.",
          "Because accessories (Pencil, keyboard case) add up, negotiate accessories separately from the tablet's price — bundled 'free' accessories usually mask an inflated iPad price.",
        ],
      },
    ],
    faq: [
      {
        q: "Is a used iPad safe to buy without a bill?",
        a: "Yes, if Activation Lock is off and the serial verifies on Apple's coverage page. Without a bill, discount the price since warranty service will require proof of purchase.",
      },
      {
        q: "Which used iPad generation is the best value?",
        a: "Standard iPads two generations behind the newest release usually deliver the best value — still on the iPadOS update list but 40–50% cheaper than new.",
      },
      {
        q: "Does a used cellular iPad need a data plan?",
        a: "Cellular models support a physical or eSIM in India, but work perfectly fine on Wi-Fi alone. The cellular option adds resale value you can redeem later.",
      },
      {
        q: "Can I check the battery health on an iPad?",
        a: "iPads do not show a simple battery health figure the way iPhones do. Gauge it by watching the charge drop during half an hour of video — sudden jumps or shutdowns above 10% signal a worn battery.",
      },
    ],
  },
  {
    slug: "buy-second-hand-apple-watch",
    device: "Apple Watch",
    category: "watches",
    title: "Buying a used Apple Watch — the complete guide (battery, pairing, models)",
    description:
      "What to check when buying a second-hand Apple Watch in Bangalore: battery health, watchOS support, GPS vs cellular, band compatibility and handover pairing.",
    image: GUIDE_IMAGES.watches,
    updatedAt: "2026-11-10",
    readTime: "6 min read",
    intro:
      "A used Apple Watch is one of the cheapest big-impact upgrades in the Apple ecosystem — most people wear them only a few hours a day, so watches hit the second-hand market in great shape. The two things that go wrong are battery wear and pairing locks. Here is how to cover both.",
    sections: [
      {
        heading: "Remove Activation Lock by watching the unpair",
        body: [
          "A watch still tied to someone else's Apple ID cannot be paired with your iPhone. Ask the seller to do the unpair in front of you: on their iPhone, open the Watch app → All Watches → tap the watch → Unpair Apple Watch. The watch must then show the normal 'Hello' setup screen.",
          "Also confirm the watch is not in a 'for family member' setup, which some resellers forget to remove and which restricts features on your phone.",
        ],
      },
      {
        heading: "Battery health on the wrist",
        body: [
          "Check Settings → Battery → Battery Health on the watch itself. Apple Watch batteries are small and degrade faster with daily charging; above 85% is good, below 80% is ready for a battery service that costs several thousand rupees, which should come off the price.",
          "Ask how it was charged — wireless chargers running hot overnight ages batteries quickly.",
        ],
      },
      {
        heading: "Model and feature checks",
        list: [
          "Confirm the watch still receives the current watchOS version (about 5 years of support is typical).",
          "For cellular models, verify the eSIM was removed and test with your own carrier plan if you intend to use it.",
          "Test the Digital Crown rotation and the side button click — grime and wear are common here.",
          "Check the band attach mechanism accepts and releases both bands easily; third-party bands often jam the slider.",
          "Confirm water resistance history — pool swimmers' watches frequently need a new speaker membrane.",
          "Run a 1-minute workout session to confirm heart-rate sensor accuracy.",
        ],
      },
      SHARED_CHECKS,
      {
        heading: "What a used Apple Watch should cost",
        body: [
          "Apple Watches lose value faster than iPhones once a newer generation launches, typically around 40–50% of launch price within two years. Aluminium Sport models are the cheapest entry; stainless steel and Ultra models hold value better.",
          "Bands are personal taste — a replacement sport band costs ₹800–2,000, so a worn band is a minor negotiation point rather than a dealbreaker.",
        ],
      },
    ],
    faq: [
      {
        q: "How long does a used Apple Watch battery last?",
        a: "Expect a full-day battery cycle at 85% capacity or above. Below 80% capacity the watch needs a battery service, which should be reflected in the price you pay.",
      },
      {
        q: "Can I pair a second-hand Apple Watch to my iPhone?",
        a: "Yes, once the previous owner has unpaired it in front of you and removed Activation Lock. An unpaired, erased watch sets up exactly like a new one.",
      },
      {
        q: "GPS or cellular Apple Watch — which is better used?",
        a: "GPS models cost less and suit most users since the watch works connected to your phone. Cellular adds independence for calls and music, but confirm the eSIM is released and your carrier supports it.",
      },
      {
        q: "Do Apple Watch bands fit all models?",
        a: "Yes — bands are size-specific (38/40/41 mm vs 42/44/45/49 mm) but interchangeable across generations within the same size, so a used watch with bands is an easy fit.",
      },
    ],
  },
  {
    slug: "buy-second-hand-airpods",
    device: "AirPods",
    category: "airpods",
    title: "How to buy second-hand AirPods — quick checks that catch fakes",
    description:
      "Buying used or refurbished AirPods? Verify authenticity via serial number, test each bud's battery and mic, and learn which AirPods models are worth buying used.",
    image: GUIDE_IMAGES.airpods,
    updatedAt: "2026-11-10",
    readTime: "5 min read",
    intro:
      "AirPods are the most counterfeited Apple product on the second-hand market — and the easiest to verify if you know the two-step serial check. This guide covers authenticity, per-bud battery tests and what each model should cost used.",
    sections: [
      {
        heading: "Verify authenticity with the serial number",
        body: [
          "Read the serial printed inside the case lid (or under the left bud's cushion on newer models), then enter it at Apple's checkcoverage.apple.com page. Genuine AirPods will show a valid model and, if recent, warranty status. Clones often show an error or belong to a different product entirely.",
          "Cross-check the Model Number shown on the iPhone's Bluetooth screen after pairing — Settings → Bluetooth → (i) next to the AirPods. It must match the serial's product.",
        ],
      },
      {
        heading: "Per-bud battery and microphone test",
        body: [
          "AirPods batteries are tiny and non-replaceable — battery life is the main thing and it is not shown as a figure anywhere. Instead, run a practical test: fully charge the case and both buds, then play continuous audio.",
          "Watch the battery widget over 30 minutes; healthy buds lose roughly 5–6% per half hour at moderate volume. A bud draining noticeably faster needs the price discounted — replacement requires an out-of-warranty Apple service charge.",
        ],
      },
      {
        heading: "Model-specific checks",
        list: [
          "AirPods Pro: verify Transparency and Adaptive Audio modes toggle properly and the speaker mesh is clean.",
          "AirPods 3: test the sweat-resistant claim lightly — sport users' pairs often show moisture damage inside the stem.",
          "Max: check headband condition, noise cancelling in both ears, and the digital crown rotation.",
          "Confirm HiFi/AAC pairing features on the specific iPhone you own — some features require newer iOS or Apple silicon devices.",
          "Ask whether the ear tips are included for Pro models — replacement tip sets retail for ₹900+.",
        ],
      },
      SHARED_CHECKS,
      {
        heading: "What used AirPods should cost",
        body: [
          "AirPods depreciate quickly after a new generation launch — expect 45–55% of launch price within two years for genuine, healthy pairs. Pro models with worn batteries still sell but should be priced with a ₹3,000–4,000 service discount.",
          "Trust a seller who proves authenticity and battery behaviour over one offering a steep discount. With AirPods especially, deals that look too good get clone-checked quickly.",
        ],
      },
    ],
    faq: [
      {
        q: "How do I check if second-hand AirPods are fake?",
        a: "Enter the serial number from inside the case lid at Apple's checkcoverage.apple.com page. Fakes usually return no result, a mismatched product, or a serial belonging to different hardware.",
      },
      {
        q: "Can AirPods batteries be replaced?",
        a: "Not by users. Apple's out-of-warranty battery service for AirPods is priced close to buying refurb buds separately, so battery condition is the key negotiation point when buying used.",
      },
      {
        q: "Are used AirPods Pro worth it over new AirPods 3?",
        a: "If battery health is good and noise cancelling matters to you, a used Pro at 40–50% off launch price is excellent value; otherwise a new standard model costs about the same.",
      },
      {
        q: "Do second-hand AirPods still pair with my iPhone?",
        a: "Yes — AirPods have no Activation Lock tied to a previous owner (unlike iPhones, iPads, Macs and Apple Watches), so pairing is instant with any Apple ID.",
      },
    ],
  },
];

export function getGuide(slug: string): Guide | undefined {
  return GUIDES.find((guide) => guide.slug === slug);
}
