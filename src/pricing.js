// DEMO PRICES for the FITSPACE concept. Edit amounts here only.
export const PRICING = {
  note: "Illustrative FITSPACE demo prices, not real-world gym rates.",
  joiningFee: 0,
  dayPass: 199,
  trainer: [
    ["Single session", 500],
    ["5 sessions", 2250],
    ["10 sessions", 4000],
    ["Monthly personal training", 6000]
  ],
  // Optional guided-session add-on per session. NOT an equipment rental fee.
  guided: {
    Treadmill_13: 100, Treadmill_14: 100, Treadmill_15: 100,
    Rower_16: 120, Spin_Bike_17: 110, Dumbbell_Rack_19: 130,
    Adjustable_Bench_20: 90, Adjustable_Bench_21: 90, Bench_Press_22: 150,
    Plate_Tree_23: 50, Lifting_Platform_24: 200, Cable_Crossover_25: 170,
    Lat_Pulldown_26: 150, Mat_28: 80, Step_34: 70, Ball_38: 60
  },
  plans: [
    { id: "monthly", name: "Monthly Membership", months: 1, fee: 1499,
      benefits: ["Full gym floor access", "Introductory orientation"] },
    { id: "quarterly", name: "Quarterly Membership", months: 3, fee: 3999,
      benefits: ["Everything in Monthly", "Fitness assessment"] },
    { id: "half", name: "Half-Yearly Membership", months: 6, fee: 6999,
      benefits: ["Everything in Quarterly", "2 guest passes"] },
    { id: "annual", name: "Annual Membership", months: 12, fee: 11999,
      benefits: ["Everything in Half-Yearly", "Lowest monthly cost"] }
  ],
  facilities: "Cardio, free weights, strength machines, mat studio, lockers and shower"
};

export const rupees = n => "₹" + Math.round(n).toLocaleString("en-IN");

const { plans, trainer, joiningFee, dayPass, note } = PRICING;

export const trainerList = () =>
  trainer.map(([name, fee]) => `${name}: ${rupees(fee)}`).join(", ");

// The trainer add-on is built from the trainer prices above.
export const ADD_ON = {
  id: "trainer", name: "Personal Training Add-on", months: 1, fee: trainer[3][1],
  benefits: ["One-to-one monthly coaching", "Personalised workout plan"],
  facilities: "Needs an active membership"
};

const card = id => plans.find(plan => plan.id === id);
const joining = () =>
  joiningFee ? `There is a joining fee of ${rupees(joiningFee)}.` : "There is no separate joining fee in our current FITSPACE demo pricing.";

const planReply = id => {
  const p = card(id);
  const duration = p.months === 1 ? "1 month" : `${p.months} months`;
  return { text: `Yes! Our ${p.name} is ${rupees(p.fee)} for ${duration}. (Demo price)`, cards: [p] };
};

const priceList = () => ({
  text: `Here are our membership prices: ${plans.map(p => `${p.name} ${rupees(p.fee)}`).join(", ")}. ${note}`,
  cards: plans
});

// Returns a reply for membership questions, or null so the general FAQ can answer.
export function pricingReply(text) {
  const t = text.toLowerCase();
  const asksPrice = /fees?\b|pric|cost|charges?\b|how much|rates?\b/.test(t);

  if (/supplement|protein|whey|locker|shower|\btour\b|show (me )?around/.test(t)) return null;
  if (/(equipment|machines?).*(includ|free|extra|pay|charge)|(includ|free|extra|pay|charge).*(equipment|machines?)|can i use .*(equipment|machines?)/.test(t))
    return { text: "Yes! Standard gym equipment access is included with your membership. Personal training or guided equipment sessions may have additional charges." };
  if (/joining|registration|admission|sign[- ]?up (fee|charge)/.test(t)) return { text: joining() };
  if (/trial|guest pass|day pass|one[- ]day|try (the gym|it|out)|free session/.test(t))
    return { text: `Yes! You can explore FITSPACE with our illustrative one-day trial pass for ${rupees(dayPass)}.` };
  if (/train(er|ers)\b|personal training|coach|instructor|\bpt\b/.test(t))
    return asksPrice
      ? { text: `Personal training demo prices: ${trainerList()}.` }
      : { text: `Absolutely! We offer personal training for members who want individual guidance, workout planning and support. A single session costs ${rupees(trainer[0][1])}. We also have 5-session, 10-session and monthly packages.` };
  if (/cheap|lowest|affordable|budget|least expensive|starting price/.test(t))
    return { text: `Our Monthly Membership is ${rupees(card("monthly").fee)}. You can also save with our longer-duration plans.` };
  if (/treadmill|bike|bench|rower|dumbbell|machine|equipment/.test(t)) return null;
  if (/quarter|(three|3)[- ]?month/.test(t)) return planReply("quarterly");
  if (/half|(six|6)[- ]?month/.test(t)) return planReply("half");
  if (/annual|year|12[- ]?month/.test(t)) return planReply("annual");
  if (/monthly|(one|1)[- ]?month|per month|a month/.test(t)) return planReply("monthly");
  if (asksPrice || /price list|^\s*(yes|yeah|yep|sure|ok(ay)?|show me)\b/.test(t)) return priceList();
  if (/member|plans?\b|package|subscri|join/.test(t))
    return { text: `We offer Monthly, Quarterly, Half-Yearly and Annual memberships. Our plans start at ${rupees(card("monthly").fee)} per month. Would you like to see the complete price list?` };

  return null;
}

export function trainerReply(text) {
  const t = text.toLowerCase();
  const answer = (() => {
    if (/equipment|machine|guided|add[- ]?on|rental/.test(t))
      return "Members use equipment as part of their membership. A guided-session charge applies only if you want my help on it or include it in a training session. Click any machine to see its charge.";
    if (/trial|demo/.test(t)) return `A one-day trial / guest pass is ${rupees(dayPass)}. Whether it includes a trainer needs to be confirmed.`;
    if (/single|one session|per session/.test(t)) return `A single session is ${rupees(trainer[0][1])}.`;
    if (/\b10\b|\bten\b/.test(t)) return `10 sessions are ${rupees(trainer[2][1])}.`;
    if (/\b5\b|\bfive\b/.test(t)) return `5 sessions are ${rupees(trainer[1][1])}.`;
    if (/month/.test(t)) return `Monthly personal training is ${rupees(trainer[3][1])}. Please confirm how many sessions it includes.`;
    if (/price|cost|fee|charge|how much|package|yes|sure/.test(t)) return `My packages are: ${trainerList()}.`;
    if (/time|timing|slot|book|schedule|available/.test(t)) return "I can't confirm bookings or timings in this chat. Please arrange a slot with the front desk.";
    if (/weight|fat|muscle|strength|beginner|new|goal|diet/.test(t)) return "We would start with your goal, experience and any injuries, then build a plan around them. Check any medical concerns with a doctor first.";
    return "I don't have a reliable answer for that. You can ask about packages, session prices, goals or guided equipment sessions.";
  })();
  return `${answer} (${note})`;
}
