import React, { useEffect, useRef, useState } from "react";
import { ArrowLeft, X } from "lucide-react";
import { PRODUCTS } from "./Rack.jsx";
import { PlanCards } from "./Pricing.jsx";
import { PRICING, pricingReply, rupees, trainerReply } from "./pricing.js";
import "./features.css";

const WELCOME = "Hello! Welcome to FITSPACE. I'm your receptionist. How can I help you today?";

// Each entry is [pattern, answer]. The first match wins, so specific topics come first.
const FAQ = [
  [/supplement|protein|whey|nutrition|creatine/i, "The FITSPACE Nutrition corner shows sample whey products from Optimum Nutrition, MuscleBlaze, Myprotein and Avvatar. They are illustrative, so please confirm actual stock and prices with our team."],
  [/\btour\b|visit|show (me )?around|look around|i'?m new/i, "A gym tour is a great idea. I can't make a booking from this chat yet, so please confirm a day and time with the front desk. Meanwhile, you can explore this 3D walkthrough."],
  // Fees, plans, trainer and trial questions use pricing.js.
  [{ test: text => !!pricingReply(text) }, pricingReply],
  [/locker|chang(e|ing)|shower|wash ?room/i, "Yes, the walkthrough shows a changing area with lockers, benches and a shower. Rules such as locker fees or bringing your own lock need to be confirmed."],
  [/(treadmill|bike|bench|rower|dumbbell|machine|equipment).*(price|cost|how much)|(price|cost|how much).*(treadmill|bike|bench|rower|dumbbell|machine|equipment)/i, "Members use equipment as part of their membership. Click a machine to see the optional guided-session add-on. It is illustrative demo pricing, not a rental fee."],
  [/timing|time|hours?\b|open|close/i, "I don't have confirmed opening hours. Please check today's timings with the front desk."],
  [/facilit|amenit|equipment|cardio|weights?\b|studio|what do you (have|offer)/i, "In this walkthrough you can see treadmills, a rower, a spin bike, free weights, benches, strength machines, a mat studio and a changing area."],
  [/^\s*(hi|hello|hey|namaste)\b/i, "Hello! Ask me about memberships, trainers, facilities, lockers, tours or supplements."],
  [/thank|bye/i, "You're welcome. Enjoy your visit to FITSPACE!"]
];

const FALLBACK = "I don't have a reliable answer for that. Please ask our front desk team. I can help with memberships, prices, trainers, facilities, lockers, tours and supplements.";

const QUESTIONS = [
  "What are the membership plans?",
  "What are the membership prices?",
  "Do you have personal trainers?",
  "What is the cheapest membership?",
  "Can I get a trial?",
  "Is equipment usage included?",
  "Do you charge a joining fee?"
];

const reception = text => {
  const answer = FAQ.find(([pattern]) => pattern.test(text))?.[1] || FALLBACK;
  return typeof answer === "function" ? answer(text) : { text: answer };
};

export const Chat = ({ onClose }) => (
  <ChatWindow onClose={onClose} title="FITSPACE Reception" welcome={WELCOME} questions={QUESTIONS} getReply={reception} />
);

const Packages = () => (
  <div className="plan">
    <b>Training packages</b>
    <ul>{PRICING.trainer.map(([name, fee]) => <li key={name}>{name}: {rupees(fee)}</li>)}</ul>
    <span>{PRICING.note}</span>
  </div>
);

export const TrainerChat = ({ onClose }) => (
  <ChatWindow
    onClose={onClose}
    title="FITSPACE Personal Trainer"
    welcome="Hello! I'm your personal trainer at FITSPACE. Would you like to know about my training packages?"
    extra={<Packages />}
    questions={["Yes, show me the packages", "How much is a single session?", "Do I pay extra to use equipment?", "I'm a beginner"]}
    getReply={text => ({ text: trainerReply(text) })}
  />
);

function ChatWindow({ onClose, title, welcome, extra, questions, getReply }) {
  const [messages, setMessages] = useState([{ text: welcome }]);
  const [typing, setTyping] = useState(false);
  const [draft, setDraft] = useState("");
  const timer = useRef();
  const end = useRef();

  useEffect(() => () => clearTimeout(timer.current), []);
  useEffect(() => {
    // Show the start of the newest message, so long price lists read from the top.
    const box = end.current?.parentElement;
    const last = end.current?.previousElementSibling;
    if (box && last) box.scrollTop = last.offsetTop - box.offsetTop;
  }, [messages, typing]);

  const send = text => {
    if (!text.trim() || typing) return;
    const reply = getReply(text);
    setMessages(list => [...list, { text, mine: true }]);
    setDraft("");
    setTyping(true);
    timer.current = setTimeout(() => {
      setTyping(false);
      setMessages(list => [...list, reply]);
    }, 900);
  };

  return (
    <aside className="side-panel" aria-label={title}>
      <header>
        <b><i className="online" /> {title} <small>online · illustrative demo prices</small></b>
        <button onClick={onClose} aria-label="Close chat"><X size={18} /></button>
      </header>
      <div className="scroll">
        {messages.map((m, i) => (
          <div key={i}>
            <p className={m.mine ? "bubble mine" : "bubble"}>{m.text}</p>
            {m.cards && <PlanCards plans={m.cards} />}
            {i === 0 && extra}
          </div>
        ))}
        {typing && <p className="bubble">typing…</p>}
        <div ref={end} />
      </div>
      <div className="options">
        {questions.map(q => <button key={q} disabled={typing} onClick={() => send(q)}>{q}</button>)}
      </div>
      <div className="ask">
        <input value={draft} placeholder="Type a message" onChange={e => setDraft(e.target.value)} onKeyDown={e => e.key === "Enter" && send(draft)} />
        <button onClick={() => send(draft)}>Send</button>
      </div>
    </aside>
  );
}

const Tub = ({ color }) => <span className="tub" style={{ background: color }}><i>WHEY</i></span>;

export function Shop({ onClose }) {
  const [item, setItem] = useState(null);

  return (
    <aside className="side-panel" aria-label="Supplement discovery">
      <header>
        {item && <button onClick={() => setItem(null)} aria-label="Back"><ArrowLeft size={18} /></button>}
        <b>Supplement discovery</b>
        <button onClick={onClose} aria-label="Close"><X size={18} /></button>
      </header>
      <div className="scroll">
        {item ? (
          <div className="product-detail">
            <Tub color={item.color} />
            <small>{item.brand}</small>
            <h2>{item.name}</h2>
            <p>{item.about}</p>
            <dl>
              <dt>Protein type</dt><dd>{item.type}</dd>
              <dt>Example flavour</dt><dd>{item.flavour}</dd>
              <dt>Key information</dt><dd>Contains dairy (whey). Check the pack label for nutrition, ingredients and allergens.</dd>
            </dl>
          </div>
        ) : (
          PRODUCTS.map(p => (
            <button className="product" key={p.brand} onClick={() => setItem(p)}>
              <Tub color={p.color} />
              <span><small>{p.brand}</small>{p.name}<small>{p.flavour} · {p.type}</small></span>
            </button>
          ))
        )}
      </div>
      <footer>Illustrative examples, not official packaging. Not an endorsement, and FITSPACE stock is not confirmed.</footer>
    </aside>
  );
}
