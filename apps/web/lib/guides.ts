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

export const GUIDES: Guide[] = [
  {
    slug: "buy-second-hand-iphone",
    device: "iPhone",
    category: "iphones",
    title:
      "How to buy a second-hand iPhone in Bangalore — the complete 6-step checklist",
    description:
      "What to check before buying a used iPhone in Bangalore: IMEI stolen check on Sanchar Saathi, 3uTools parts verification, Activation Lock erase test, battery diagnostics and fair local prices.",
    image: GUIDE_IMAGES.iphones,
    updatedAt: "2026-11-10",
    readTime: "12 min read",
    intro:
      "A second-hand iPhone is the cheapest way into the Apple ecosystem in Bangalore — typically 30% to 60% below the new price. The catch: this is also the most counterfeited, IMEI-cloned and stolen Apple product in India, and classifieds give you zero protection. This 15-minute programme catches every common scam: locked units, stolen IMEIs, fake battery numbers and swapped parts.",
    sections: [
      {
        heading: "Step 1: Pre-inspection preparation",
        body: [
          "Pack a small test kit before you leave. A serious seller will expect a live walk-through — if they resist, that is itself a red flag.",
        ],
        list: [
          "Bring a laptop and a good Lightning or USB-C cable — the cable gets used for 3uTools diagnostics in Step 4.",
          "Bring an active SIM (Jio or Airtel) to test signal, calls and 5G in Step 5.",
          "Set up a mobile hotspot on your phone — you need Wi-Fi for the Activation Lock test and online checks.",
          "Install 3uTools (free, Windows or Mac) from the official site 3u.com before leaving — do not trust a copy already installed on a seller's PC.",
        ],
      },
      {
        heading:
          "Step 2: Verify the IMEI — the stolen-phone check online buyers skip",
        body: [
          "IMEI cloning is the classic Bangalore grey-market scam: a stolen iPhone re-registered with another device's IMEI. The Government of India's Sanchar Saathi service checks every IMEI against the national CEIR stolen-device database — in front of the seller, before you pay.",
        ],
        list: [
          "Dial *#06# while watching the seller — note every IMEI shown (dual-SIM phones carry two).",
          "Send 'KYM <15-digit IMEI>' as an SMS to 14422 — the free Know Your Mobile service replies with status, plus the brand and model registered against the number.",
          "Match the replied model with the phone in your hand — a mismatch means a cloned or re-assembled device.",
          "Repeat for the second IMEI — a clean IMEI-1 with a blacklisted IMEI-2 is still a flagged phone.",
          "Cross-check the IMEI against the box sticker and invoice if present; all three must match digit for digit.",
        ],
        table: {
          headers: ["Check", "Where", "What it tells you"],
          rows: [
            [
              "Stolen / blacklisted status",
              "https://ceir.sancharsaathi.gov.in",
              "If the phone was reported lost or stolen anywhere in India, CEIR shows it. Blocked phone = walk away.",
            ],
            [
              "Model and registration",
              "SMS 'KYM <IMEI>' to 14422",
              "The model registered to the IMEI must match the phone in hand — the fastest clone detector.",
            ],
            [
              "Apple serial and warranty",
              "https://checkcoverage.apple.com",
              "Confirms the exact Apple model, launch coverage and any remaining AppleCare+.",
            ],
            [
              "Carrier lock and technical specs",
              "https://www.imei.info",
              "Third-party IMEI lookup for origin country, carrier bind and device model details.",
            ],
          ],
        },
      },
      {
        heading:
          "Step 3: Activation Lock erase test (100% mandatory)",
        body: [
          "An iPhone still signed into someone else's Apple ID is a paperweight — even a factory reset cannot remove Activation Lock, and neither Apple nor a service shop will unlock it without the owner's password. Stolen phones are sold cheap precisely because of this.",
        ],
        list: [
          "Ask the seller to open Settings → General → Transfer or Reset iPhone → Erase All Content and Settings in front of you.",
          "The phone wipes and reboots — it must land on the normal 'Hello' setup screen with no Apple ID password prompt.",
          "Connect to your hotspot Wi-Fi and start setup; bail out before finishing if you are only testing.",
          "Pass: setup proceeds normally. Fail: any 'iPhone Locked to Owner' screen means walk away — no exceptions, no 'call the owner later'.",
          "Also judge the pre-wipe state: an iPhone that boots to a black screen only, or will not charge at all, is a no-buy — a drained battery that refuses to revive is Apple's own advice for rejecting a unit.",
        ],
      },
      {
        heading:
          "Step 4: 3uTools deep diagnostics — fakes bill themselves here",
        body: [
          "3uTools reads factory-registered serial numbers for each internal part and compares them against what is actually mounted today. It is the single most revealing test for a used iPhone, and it also exposes faked battery health and unofficial capacity expansions.",
        ],
        list: [
          "Connect the iPhone to your laptop, unlock it, tap Trust and enter the passcode.",
          "Open the Verification Report and check each row: screen, battery, rear camera, front camera/Face ID and Touch ID serials must all show 'Normal' (green).",
          "Compare the Charge Times (cycle count) with the iOS Battery Health figure — if Settings claims 100% health but 3uTools shows 700+ cycles, the battery percentage was faked with a programmer flex.",
          "Instantly triage the phone. M-prefix = retail unit, N = Apple service replacement unit, F = Apple refurb — all legitimate, but price them accordingly.",
          "Verify storage: the Hard Disk capacity in 3uTools must match the listing — unofficial 64GB → 256GB 'storage upgrades' show up here instantly.",
          "Compare the device colour shown with the housing in your hand — a mismatch means a re-shelled body.",
        ],
        code: [
          {
            label: "Where to look in 3uTools",
            cmd: "iDevice → Info → View Verification Report",
            note: "Reading-only diagnostics is safe. Never press flash, jailbreak or 'clean up' buttons on someone else's phone.",
          },
        ],
      },
      {
        heading: "Step 5: Parts history, battery and network tests",
        list: [
          "Parts and Service History: open Settings → General → About and look after the serial number (iOS 15.2 or later). 'Genuine Apple Part' means authorised service with official parts. 'Unknown Part' means a third-party, possibly uncalibrated component — discount accordingly. No section means untouched factory parts.",
          "Battery Health: open Settings → Battery → Battery Health & Charging. Above 85% maximum capacity is ideal; 80–85% is fine at the right price; below 80% means a ₹2,000–4,000 replacement is due.",
          "Charge test: plug in and watch the battery percentage rise for two minutes — a loosely seated cable that cuts in and out means a worn charging port.",
          "Signal test: insert your SIM and confirm both signal bars and VoLTE calls work, then toggle a 5G plan to verify the modem.",
          "Face ID: enrol your own face — a failed enrolment after a botched display repair means the TrueDepth module is damaged for good.",
          "Ports and jack: confirm any wired headphones output clean audio, and watch for corrosion inside the port under torchlight.",
        ],
      },
      {
        heading: "Step 6: Display check with a free web tool",
        body: [
          "An iPhone screen that passes 3uTools serial verification can still have dead pixels, a yellow tint or touch dead zones. Run the free browser test on the phone itself:",
        ],
        table: {
          headers: ["Test purpose", "Website / utility", "What to do"],
          rows: [
            [
              "Dead pixel & backlight check",
              "https://deadpixeltest.org",
              "Cycle through full-screen white, black, red, green and blue in Safari at full brightness to expose dead pixels, tint or backlight bleed.",
            ],
            [
              "True Tone originality check",
              "Settings → Display & Brightness",
              "A missing or greyed-out True Tone toggle means the display has been replaced with a non-original panel.",
            ],
            [
              "Touch dead zones",
              "Notes app grid method",
              "Draw diagonal grids across the entire screen in a drawing app — corners and edges are the usual failure points.",
            ],
          ],
        },
      },
      {
        heading: "Which iPhone models are worth buying used in 2026",
        body: [
          "The value sweet spot is 2–4 generations behind the newest release. An iPhone 13 or 14 gives you 5G, fast performance and years of iOS updates at roughly half the new price. The iPhone 12 remains the cheapest 5G entry point.",
          "Grey-market imports have no Apple warranty in India and may miss the 5G bands Jio and Airtel use — always confirm the sales region in 3uTools (Step 4).",
        ],
      },
      {
        heading: "Red flags that should make you walk away",
        list: [
          "Seller refuses a live settings walk-through, or insists on shipping before payment.",
          "Priced drastically under market — stolen and locked iPhones sell 40% under value for a reason.",
          "Box IMEI does not match the phone IMEI.",
          "KYM returns a blacklisted or 'in use' status.",
          "WhatsApp screenshots of 3uTools offered instead of a live test.",
        ],
      },
    ],
    faq: [
      {
        q: "How do I check if a second-hand iPhone is stolen in India?",
        a: "Send 'KYM' plus the 15-digit IMEI (from *#06#) to 14422, or check on ceir.sancharsaathi.gov.in. The Know Your Mobile service shows whether the phone is blacklisted after a theft report and which model is registered to the IMEI. Check both IMEIs on dual-SIM models.",
      },
      {
        q: "What battery health is good for a second-hand iPhone?",
        a: "85% maximum capacity or higher is ideal. 80–85% is fine at a discounted price; below 80% the battery needs a ₹2,000–4,000 replacement soon. Cross-check the iOS figure against the cycle count in 3uTools — a big mismatch means the percentage was faked.",
      },
      {
        q: "Can a stolen iPhone be used after a factory reset?",
        a: "No — Activation Lock still demands the original owner's Apple ID password even after an erase. That is why you must watch the erase happen in person and confirm the phone reaches a normal 'Hello' setup screen before paying.",
      },
      {
        q: "What does 'Unknown Part' mean in Parts and Service History?",
        a: "A component was replaced with a non-genuine, previously used or improperly installed part. Performance or accuracy may suffer. Such a phone should be priced noticeably below an untouched unit.",
      },
      {
        q: "Is it safe to buy a second-hand iPhone without a box or bill?",
        a: "It can be, if the IMEI passes the Sanchar Saathi check, the serial verifies on Apple's coverage page, and you watch the Activation Lock erase test work. Lack of a bill mainly means you lose insurance and resale advantages, so the price should reflect that.",
      },
    ],
  },
  {
    slug: "buy-second-hand-macbook",
    device: "MacBook",
    category: "macbooks",
    title:
      "How to buy a second-hand MacBook in Bangalore — the complete buyer's guide",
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
      {
        heading: "Realistic pricing for a used MacBook in Bangalore",
        body: [
          "An M1 Air (256 GB) in good condition trades around 45–55% of its launch price after three years; M2 and M3 Airs hold a little better. Pro models depreciate faster in absolute rupees but remain strong for resale thanks to sustained demand from developers.",
          "Always compare two or three live listings with the same config and cycle count before deciding. Add ₹4,000–8,000 to any price if the machine still carries AppleCare.",
          "Prefer buying from a shop? See our list of 30 best second-hand MacBook dealers in Bengaluru, rated 4.7★+ on Google, grouped by area: https://iexchangehub.com/blog/best-second-hand-macbook-dealers-bangalore",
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
    title:
      "How to buy a second-hand iPad in Bangalore — the complete buyer's guide",
    description:
      "A 6-step checklist for buying a used iPad in Bangalore: model verification, Apple Pencil pairing tests, iPad battery health menu, activation lock erase test and free screen-testing tools.",
    image: GUIDE_IMAGES.ipads,
    updatedAt: "2026-11-10",
    readTime: "10 min read",
    intro:
      "iPads are among the most forgiving Apple products to buy used — few moving parts, no biometric sensors to break, and honest condition indicators. The traps are different from iPhones: wrong-generation Pencil compatibility, old models silently dropped from iPadOS updates, and screens replaced with non-genuine panels that lose True Tone. This programme takes about 15 minutes and catches them all.",
    sections: [
      {
        heading: "Step 1: Pre-inspection preparation",
        list: [
          "Know the exact Apple Pencil generation the model supports (Step 4) and, if possible, bring one to pair on the spot.",
          "Bring a charging cable of the iPad's own port type — Lightning or USB-C.",
          "Set up a mobile hotspot — you need Wi-Fi for the erase test and serial checks.",
          "Bookmark deadpixeltest.org on the iPad's Safari before starting the screen pass.",
        ],
      },
      {
        heading: "Step 2: Confirm the model and iPadOS future",
        body: [
          "Open Settings → General → About and confirm the iPad family, generation, screen size, storage, model number and Wi-Fi/cellular configuration exactly match the listing — do not rely on the box, which can be paired with the wrong unit.",
          "Apple supports iPads for roughly 6–7 years of major iPadOS updates. Search the exact model against Apple's iPadOS 18/19 compatibility list before you negotiate — an iPad three generations past support loses app updates over time and should be priced far lower.",
          "Storage matters more than people expect: 64 GB models fill up fast. 128 GB or 256 GB is the used-market comfort zone.",
        ],
      },
      {
        heading:
          "Step 3: Activation Lock erase test (100% mandatory)",
        body: [
          "Activation Lock is enforced even after a full factory wipe — a locked iPad is unusable without the original owner's Apple ID. Watch this happen rather than trusting screenshots.",
        ],
        list: [
          "Ask the seller to open Settings → General → Transfer or Reset iPad → Erase All Content and Settings in front of you.",
          "The iPad must reboot to the normal 'Hello' setup screen with no Apple ID password prompt.",
          "Connect to your hotspot and walk through the first steps of setup, then stop.",
          "Pass: setup proceeds normally. Fail: any 'iPad Locked to Owner' or Apple ID prompt means walk away.",
          "Watch the state before the wipe too: a screen that lifts from the frame can indicate early battery swelling — reject it.",
        ],
      },
      {
        heading: "Step 4: Apple Pencil pairing and compatibility test",
        body: [
          "The single costliest iPad mistake is budgeting for the wrong Pencil — the three generations are not interchangeable, and the two common pairing methods differ physically:",
        ],
        list: [
          "1st generation (Lightning): pairs by plugging into the iPad's Lightning port with the cap off — only on older Lightning-port iPads.",
          "2nd generation: pairs by snapping magnetically to the right edge of compatible iPad Pro/Air models.",
          "USB-C Pencil and Pencil Pro (2024+): pair by snapping to Pro/Air models or connecting via USB-C with an adapter — confirm the exact combination on Apple's Pencil compatibility page.",
          "Pair the Pencil in front of you, then write slowly near the corners and edges of a drawing app, and draw quick and slow lines across the centre — skipped strokes or dead areas mean digitiser faults.",
          "A third-party stylus attaching magnetically is not proof of Pencil support — only a real Pencil pairing confirms it.",
        ],
      },
      {
        heading: "Step 5: Battery health and charging behaviour",
        body: [
          "Newer iPads finally expose real battery data. Open Settings → Battery → Battery Health on supported models — iPad Pro (M4/M5), iPad Air (M2/M3/M4), iPad mini (A17 Pro/A20 Pro) and iPad (A16). You see maximum capacity, cycle count, battery manufacture date and first-use date.",
        ],
        list: [
          "Supported models: read the cycle count directly — under 300 is excellent; capacity under 80% means a replacement is imminent and should come off the price.",
          "Older models without the menu: run a 30-minute video test and watch the drop — healthy iPads lose roughly 8–12% in half an hour at moderate brightness.",
          "coconutBattery (free Mac app) can read an iPad's battery health through USB — useful when the Settings menu does not exist.",
          "Plug in the charger and confirm stable charging that does not cut out when the cable is wiggled — port faults are common and repairable only via a flex swap.",
        ],
      },
      {
        heading: "Step 6: Screen, speaker and physical pass",
        list: [
          "Run deadpixeltest.org full-screen colours in Safari on the iPad itself — large iPad screens are expensive to replace, so dead pixels matter more.",
          "Check the True Tone toggle under Settings → Display & Brightness — a missing or greyed toggle indicates a non-original replacement screen.",
          "Draw finger grids across the whole screen including corners — iPad digitisers commonly fail at the edges first.",
          "Test the stereo speakers (Pro models) or the single speaker, plus both cameras and every button.",
          "For cellular models, insert a SIM and confirm signal — cellular adds ₹5,000–8,000 of used value and must actually work.",
          "If a Smart Keyboard or Magic Keyboard is bundled, pair it and test keys on the Smart Connector.",
        ],
      },
      {
        heading: "Free web tools and utility links",
        table: {
          headers: ["Test purpose", "Website / utility", "What to do"],
          rows: [
            [
              "Dead pixel & backlight check",
              "https://deadpixeltest.org",
              "Full-screen colour cycles in Safari at full brightness — iPads with panel faults show uneven tint or stuck pixels here.",
            ],
            [
              "iPad battery health menu",
              "Settings → Battery → Battery Health",
              "Supported 2024+ models show capacity, cycle count and battery manufacture date.",
            ],
            [
              "Battery analytics via Mac",
              "https://coconut-flavour.com/coconutbattery",
              "Free macOS app reads exact battery health of any iPad over USB.",
            ],
            [
              "Apple Pencil compatibility",
              "https://www.apple.com/in/shop/product/pen",
              "Confirm the exact Pencil generation for the model before you budget for it.",
            ],
            [
              "Serial and AppleCare check",
              "https://checkcoverage.apple.com",
              "Serial from Settings → General → About confirms model, warranty and AppleCare+ status.",
            ],
          ],
        },
      },
      {
        heading: "What a used iPad should cost in Bangalore",
        body: [
          "Expect roughly 55–65% of launch price after two years for standard iPads in good condition, 50% for Wi-Fi-only older models, and a ₹5,000–8,000 premium for working cellular variants.",
          "Accessories (Pencil, keyboard case) add up quickly — negotiate them separately from the tablet's price; bundled 'free' accessories usually mask an inflated iPad price.",
        ],
      },
    ],
    faq: [
      {
        q: "How do I check battery health on a used iPad?",
        a: "On iPad Pro (M4/M5), iPad Air (M2 or later), iPad mini (A17 Pro or later) and iPad (A16), open Settings → Battery → Battery Health for capacity, cycle count and battery manufacture date. Older models do not show this menu — use a 30-minute drain test or coconutBattery on a Mac instead.",
      },
      {
        q: "Which Apple Pencil works with a used iPad?",
        a: "It depends on the model: Lightning-port iPads take the 1st generation, iPad Pro/Air models snap the 2nd generation magnetically, and newer USB-C models use the USB-C Pencil or Pencil Pro. Always verify the exact combination on Apple's compatibility page — buying the wrong Pencil is a ₹9,000 mistake.",
      },
      {
        q: "How can I tell if a used iPad screen was replaced?",
        a: "A missing or greyed-out True Tone toggle under Settings → Display & Brightness is the strongest indicator of a non-original panel. Combine it with a dead-pixel full-screen test and an edge inspection for uneven gaps around the glass.",
      },
      {
        q: "Is a cellular used iPad worth the extra price?",
        a: "Cellular models add ₹5,000–8,000 of used value because a physical or eSIM works on any Indian network. Test the SIM slot live — a cellular badge without working signal should be priced as GPS-only.",
      },
      {
        q: "Is a used iPad safe to buy without a bill?",
        a: "Yes, if Activation Lock is off and the serial verifies on Apple's coverage page. Without a bill you lose warranty service potential, so discount the price accordingly.",
      },
    ],
  },
  {
    slug: "buy-second-hand-apple-watch",
    device: "Apple Watch",
    category: "watches",
    title:
      "How to buy a used Apple Watch in Bangalore — the complete buyer's guide",
    description:
      "A 6-step checklist for buying a second-hand Apple Watch in Bangalore: handover unpair test, battery health plus hidden cycle-count log, screen originality, eSIM release and free verification tools.",
    image: GUIDE_IMAGES.watches,
    updatedAt: "2026-11-10",
    readTime: "10 min read",
    intro:
      "A used Apple Watch is one of the cheapest big-impact upgrades in the ecosystem — most owners swap watches after a few years, so units hit the second-hand market in good shape. The two ways a used watch betrays you are a forbidden pairing lock and a worn-out battery. This programme covers both, plus the checks that expose replaced screens and jammed crowns.",
    sections: [
      {
        heading: "Step 1: Pre-inspection preparation",
        list: [
          "Bring your own charged iPhone — pairing is the core test and cannot happen without it.",
          "Bring the charger puck (or ask the seller to show theirs working) — you will test charging.",
          "Set up a hotspot — some watchOS setup steps pull data over Wi-Fi, and the online serial check needs a connection.",
        ],
      },
      {
        heading: "Step 2: Verify the exact model and serial",
        body: [
          "'Series 9' is not enough — confirm the exact case size, finish, GPS vs cellular (GPS + Cellular models have a red ring on the Digital Crown) and case material. Read the serial on the watch itself under Settings → General → About, or in the Watch app on the seller's paired iPhone under General → About — never from the box label.",
        ],
        list: [
          "Enter the serial at checkcoverage.apple.com — the returned model must match the watch in your hand. Tool says SE, seller says Ultra: dealbreaker.",
          "If the box is included, confirm the box serial matches the watch — a mismatch is the classic shuffled-bundle tell.",
          "Check for any remaining warranty or AppleCare+ — still-active coverage adds ₹4,000–8,000 of used value.",
        ],
      },
      {
        heading:
          "Step 3: Unpair handover test (100% mandatory — no website can do this)",
        body: [
          "Apple removed its public Activation Lock web checker years ago, and third-party 'lock check' sites are guesswork. The only reliable test happens at handover, on the seller's paired iPhone.",
        ],
        list: [
          "On the seller's iPhone, open the Watch app → All Watches → tap the watch → Unpair Apple Watch, and watch it complete.",
          "The watch must keep its cellular plan removed if cellular — ask for 'Remove plan' rather than 'Keep plan' if offered.",
          "After unpair, watch the watch reboot to the 'Hello' pairing screen with no Apple ID password loop.",
          "Bring your own iPhone close and confirm pairing starts cleanly and proceeds normally.",
          "Fail: any ownership screen, family-setup screen, or Apple ID prompt means walk away.",
        ],
      },
      {
        heading: "Step 4: Battery health — official and hidden readings",
        body: [
          "Apple Watch batteries are small and the service costs steep rupees, so battery condition is the biggest price factor. Apple's design limit is 80% capacity at 1000 cycles — a watch used daily for three years normally lands in the mid-80s.",
        ],
        list: [
          "Official check: on the watch itself, Settings → Battery → Battery Health shows Maximum Capability. 90–100% is excellent; 80–89% is worth negotiating; below 80% (or a 'needs service' message) requires a large discount.",
          "Hidden cycle count: if the seller enabled Analytics sharing, open the Watch app on their iPhone → General → Diagnostic Logs → open the file named Analytics-YYYY-MM-DD for today's date, and share it to a Mac to search for 'last_value_CycleCount'.",
          "Real-world drain: with the watch on your wrist, note the percentage on arrival, do 15–30 minutes of light use, then re-check — the drain should be under 5% in that window with the display active.",
          "Charging test: dock it on the charger puck and confirm charging starts immediately, then nudge the watch — worn sensor backs interrupt charging intermittently.",
        ],
        code: [
          {
            label: "hidden cycle-count lookup",
            cmd: "Watch app → General → Diagnostic Logs → Analytics-YYYY-MM-DD → search: last_value_CycleCount",
            note: "Works only if the seller enabled Analytics sharing (Settings → Privacy & Security → Analytics & Improvements → Share iPhone & Watch Analytics). No data is not a defect — just an extra data point.",
          },
        ],
      },
      {
        heading: "Step 5: Screen, crown, sensor and band checks",
        list: [
          "Screen originality: tilt the display at an angle — replaced screens show colour shift or a slightly proud edge where glass meets case; run a whole-screen call on brightness to check for tint.",
          "Digital Crown: rotate it for a smooth, click-free scroll — grime and wear are common failure points — and confirm the side button clicks crisply.",
          "Heart-rate sensor: start a 1-minute workout and confirm live BPM reads plausibly (on your wrist, not the seller's).",
          "Back sensors: inspect the ceramic back for cracks and charging connector wear — a cracked back is a genuine repair cost.",
          "Water-resistance history: ask whether it was a pool-swimmer's watch; moisture inside the speaker grill shows as muffled audio.",
          "Bands and mechanism: release both bands — third-party bands frequently jam the slider, and a stuck band canal limits your own band choices.",
          "eSIM (cellular models): confirm the cellular plan is released from the seller's carrier, then walk through adding a trial on your own carrier if you intend to use cellular.",
        ],
      },
      {
        heading: "Step 6: Free verification tools",
        table: {
          headers: ["Test purpose", "Website / utility", "What to do"],
          rows: [
            [
              "Model, warranty & AppleCare check",
              "https://checkcoverage.apple.com",
              "Serial lookup — the model must match the watch in hand, and any remaining coverage adds used value.",
            ],
            [
              "Battery drain benchmark",
              "Notes + a 30-min walk test",
              "Record start/end percentages during light use; more than 5% drain in 30 minutes flags a tired battery.",
            ],
            [
              "watchOS support window",
              "Settings → General → Software Update",
              "Runs a check directly on the watch — confirms it still receives the newest watchOS version.",
            ],
          ],
        },
      },
      {
        heading: "What a used Apple Watch should cost",
        body: [
          "Apple Watches depreciate faster than iPhones after a newer generation launches — typically 40–50% of launch price within two years. Aluminium Sport models are the cheapest entry; Series and Ultra models hold value better.",
          "Bands are personal taste — a replacement sport band runs ₹800–2,000, so worn bands are minor negotiation points, not dealbreakers.",
        ],
      },
    ],
    faq: [
      {
        q: "How do I remove Activation Lock from a used Apple Watch?",
        a: "You cannot remove it yourself — only the previous owner can. Watch the seller unpair the watch from their iPhone via the Watch app in front of you. Apple's public Activation Lock website checker no longer exists, so the handover unpair test is the only reliable verification.",
      },
      {
        q: "How long does a used Apple Watch battery last?",
        a: "Check Maximum Capacity in Settings → Battery → Battery Health on the watch. 90% or above is excellent; below 80% means a battery service is due, which should come off the price. A weekly usage test on your wrist during the meeting is a practical backstop.",
      },
      {
        q: "Can I check the cycle count of an Apple Watch?",
        a: "Only via the hidden analytics log: Watch app → General → Diagnostic Logs → today's Analytics file, shared to a computer and searched for 'last_value_CycleCount'. It works only if analytics sharing was enabled by the previous owner, so treat it as a bonus data point.",
      },
      {
        q: "GPS or cellular Apple Watch — which is better used?",
        a: "GPS models cost less and suit most users. Cellular adds independence for calls and music, but confirm the seller's eSIM plan was released and that your carrier supports the model before paying the ₹4,000–6,000 cellular premium.",
      },
      {
        q: "Do bands from my old Apple Watch fit a used one?",
        a: "Yes — bands are size-specific (38/40/41 mm vs 42/44/45/49 mm) but interchangeable across generations within the same size group. Test that both bands release smoothly; jammed band sliders are a common wear point.",
      },
    ],
  },
  {
    slug: "buy-second-hand-airpods",
    device: "AirPods",
    category: "airpods",
    title:
      "How to buy second-hand AirPods — the complete anti-fake guide",
    description:
      "Buying used or refurbished AirPods? Verify the serial for the model, check firmware against Apple's current list, test ANC/transparency, per-bud battery drain and run the anti-clone checks.",
    image: GUIDE_IMAGES.airpods,
    updatedAt: "2026-11-10",
    readTime: "8 min read",
    intro:
      "AirPods are the most counterfeited Apple product period — 'master copies' replicate the case, the pairing animation and even serial numbers. But fakes decompose under a 5-minute test: they never receive Apple firmware updates, their active-noise features stutter, and their per-bud battery drains unevenly. This programme catches them at the seller's table.",
    sections: [
      {
        heading: "Step 1: Serial number and model verification",
        body: [
          "AirPods serials live in the equipment, not just on the box. Confirm you are reading the right serial in the first place:",
        ],
        list: [
          "Standard AirPods and AirPods Pro (1st gen): under the lid of the charging case. AirPods Pro (2nd gen): under the lid or on the charge-case bottom. AirPods Max: lift the left magnetic ear cushion.",
          "On a paired iPhone: Settings → Bluetooth → (i) next to the AirPods shows model name, model number, serial and firmware — this is the authoritative display.",
          "Enter the serial at checkcoverage.apple.com — an invalid serial is definitive proof of a fake.",
          "Warning: a valid serial is not enough. Cloners copy genuine serials from real retail boxes onto fakes. What matters is internal consistency (Step 2) plus the firmware test (Step 3).",
        ],
      },
      {
        heading: "Step 2: Consistency and build checks — clone killshots",
        list: [
          "Model consistency: the model number shown in Bluetooth settings must match the physical generation (AirPods 3rd gen has a shorter stem and open design; Pro models have silicone tips; Max has over-ear cups).",
          "Serial consistency: compare the case-lid serial with the Bluetooth settings serial — cheap clones often show different numbers in each place.",
          "Accessory-to-model: silicon tips only on Pro models; no tips on AirPods 3; MagSafe support on the cases should match the claimed generation.",
          "Text quality: printed serials on genuine buds are sharp and consistently styled; laser-etched clones look blotchy at an angle.",
          "Weight and mechanism: genuine lids open with a specific detent, and hinge tightness is manufacture-grade. Clones feel loose and rattle something inside.",
        ],
      },
      {
        heading:
          "Step 3: Firmware check — the single most reliable clone test",
        body: [
                    "Apple pushes firmware updates automatically over Bluetooth while the buds charge near a connected iPhone — clones never enter that pipeline. Read the firmware version under Settings → Bluetooth → (i) → About and compare with the table below. One version behind is normal; a version Apple has never published, an empty About section, or a firmware that never changes all mean the pair never touched Apple's update system: fake.",
        ],
        table: {
          headers: ["Model", "Current Apple firmware (2026)"],
          rows: [
            ["AirPods Pro 3 / Pro 2 / AirPods 4 (both)", "9A348"],
            ["AirPods 5", "9A350"],
            ["AirPods Max 2", "9A348"],
            ["AirPods Max 1 (USB-C)", "7E108"],
            ["AirPods Max 1 (Lightning)", "6F25"],
            ["AirPods Pro 1 / AirPods 3 / AirPods 2", "6F21"],
            ["AirPods 1", "6.8.8"],
          ],
        },
      },
      {
        heading: "Step 4: Feature behaviour tests",
        list: [
          "Pairing animation: open the case near an unlocked iPhone — genuine AirPods show the native animated card. Clones appear only in the general Bluetooth list.",
          "Noise control (Pro/Max): toggle Noise Cancellation, Transparency and off — genuine drivers switch modes with a distinct seal-fitting measure; clones change volume slightly rather than cancelling sound.",
          "Ear detection: remove a bud — genuine playback pauses automatically and resumes when re-seated.",
          "Find My: (2nd gen and later) confirm the pair appears in Find My after connecting with your Apple ID — no Find My presence after pairing signals a clone.",
          "Battery widget: the iOS battery widget shows separate percentages for each bud and the case. Clones typically show a single figure or no widget at all.",
          "Spatial Audio: test head-tracking on supported models — clones either lack the toggle or fake it with a pan effect.",
        ],
      },
      {
        heading: "Step 5: Per-bud battery and sound test",
        list: [
          "Fully charge the case and both buds, then play continuous audio at moderate volume for 30 minutes.",
          "Healthy buds lose roughly 5–6% in 30 minutes. A bud draining noticeably faster than its twin means a dying battery — non-replaceable, so discount by the ₹3,000–4,000 Apple service cost.",
          "Test Transparency mode with your ear uncovered and Noise Cancellation in a busier space before the seller packs up.",
          "Play a bass-heavy track as loudness — crackling speakers at high volume mean water or moisture damage inside a stem.",
          "Pro models: confirm included ear tips (S/M/L) are the genuine magnetic-fit type, since replacements retail for ₹900+.",
        ],
      },
      {
        heading: "Step 6: Free verification tools and links",
        table: {
          headers: ["Test purpose", "Website / utility", "What to do"],
          rows: [
            [
              "Serial authenticity check",
              "https://checkcoverage.apple.com",
              "An invalid result is definitive proof of a fake; a valid serial still needs the firmware and consistency tests.",
            ],
            [
              "Third-party serial lookup",
              "https://www.imei.info/airpods-serial-number",
              "Cross-checks the model an AirPods serial resolves to, revealing recycled serials from other products.",
            ],
            [
              "Firmware reference list",
              "https://support.apple.com/en-us/106325",
              "Apple's official current firmware versions per model — compare against the About screen.",
            ],
            [
              "Serial location guide",
              "https://support.apple.com/en-us/108041",
              "Apple's official guide to where each AirPods generation prints its serial.",
            ],
          ],
        },
      },
      {
        heading: "What genuine used AirPods should cost",
        body: [
          "AirPods depreciate quickly after a new generation launch — expect 45–55% of launch price within two years for genuine, healthy pairs. Pro models with batteries below 80% still sell, but should be priced with the ₹3,000–4,000 service cost subtracted.",
          "With AirPods especially, a seller who proves firmware and battery behaviour is worth paying slightly more than one offering a steep discount. Deals that look too good get clone-checked quickly — and clones often pass a casual glance.",
        ],
      },
    ],
    faq: [
      {
        q: "How do I tell if second-hand AirPods are fake?",
        a: "Run three tests together: the serial must verify at checkcoverage.apple.com, the model and firmware in Settings → Bluetooth → (i) → About must match Apple's current firmware list for that generation, and the native pairing animation plus per-bud battery widget must work. Clones never receive Apple firmware, so the firmware string is the most reliable single tell.",
      },
      {
        q: "Can AirPods batteries be replaced?",
        a: "Not by users — Apple charges an out-of-warranty service fee close to buying refurb buds separately. That is why a 30-minute drain test matters: each bud should lose roughly 5–6% in half an hour of continuous playback.",
      },
      {
        q: "Are used AirPods Pro worth it over new standard AirPods?",
        a: "If battery drain tests well and noise cancelling matters to you, a genuine used Pro at 40–50% off launch price is excellent value. With a worn battery or dubious authenticity, the price advantage disappears — a new standard model costs about the same.",
      },
      {
        q: "Do second-hand AirPods have Activation Lock?",
        a: "No — AirPods have no Activation Lock tied to a previous owner (unlike iPhones, iPads, Macs and Apple Watches), so pairing is instant with any Apple ID. That is also why authenticity checks matter more here than ownership checks.",
      },
    ],
  },
  {
    slug: "buy-second-hand-accessories",
    device: "Accessories",
    category: "accessories",
    title:
      "How to buy second-hand Apple accessories in Bangalore — Apple Pencil, MagSafe, cables and more",
    description:
      "The anti-fake guide for used Apple accessories in Bangalore: Apple Pencil pairing and serial tests, MFi cable markings, MagSafe charger checks, Magic Keyboard and AirTag verification.",
    image: GUIDE_IMAGES.accessories,
    updatedAt: "2026-11-10",
    readTime: "8 min read",
    intro:
      "Apple accessories are chaos territory on the second-hand market: clones of Pencils, MagSafe chargers, Lightning cables and AirTags are everywhere in Bangalore, often sold at 50–70% off 'new' prices that are themselves below Apple retail. The good news: nearly every fake decomposes under physical inspection, a pairing test, or a serial lookup. Here is the drill for the most commonly traded accessories.",
    sections: [
      {
        heading: "Step 1: The universal accessory checks",
        list: [
          "Serial number: almost every Apple accessory has one (Pencil, MagSafe charger, AirTag, Magic Keyboard). Verify it at checkcoverage.apple.com — plus compare against the box label where supplied.",
          "Price sanity: a used Apple Pencil or MagSafe charger offered at 30% of retail with 'bill not available' is usually a clone, not a bargain.",
          "Packaging: genuine Apple packaging uses consistent font, tight die-cut moulds and aligned print. Clones show spacing errors and weak matte finishes.",
          "Weight: genuine Apple hardware uses solid internals. Counterfeit chargers and Pencils are noticeably lighter — flick and listen for the hollow, plasticky sound.",
        ],
      },
      {
        heading: "Step 2: Apple Pencil — the pairing test comes first",
        body: [
          "Generations matter physically: 1st generation plugs into a Lightning port (older iPads), 2nd generation snaps magnetically to the right edge, and the USB-C Pencil / Pencil Pro connect to newer models. Pair the exact combination in front of the seller.",
        ],
        list: [
          "Pairing: 1st gen pairs when capped-plugged into Lightning; 2nd gen and Pencil Pro pair on magnetic snap; USB-C Pencil pairs via the cable. A 'could not pair' error indicates internal faults or a clone.",
          "Pressure test: draw slow, light and fast strokes in a sketch app — clones either lack pressure sensitivity entirely or fake it with width simulation that fails at low pressure.",
          "Double-tap test: 2nd gen and Pencil Pro support the double-tap tool switch — clones do not expose the setting under Settings → Apple Pencil.",
          "Serial check: Settings → Apple Pencil shows the serial (and on 1st gen it is printed under the cap) — verify at checkcoverage.apple.com.",
          "Physical: genuine Pencils have crisp, dark 'Apple Pencil' printing and a tight-fitting cap. Clones show thin, faded or mis-spaced type.",
        ],
      },
      {
        heading: "Step 3: MagSafe chargers, adapters and cables — MFi drills",
        body: [
          "Counterfeit chargers are a genuine fire risk, not just a performance issue. A few physical details separate genuine Apple and MFi-certified gear from clones:",
        ],
        list: [
          "Lightning cable text: a genuine Apple Lightning-to-USB cable prints 'Designed by Apple in California' plus 'Assembled in China/Vietnam' and a 12-digit serial, about 17 cm from the USB connector — check spacing and print sharpness.",
          "Lightning connector: genuine ones are a single piece with smooth, rounded gold or silver contacts; counterfeit connectors are multi-piece, rough or square, with white or black faceplate inserts that genuine units never use.",
          "USB shell: genuine USB connectors have evenly spaced trapezoidal interlocks and a flat, smooth surface — fake shells show right-angle notches and grainy finishes.",
          "Plug pins: genuine 20W adapters have matte, solid-metal pins (flick test: solid sound, not hollow), with at least 9.5 mm between pin edge and charger edge.",
          "Weight: genuine 20W USB-C power adapters weigh roughly 40 g+ — clones are routinely under 30 g.",
          "MFi badge: certified third-party accessories carry the MFi badge on packaging — but the badge itself is copied, so treat it as one signal among several. USB-C-to-USB-C cables legitimately often lack MFi, so do not reject them for that alone.",
          "Safety: any charger that heats up strongly, smells burnt or sparks: reject regardless of paperwork.",
        ],
      },
      {
        heading: "Step 4: Magic Keyboard and keyboards",
        list: [
          "Serial: printed on the underside — verify at checkcoverage.apple.com and confirm the model (Magic Keyboard vs Magic Keyboard with Touch ID) matches the listing.",
          "Key test: press every key including the function row and track each stabiliser for uneven travel.",
          "Battery: the model charges over Lightning or USB-C — confirm it charges from your laptop and that the battery indicator appears in macOS/iOS Bluetooth settings.",
          "Touch ID models: the Touch ID key only works when paired with a supported Mac — insist on a live pairing demo before paying.",
        ],
      },
      {
        heading: "Step 5: AirTag and Find My-compatible accessories",
        list: [
          "Serial and battery: twist the cover off (three-finger press-and-rotate) and find the serial under the battery — a missing or mismatched serial means a clone. Verify at checkcoverage.apple.com.",
          "Find My test: pair it to your Apple ID on the spot, confirm it appears in the Find My app and plays a sound through Precision Finding.",
          "Blocked-item check: confirm it is not registered to anyone else — a used AirTag still bound to another Apple ID behaves erratically and cannot be paired.",
        ],
      },
      {
        heading: "Step 6: Verification tools and links",
        table: {
          headers: ["Test purpose", "Website / utility", "What to do"],
          rows: [
            [
              "Serial and warranty check",
              "https://checkcoverage.apple.com",
              "Works for Pencils, MagSafe chargers, AirTags and keyboards — an invalid serial is a clone marker.",
            ],
            [
              "MFi badge reference",
              "https://www.apple.com/mfi/",
              "Apple's MFi program page — search genuine badge examples before comparing packaging.",
            ],
            [
              "Lightning cable markings",
              "https://support.apple.com/en-us/111103",
              "Apple's official counterfeit-cable identification guide with genuine connector and text references.",
            ],
          ],
        },
      },
      {
        heading: "What used Apple accessories should cost",
        body: [
          "Apple Pencils hold value surprisingly well (70–80% after two years) because demand stays constant from students and designers; MagSafe chargers and cables depreciate fast (50–60%) since yearly iPhone refreshes drive trade-ins.",
          "With accessories, condition alone decides little — authenticity is the entire market. A genuine, lightly used Pencil is worth triple a flawless clone, and the clone will fail the pairing test within a year.",
        ],
      },
    ],
    faq: [
      {
        q: "How do I know if a used Apple Pencil is fake?",
        a: "Pair it with a compatible iPad first — clones often refuse to pair or lack real pressure sensitivity and double-tap. Then check the serial in Settings → Apple Pencil and confirm it verifies at checkcoverage.apple.com. Genuine type printing is crisp and dark; clones show thin, faded fonts.",
      },
      {
        q: "Do fake MagSafe chargers damage my iPhone?",
        a: "Yes — uncertified chargers can overheat, deliver unstable wattage, or damage the charging IC. Genuine 20W adapters weigh around 40 g with solid metal pins; clones are lighter with hollow-sounding, glossy pins. Apple's official counterfeit guide lists the physical markers to compare.",
      },
      {
        q: "Is my used Apple Pencil still under warranty?",
        a: "Enter the serial from Settings → Apple Pencil at checkcoverage.apple.com. It shows any remaining warranty or AppleCare+. An invalid serial proves the Pencil is counterfeit.",
      },
      {
        q: "How do I check if a used AirTag is genuine?",
        a: "Twist off the cover and verify the serial printed under the battery at checkcoverage.apple.com, then pair it to your Apple ID and confirm it appears in Find My with sound playback. Genuine AirTags also support Precision Finding on U1-equipped iPhones.",
      },
      {
        q: "Are third-party Apple accessories fakes?",
        a: "No — certified third-party accessories carry Apple's MFi badge and are legitimate. Fakes are 'Apple-branded' or 'MFi-badged' items with no certification behind them. Judge on physical details, weights, serials and verified sellers rather than the badge alone.",
      },
    ],
  },
];

export function getGuide(slug: string): Guide | undefined {
  return GUIDES.find((guide) => guide.slug === slug);
}
