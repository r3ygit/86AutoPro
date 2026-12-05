/* =====================================================================
   86AutoPro AI — knowledge base (assistant-data.js)
   ---------------------------------------------------------------------
   This file holds everything the assistant KNOWS. You can edit answers
   here without touching assistant.js.

   How an entry ("intent") works:
     id        unique name (letters, numbers, _ )
     title     short label, used on "Did you mean…?" buttons
     k         keywords. "word|3" gives that word a weight of 3 (default 1).
               Multi-word phrases are allowed ("view all").
     a         list of answers. One is picked at random each time, so
               the assistant doesn't repeat itself word for word.
               Formatting: **bold**, new lines, "- " bullets,
               [link text](page.html)
     more      (optional) longer answer used when the visitor says
               "tell me more" / "how?" / "explain" right after.
     next      (optional) follow-up question buttons to show.
     cpm       (optional) true = Car Parking Multiplayer topic; a small
               "may differ by game version" note is added.

   RULE: never add a car, price, seller, payment method or contact
   detail here that is not real.
   ===================================================================== */
window.AP86_DATA = {
  name: "86AutoPro AI",

  /* Real contact taken from the website. Do not add contacts that don't exist. */
  support: {
    instagramHandle: "@86autopro",
    instagramUrl: "https://www.instagram.com/86autopro"
  },

  /* Live car listings (read-only). These are the SAME public values your
     pages already use. The "publishable" key is designed to be public —
     never put a "secret" / "service_role" key here. */
  supabase: {
    url: "https://pcpzktqktjamtyrekwid.supabase.co",
    publishableKey: "sb_publishable_XPgXVzuaPDgK9iKZgGOIVg_SpiwcwuO",
    table: "cars",
    columns: "id,name,price,status,seller,owner,is_associated,associated_company"
  },

  welcome: [
    "Hey! I'm **86AutoPro AI** 👋\nI can help you find your way around the marketplace and answer Car Parking Multiplayer questions. What do you need?",
    "Welcome to 86AutoPro! I'm the built-in assistant. Ask me about buying a car, your wishlist, or tuning in CPM."
  ],

  suggestions: [
    "How can I buy a car?",
    "How do I save a car to my wishlist?",
    "What are 1/1 cars?",
    "What is a custom bodykit?",
    "How do I contact a seller?",
    "How do I tune my CPM car?",
    "How does multiplayer work?"
  ],

  /* Shown when nothing matches. {ig} becomes the Instagram link. */
  fallback: [
    "I'm not sure about that one, and I'd rather not guess. For anything I can't answer, message 86AutoPro on Instagram: {ig}.",
    "Honestly, I don't know the answer to that. The 86AutoPro team can help directly on Instagram: {ig}.",
    "That's outside what I know right now. Try rephrasing, or ask the team on Instagram at {ig}."
  ],
  fallbackNext: ["How can I buy a car?", "Show available cars", "How do I tune my CPM car?"],

  /* Words that are rewritten before matching (spelling variants, short forms, Hinglish). */
  synonyms: {
    "car parking multiplayer": "cpm", "car parking": "cpm", "carparking": "cpm",
    "one of one": "oneofone", "1 of 1": "oneofone", "1/1": "oneofone", "1of1": "oneofone", "1 1 car": "oneofone car",
    "body kit": "bodykit", "body kits": "bodykit", "bodykits": "bodykit", "widebody": "bodykit wide",
    "wish list": "wishlist", "wishlisht": "wishlist", "favourite": "wishlist", "favorite": "wishlist", "favourites": "wishlist", "favorites": "wishlist",
    "log in": "login", "signin": "login", "sign in": "login",
    "sign up": "register", "create an account": "register", "make an account": "register", "open an account": "register", "open account": "register",
    "how to by": "how to buy", "by a car": "buy a car", "by car": "buy car", "by cars": "buy cars", "byu": "buy", "bye a car": "buy a car", "signup": "register", "create account": "register", "make account": "register", "new account": "register",
    "gear box": "gearbox", "trans": "transmission", "suspention": "suspension", "suspenssion": "suspension",
    "insta": "instagram", "ig": "instagram", "dm": "message",
    "mp": "multiplayer", "online": "multiplayer",
    "u": "you", "ur": "your", "r": "are", "pls": "please", "plz": "please", "wat": "what", "wht": "what", "hw": "how", "hlp": "help",
    "kaise": "how", "kese": "how", "kya": "what", "gaadi": "car", "gadi": "car", "gaddi": "car",
    "kharidna": "buy", "kharide": "buy", "kharidu": "buy", "lena": "buy", "paisa": "price", "paise": "price", "kitna": "price", "kitne": "price",
    "rs": "price", "rupees": "price", "inr": "price", "cost": "price", "costs": "price", "rate": "price",
    "purchase": "buy", "order": "order", "orders": "order", "checkout": "checkout", "check out": "checkout",
    "hp": "power", "horsepower": "power", "bhp": "power",
    "hi": "hello", "hey": "hello", "hii": "hello", "hlo": "hello", "yo": "hello", "namaste": "hello",
    "thx": "thanks", "ty": "thanks", "thank": "thanks", "tysm": "thanks"
  },

  intents: [
    /* ---------------- Small talk ---------------- */
    { id: "greet", title: "Say hello",
      k: ["hello|3", "good morning|3", "good evening|3", "sup|2"],
      a: ["Hey! 👋 What can I help you with — the marketplace or CPM?",
          "Hello! Ask me anything about buying cars on 86AutoPro or playing CPM.",
          "Hi there! Looking for a car, or need help with the game?"],
      next: ["How can I buy a car?", "Show available cars", "How do I tune my CPM car?"] },

    { id: "thanks", title: "Thanks",
      k: ["thanks|3", "appreciate|2", "helpful|2", "great help|2", "nice|1", "cool|1"],
      a: ["You're welcome! Anything else?", "Happy to help 🙌", "Anytime! Shout if you need anything else."] },

    { id: "bye", title: "Goodbye",
      k: ["bye|3", "goodbye|3", "see you|2", "later|1", "done|1"],
      a: ["See you around! Good luck with your next build 🏁", "Bye! Come back anytime."] },

    { id: "identity", title: "About this assistant",
      k: ["who are you|4", "what are you|4", "chatgpt|4", "gpt|3", "real ai|3", "bot|2", "robot|2", "human|2", "real person|3", "your name|3", "are you ai|4"],
      a: ["I'm **86AutoPro AI**, a built-in assistant that runs right here in your browser. I'm **not** ChatGPT and I'm not connected to a live AI model — I answer from a knowledge base about 86AutoPro and CPM, plus live car listings from the site. If I don't know something, I'll say so.",
          "I'm the site's own rule-based assistant, not ChatGPT or a human. I match your question to what I know about 86AutoPro and Car Parking Multiplayer, and I can look up the live car list. For a real person, message {ig} on Instagram."] },

    { id: "human", title: "Talk to a person",
      k: ["talk to human|5", "real human|4", "support|3", "customer service|4", "contact you|3", "contact 86autopro|5", "contact team|4", "help me please|1", "agent|2", "admin|2", "owner|1", "complaint|3", "problem with|1"],
      a: ["The best way to reach the 86AutoPro team is Instagram: {ig}. Send them a message with your question (and the car name if it's about a car). Never share passwords there either.",
          "You can reach a real person at {ig} on Instagram — that's the official 86AutoPro account linked on this site."],
      next: ["How do I get help with my order?", "How do I contact a seller?"] },

    /* ---------------- Marketplace ---------------- */
    { id: "browse", title: "Browsing cars",
      k: ["browse|3", "see cars|3", "view cars|3", "all cars|3", "collection|3", "explore|3", "listing|2", "listings|2", "find car|2", "where cars|2", "view all|3", "more cars|2", "featured|2"],
      a: ["To browse cars:\n- On the home page tap **EXPLORE COLLECTION** (or scroll to **Featured Collection**).\n- The first few cars are shown — tap **VIEW ALL CARS** to see the full list.\n- Tap any car to open its page with photos, price, seller and description.",
          "Head to the **Featured Collection** on the [home page](index.html). Tap **VIEW ALL CARS** to load every listing, then tap a car for its details. Want me to list what's available right now? Just ask \"show available cars\"."],
      next: ["Show available cars", "How do I use search and filters?", "How can I buy a car?"] },

    { id: "search", title: "Search and filters",
      k: ["search|3", "filter|3", "filters|3", "sort|2", "find specific|2", "look for|2", "sold out filter|3", "available filter|3"],
      a: ["In **Featured Collection** on the home page:\n- Use the filter buttons: **All**, **Available**, **Sold Out**.\n- Type in **🔍 Search cars...** to search by car name — results update as you type.\n\nTip: search looks at car **names**, so try the model name (for example the brand or model you want).",
          "Filters live just above the car grid on the [home page](index.html): **All / Available / Sold Out**. The search box underneath filters by car name instantly. You can also ask me — e.g. \"cars under 500\" or \"cheapest car\"."],
      next: ["Show available cars", "What's the cheapest car?", "What are 1/1 cars?"] },

    { id: "oneofone", title: "1/1 cars",
      k: ["oneofone|5", "unique car|3", "rare car|2", "exclusive|2", "only one|2"],
      /* EDIT ME: adjust this wording to exactly how YOU define 1/1 cars. */
      a: ["A **1/1 (one-of-one)** car is a unique build — the idea is that only one car exists with that exact design and spec.\n\nThe site doesn't have a separate 1/1 filter right now, so check each car's **name and description**, and confirm with the seller before you buy if being 1/1 matters to you.",
          "**1/1** means one-of-one: a car meant to be the only one with that look and spec. To be sure a listing really is 1/1, read its description on the car page or ask the seller (**📸 Contact Seller**) before buying."],
      next: ["What is a custom bodykit?", "What are HD clean cars?", "How do I contact a seller?"] },

    { id: "bodykit", title: "Custom bodykit cars",
      k: ["bodykit|5", "custom body|3", "kit|1", "wide|1", "aero|2", "spoiler|1", "bumper|1"],
      /* EDIT ME if your definition differs. */
      a: ["A **custom bodykit** car has body parts changed from the stock look — things like bumpers, side skirts, spoilers or wider arches — to give it a unique style.\n\nOn 86AutoPro there's no separate bodykit filter at the moment, so check the car's **photos and description** to see exactly what's included.",
          "**Custom bodykit** = the car's body has been modified (bumpers, skirts, wing, wide arches, etc.). Each listing's photos show the kit — open the car page and swipe through the images. If you're unsure what's included, ask the seller."],
      next: ["What are 1/1 cars?", "What are HD clean cars?", "How do bodykits work in CPM?"] },

    { id: "hdclean", title: "HD clean cars",
      k: ["hd|4", "hd clean|5", "clean car|4", "clean cars|4", "high definition|3", "clean build|3"],
      /* EDIT ME: write exactly what HD Clean means on 86AutoPro. */
      a: ["**HD Clean** cars are builds focused on a sharp, clean look — tidy design and high-quality detail rather than a wild style. Exactly what's included can vary by car, so check the listing's photos and description, and ask the seller if you need specifics.",
          "\"HD Clean\" usually describes a car with a crisp, clean finish and good detail. Because it can mean slightly different things per build, the car's own page (photos + description) is the best guide."],
      next: ["What are 1/1 cars?", "What is a custom bodykit?", "Show available cars"] },

    { id: "badges", title: "Badges on cars",
      k: ["badge|4", "86 spec|5", "medal|2", "label|1", "company badge|4", "green|1", "tag|1"],
      a: ["Badges on a car card:\n- **AVAILABLE** (green) — the car is listed as available.\n- **SOLD OUT** (red) — it's been sold.\n- **86 Spec 🏅** — the car is marked as associated with 86AutoPro.\n- **A garage name** — the car is marked as associated with that partner garage."],
      next: ["How can I buy a car?", "Show available cars"] },

    { id: "wishlist", title: "Wishlist",
      k: ["wishlist|5", "heart|3", "save car|4", "save for later|4", "saved cars|4", "bookmark|3", "like car|2"],
      a: ["To save a car:\n- Tap the **♥ heart** on a car card on the [home page](index.html).\n- You need to be **logged in** — if you aren't, you'll be taken to the login page first.\n- See all saved cars under **♥ Wishlist** in the top bar.\n- Tap the heart again to remove a car.",
          "Hit the **♥** in the corner of any car card (while logged in) and it's saved to your [Wishlist](wishlist.html). The number next to ♥ in the top bar shows how many you've saved. Tap the heart again to unsave."],
      more: "Your wishlist is saved to your **account**, so it follows you when you log in on another device. If a heart doesn't stick, refresh the page and check you're still logged in.",
      next: ["How do I create an account?", "Show available cars"] },

    { id: "register", title: "Create an account",
      k: ["register|5", "account|2", "join|2", "new user|3", "make profile|2"],
      a: ["To create an account:\n- Open [Login](login.html) from the top bar.\n- Tap the **Create account** tab.\n- Enter a name (your CPM name works), email and a password of at least 8 characters.\n- If you receive a verification email, open its link to confirm.\n\nI'll never ask for your password here — only type it on the login page itself.",
          "Go to [Login](login.html) → **Create account**, fill in name, email and a password (8+ characters), and you're in. Having an account lets you use the wishlist."],
      next: ["How do I log in?", "How do I save a car to my wishlist?"] },

    { id: "login", title: "Log in / password",
      k: ["login|5", "logout|3", "log out|3", "forgot password|5", "reset password|5", "cant login|5", "verify email|4", "verification|3", "password|2", "my account|3", "profile|2"],
      a: ["Log in from **Login** in the top bar using your email and password. Forgot it? Tap **Forgot password?** on the [login page](login.html) and a reset link is emailed to you.\n\nOnce logged in, your name appears in the top bar — tap it to open your account page.",
          "Use the [login page](login.html). If you can't remember your password, tap **Forgot password?** and follow the email link. Check your spam folder if the email doesn't show up.\n\nPlease don't type your password into this chat."],
      next: ["How do I create an account?", "How do I save a car to my wishlist?"] },

    { id: "contact_seller", title: "Contact a seller",
      k: ["contact seller|6", "seller|3", "message seller|5", "talk to seller|5", "who is selling|3", "seller instagram|5", "reach seller|4"],
      a: ["To contact a seller:\n- Open the car's page.\n- Tap **📸 Contact Seller** — it opens the seller's Instagram.\n\nIf a car doesn't show that button, message 86AutoPro at {ig} and mention the car's name.",
          "Each car page shows the **Seller** name, and if the seller added one, a **📸 Contact Seller** button that links to their Instagram. No button? Ask {ig} instead."],
      next: ["How can I buy a car?", "How do prices work?"] },

    { id: "prices", title: "Prices & availability",
      k: ["price|3", "how much|4", "expensive|2", "cheap|2", "discount|3", "negotiate|3", "bargain|3", "available|2", "availability|3", "sold|2", "in stock|3", "stock|2"],
      a: ["Each car shows its **price in ₹** on its card and its page. The green **AVAILABLE** or red **SOLD OUT** badge shows its status — sold cars can't be added to your cart.\n\nI can't offer discounts or negotiate. For price questions, contact the seller or {ig}. You can also ask me things like \"cheapest car\" or \"is [car name] available\".",
          "Prices are listed in **₹** on every car. **AVAILABLE** means you can add it to your cart; **SOLD OUT** means it's gone. Want me to check a specific car? Type its name, e.g. \"price of …\"."],
      next: ["Show available cars", "What's the cheapest car?", "How can I buy a car?"] },

    { id: "buy", title: "How to buy",
      k: ["buy|5", "how buy|4", "purchase request|5", "get car|3", "own car|2", "cart|3", "add to cart|5", "checkout|5", "place order|4", "submit order|4"],
      a: ["Here's how buying works on 86AutoPro:\n- Open the car you want and tap **🛒 ADD TO CART**.\n- Open your **cart** (🛒 top right) and tap **Proceed To Checkout**.\n- Enter your **Instagram ID** and **CPM ID**, then tap **NEXT**.\n- A **payment QR** and the amount to pay are shown.\n- After paying, tick **Payment Completed** and tap **SUBMIT ORDER**.\n- Then message {ig} on Instagram so the team can follow up.\n\nI can't see or confirm payments or orders myself.",
          "Buying in short: **Add to cart → Cart → Proceed To Checkout → Instagram ID + CPM ID → pay using the QR shown → tick Payment Completed → Submit order**. Afterwards, message {ig}. Only tick \"Payment Completed\" once you've actually paid."],
      more: "A few tips:\n- Your cart is stored on **this device/browser** only.\n- To be safe, check out cars from **one seller at a time** — the payment QR shown is chosen for the first car in your cart.\n- Never send your CPM or 86AutoPro password to anyone; the checkout only asks for your Instagram ID and CPM ID.",
      next: ["How do I get help with my order?", "How do I contact a seller?", "Show available cars"] },

    { id: "payment", title: "Payment",
      k: ["payment|4", "pay|4", "qr|4", "upi|3", "paytm|3", "gpay|3", "paypal|3", "card payment|3", "payment method|5", "how to pay|5"],
      a: ["At checkout the site shows a **payment QR code** and the exact amount to pay. That QR is the payment option shown on the site — I can't confirm any other method. If you have questions about paying, message {ig} **before** you pay.\n\n⚠️ Never share card numbers, PINs, OTPs or passwords in chat.",
          "Payment happens on the checkout page: scan the **QR** shown there for the amount displayed, then tick **Payment Completed** and submit. For anything else about payment, ask {ig}. I can't see or confirm payments."],
      next: ["How can I buy a car?", "How do I get help with my order?"] },

    { id: "order_help", title: "Order help",
      k: ["my order|5", "order status|5", "order help|5", "track order|5", "not received|5", "didnt get|4", "didn't get|4", "where is my car|5", "delivery|4", "when will i get|4", "refund|4", "cancel|3", "wrong car|4", "order|2"],
      a: ["I can't see orders or payments, so I can't tell you an order's status. Please message {ig} on Instagram with:\n- The car name\n- Your CPM ID and Instagram ID\n- Roughly when you submitted the order\n\nDon't include passwords or payment details.",
          "For anything about an existing order — status, delivery, refunds or cancellations — the 86AutoPro team handles it directly at {ig}. Give them the car name and your CPM ID. I don't have access to orders, so I can't confirm whether one is complete."],
      next: ["How can I buy a car?", "Talk to a person"] },

    { id: "delivery_time", title: "Delivery time",
      k: ["how long|3", "delivery time|5", "how fast|3", "when delivered|4", "time to get|3"],
      a: ["I don't have reliable information about delivery times, so I won't guess. Please ask {ig} on Instagram — they can tell you for your specific order."] },

    { id: "navigation", title: "Finding your way around",
      k: ["navigate|4", "menu|3", "where is|2", "home page|3", "top bar|3", "find wishlist|3", "find cart|3", "go back|2", "lost|2"],
      a: ["The top bar on the home page has:\n- **Logo** — back to the home page\n- **Collection** — jump to the cars\n- **Instagram** — 86AutoPro's Instagram\n- **♥ Wishlist** — your saved cars\n- **Login** / your name — your account\n- **🛒** — your cart\n\nCar pages also have **← Back to Marketplace**."],
      next: ["How do I browse cars?", "How can I buy a car?"] },

    { id: "about", title: "About 86AutoPro",
      k: ["about|3", "what is 86autopro|5", "86autopro|2", "trust|3", "legit|4", "scam|4", "safe|2", "reviews|2", "partners|3", "garages|3", "collab|3"],
      a: ["**86AutoPro** is a Car Parking Multiplayer marketplace where you can browse and request CPM cars. It works with partner garages including VALV AUTOMOTIVE, GWRAPS, TZ CONCEPTS, SIKE CONCEPTS and AZ VINYLZ.\n\nFor anything I can't answer, the official account is {ig}."],
      next: ["How can I buy a car?", "Show available cars"] },

    { id: "sell", title: "Selling on 86AutoPro",
      k: ["sell my car|6", "list my car|6", "become seller|5", "sell on|4", "add my car|5", "sell car|4"],
      a: ["I don't have details on how to list your own car. Please ask the team at {ig} — they'll tell you if and how you can sell through 86AutoPro."] },

    { id: "safety", title: "Staying safe",
      k: ["hacked|4", "share password|5", "send password|5", "otp|4", "account stolen|5", "safety|3", "secure|2", "privacy|3", "personal info|3", "data|1"],
      a: ["Keep yourself safe:\n- Never share your **86AutoPro or CPM password**, OTPs, or card/bank details — not in this chat, not in DMs.\n- This assistant will never ask for them.\n- Checkout only needs your **Instagram ID** and **CPM ID**.\n- If something feels off, contact {ig} on Instagram.\n\nThis chat isn't sent anywhere — it stays in your browser and is cleared when you close the tab or tap Clear."] },

    /* ---------------- Car Parking Multiplayer ---------------- */
    { id: "cpm_tune", title: "Tuning in CPM", cpm: true,
      k: ["tune|5", "tuning|5", "setup|3", "make car faster|5", "faster|3", "improve car|3", "upgrade|3", "upgrades|3", "performance|3"],
      a: ["Tuning in CPM usually comes in two parts:\n- **Performance upgrades** — engine, turbo and similar parts that add power (costs in-game money).\n- **Fine-tuning** — sliders for things like **suspension height/stiffness, camber, wheel offset and gearbox ratios**.\n\nA good beginner approach: buy the power upgrades first, then adjust gearing for the speed you want, then suspension for handling. Change one thing at a time and test-drive.",
          "Start with **power upgrades**, then fine-tune:\n- **Gearbox** — shorter gears = quicker acceleration, longer = higher top speed.\n- **Suspension** — lower and stiffer = sharper handling (too low can scrape).\n- **Camber/offset** — mostly looks and grip feel.\nAlways test-drive after each change."],
      more: "Good habits when tuning:\n- Write down settings that work before experimenting.\n- Tune for one goal (drift, top speed, street) — one setup rarely does everything.\n- A car with lots of power but default gearing can feel slow; gearing matters a lot.",
      next: ["How do engine upgrades work?", "How does the gearbox work?", "Best suspension setup?", "How do I set up a drift car?"] },

    { id: "cpm_engine", title: "Engine upgrades", cpm: true,
      k: ["engine|5", "power|3", "turbo|4", "nitro|3", "swap|3", "engine swap|5", "v8|3", "v12|3", "exhaust|2", "rpm|2", "intake|2"],
      a: ["**Engine upgrades** raise your car's power. In CPM you can typically buy performance parts (like engine and turbo upgrades) in the tuning/performance menu, and some versions let you **swap the engine** for a different one.\n\nMore power isn't everything: after upgrading, adjust your **gearbox** so the car can actually use it.",
          "To add power, open your car's **performance/tuning** menu and buy the engine-related upgrades (engine, turbo, etc.). Some game versions also offer engine swaps. Then tune your gear ratios — big power with bad gearing just spins the wheels."],
      next: ["How does the gearbox work?", "How do I get more top speed?", "How do I tune my CPM car?"] },

    { id: "cpm_gearbox", title: "Gearbox & transmission", cpm: true,
      k: ["gearbox|6", "gear|4", "gears|4", "transmission|5", "manual|3", "automatic|3", "final drive|5", "gear ratio|5", "shift|3", "clutch|3"],
      a: ["Gearbox basics:\n- **Shorter (lower) ratios** = faster acceleration, lower top speed.\n- **Longer (higher) ratios** = slower acceleration, higher top speed.\n- **Final drive** changes all gears at once — it's the quickest way to trade acceleration for top speed.\n\nYou can usually choose **automatic or manual** in the settings/controls; manual gives you more control for drifting and racing.",
          "Think of gearing as a trade-off: short gears launch hard but top out early; long gears are slower off the line but go faster. Adjust the **final drive** first, then individual gears if your version allows it."],
      next: ["How do I get more top speed?", "How do I set up a drift car?", "Best suspension setup?"] },

    { id: "cpm_topspeed", title: "Top speed", cpm: true,
      k: ["top speed|6", "max speed|6", "fastest|3", "speed|2", "kmh|3", "km/h|3", "faster top|4"],
      a: ["For more **top speed**:\n- Buy all available **power upgrades** first.\n- Make the gearing **longer** (raise the final drive / top gear ratio) until the car just reaches the rev limit in top gear.\n- Too long and the car won't pull in top gear — go back a step.\n- Lower ride height can help stability at high speed."],
      next: ["How does the gearbox work?", "How do engine upgrades work?"] },

    { id: "cpm_suspension", title: "Suspension setup", cpm: true,
      k: ["suspension|6", "camber|5", "ride height|5", "height|2", "stiffness|4", "stance|4", "lower car|4", "lowered|3", "offset|3", "wheel offset|5", "handling|3", "grip|2"],
      a: ["Suspension basics:\n- **Ride height** — lower looks good and improves handling; too low may scrape.\n- **Stiffness** — stiffer = less body roll and sharper turns; softer = more forgiving on bumps.\n- **Camber** — a little negative camber can help grip in corners; a lot is mainly for the stance look.\n- **Wheel offset** — pushes wheels in/out, mostly for looks.\n\nFor a street setup: slightly lowered, medium-stiff, small negative camber.",
          "Start balanced: lower the car a little, set stiffness around the middle, add a small amount of negative camber. Test, then change one slider at a time. Extreme stance looks great in photos but usually drives worse."],
      next: ["How do I set up a drift car?", "How does the gearbox work?"] },

    { id: "cpm_drift", title: "Drift setup", cpm: true,
      k: ["drift|6", "drifting|6", "sideways|3", "slide|2", "handbrake|3", "e brake|3"],
      a: ["Drifting tips for CPM:\n- **Rear-wheel drive** cars are the easiest to drift.\n- More **power** helps keep the car sideways.\n- Use **manual gears** if you can — stay in a lower gear to keep revs up.\n- Tap the **handbrake** to start the slide, then balance it with throttle and steering.\n- Stiffer rear suspension can make the rear step out more easily.\n\nPractice in an open area before trying it in traffic or online."],
      next: ["Best suspension setup?", "How does the gearbox work?"] },

    { id: "cpm_custom", title: "Customisation & bodykits in CPM", cpm: true,
      k: ["customize|5", "customise|5", "customization|5", "customisation|5", "paint|4", "vinyl|4", "livery|4", "wrap|3", "rims|4", "wheels|3", "tint|3", "window tint|4", "plate|3", "number plate|4", "bodykit cpm|5", "body parts|4", "how bodykits work|5", "decal|3", "sticker|3"],
      a: ["Customisation in CPM is done in your **garage**. Depending on the car and game version you can change:\n- **Paint** and finish\n- **Vinyls / liveries** (designs on the body)\n- **Body parts** — bumpers, spoilers, skirts and other bodykit pieces (not every car has them)\n- **Wheels/rims**, tyres and window **tint**\n- Lights and other details\n\nSome items cost in-game money or coins.",
          "Open your car in the **garage** to customise it: paint, vinyls/liveries, body parts (bumpers, spoilers, etc.), wheels and tint. Which body parts are available depends on the car model and the game version."],
      next: ["How do I tune my CPM car?", "What is a custom bodykit?"] },

    { id: "cpm_multiplayer", title: "Multiplayer", cpm: true,
      k: ["multiplayer|6", "server|4", "servers|4", "play with friends|5", "friends|3", "join friend|5", "lobby|3", "room|2", "chat in game|3", "race online|4", "players|2"],
      a: ["Multiplayer basics:\n- Choose the **online/multiplayer** mode from the main menu.\n- Pick a **server** — one close to your region usually means less lag.\n- In the open world you can drive, walk around, chat and race with other players.\n- To play with friends, join the **same server** as them (adding them as friends in-game makes this easier, if your version supports it).\n\nBe careful with in-game trades and deals — only trade with people you trust.",
          "In CPM multiplayer you join a **server** and share an open world with other players — cruising, racing, drifting and chatting. Pick a server near you for the smoothest connection, and to meet friends, join the same server."],
      more: "If multiplayer lags or won't connect:\n- Try a different server (closer region, fewer players).\n- Switch between Wi-Fi and mobile data.\n- Close other apps and lower graphics settings.\n- Make sure your game is updated.",
      next: ["Why is my game lagging?", "How do I earn money in CPM?", "Game controls"] },

    { id: "cpm_controls", title: "Game controls", cpm: true,
      k: ["controls|6", "control|4", "steering|4", "steer|3", "buttons|3", "tilt|3", "joystick|3", "camera|3", "brake|2", "how to drive|4", "settings|2"],
      a: ["Controls in CPM can usually be changed in **Settings**:\n- **Steering type** — on-screen buttons, steering wheel, or tilt (gyro).\n- **Gearbox** — automatic or manual.\n- **Camera** — switch views with the camera button.\n- **Handbrake** for tight turns and drifts.\n\nIf driving feels hard, try a different steering type and lower the steering sensitivity if your version has that option."],
      next: ["How do I set up a drift car?", "How does multiplayer work?"] },

    { id: "cpm_garage", title: "Garage", cpm: true,
      k: ["garage|6", "my cars|3", "store car|3", "car slots|5", "slots|3", "switch car|4", "change car|3", "house|2"],
      a: ["Your **garage** is where your cars live. From there you can usually:\n- Switch which car you're driving\n- Customise paint, vinyls, body parts and wheels\n- Open performance upgrades and tuning\n\nHow many cars you can keep and what each menu looks like can depend on your game version."],
      next: ["How do I tune my CPM car?", "Customisation in CPM"] },

    { id: "cpm_money", title: "Earning money", cpm: true,
      k: ["money|5", "coins|5", "earn|4", "cash|4", "rich|2", "grind|3", "make money|6", "free money|3"],
      a: ["Ways players usually earn in CPM:\n- Completing **missions** and challenges\n- **Races** and other events\n- Rewards offered in the game (these change between versions)\n\nI won't help with hacks, mod menus or \"unlimited money\" tricks — they can get your account **banned**. If someone offers those for a password, it's a scam."],
      next: ["How do I tune my CPM car?", "How does multiplayer work?"] },

    { id: "cpm_beginner", title: "Beginner tips", cpm: true,
      k: ["beginner|6", "new player|6", "start|2", "starting|3", "tips|3", "first car|4", "how to play|5", "guide|3", "noob|4"],
      a: ["New to CPM? A few tips:\n- Start with the **parking missions** — they teach you how the car handles.\n- Pick a steering type you like in **Settings**.\n- Upgrade **one car** properly instead of spreading money across many.\n- In multiplayer, choose a nearby server to avoid lag.\n- Never share your account password with anyone offering \"free cars\" or money."],
      next: ["How do I tune my CPM car?", "Game controls", "How does multiplayer work?"] },

    { id: "cpm_lag", title: "Lag & connection problems", cpm: true,
      k: ["lag|6", "lagging|6", "laggy|6", "ping|5", "disconnect|5", "cant connect|5", "connection|4", "stuck loading|5", "freezes|4", "fps|4", "slow game|4"],
      a: ["To reduce lag:\n- Pick a **server near your region**, with fewer players.\n- Use a stable Wi-Fi connection, or try switching Wi-Fi ↔ mobile data.\n- **Lower graphics** settings in the game.\n- Close other apps running in the background.\n- Make sure CPM is **updated** to the latest version.\n- Restart the game (and your phone) if it's been running a long time."],
      next: ["The game keeps crashing", "How does multiplayer work?"] },

    { id: "cpm_crash", title: "Crashes & game problems", cpm: true,
      k: ["crash|6", "crashing|6", "crashes|6", "closes|4", "bug|4", "glitch|4", "not working|4", "error|3", "black screen|5", "wont open|5"],
      a: ["If CPM keeps crashing:\n- **Update** the game from your app store.\n- Restart your device and free up some storage.\n- Lower the graphics settings.\n- If it started after an update, it may be a game-side bug — check the game's official channels for news.\n\nCrashes in the game itself aren't something 86AutoPro can fix, but I'm happy to help with anything else."],
      next: ["Why is my game lagging?", "How do I keep my CPM account safe?"] },

    { id: "cpm_account", title: "CPM account safety", cpm: true,
      k: ["cpm account|6", "lost progress|5", "lost account|5", "save progress|5", "link account|5", "cpm id|5", "my id|3", "new phone|4", "transfer account|5"],
      a: ["To protect your CPM progress:\n- **Link/log in** your game account in the game's settings (options depend on your version and device) so you can recover it on a new phone.\n- Never share your login details — not even with sellers.\n- Your **CPM ID** is the player ID shown in the game; checkout on 86AutoPro asks for it so the team knows which account to deliver to. It's not a password.\n\nLost progress problems are handled by the game's own support, not 86AutoPro."],
      next: ["How can I buy a car?", "How do I contact a seller?"] },

    { id: "cheats", title: "Hacks & mods",
      k: ["hack|6", "hacks|6", "cheat|6", "cheats|6", "mod menu|6", "modded|5", "unlimited money|6", "glitch money|5", "free car|4", "apk|4", "mod apk|6"],
      a: ["I can't help with hacks, cheats, mod menus or modded APKs. They break the game's rules, can get your account **banned**, and \"free cars for your password\" offers are a common scam. I'm happy to help with tuning or legit ways to progress instead."],
      next: ["How do I earn money in CPM?", "How do I tune my CPM car?"] }
  ]
};
