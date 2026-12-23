import React from "react";
import { X } from "lucide-react";
import { ADD_ON, PRICING, rupees } from "./pricing.js";

export const PlanCards = ({ plans }) =>
  plans.map(p => (
    <div className="plan" key={p.id}>
      <b>{p.name}</b>
      <strong>{rupees(p.fee)}</strong>
      <small>
        {p.months} {p.months > 1 ? "months" : "month"} · {rupees(p.fee / p.months)} per month
      </small>
      <ul>{p.benefits.map(x => <li key={x}>{x}</li>)}</ul>
      <span>{p.facilities || `Includes: ${PRICING.facilities}`}</span>
    </div>
  ));

export function PricingPanel({ onClose }) {
  const { trainer, dayPass, joiningFee, note, plans } = PRICING;

  return (
    <aside className="side-panel" aria-label="Membership pricing">
      <header>
        <b>Membership <small>{note}</small></b>
        <button onClick={onClose} aria-label="Close pricing"><X size={18} /></button>
      </header>
      <div className="scroll">
        <PlanCards plans={[...plans, ADD_ON]} />
        <div className="plan">
          <b>Other fees</b>
          <ul>
            {trainer.map(([name, fee]) => <li key={name}>Trainer, {name.toLowerCase()}: {rupees(fee)}</li>)}
            <li>One-day trial / guest pass: {rupees(dayPass)}</li>
            <li>Joining fee: {joiningFee ? rupees(joiningFee) : "none"}</li>
          </ul>
        </div>
      </div>
    </aside>
  );
}
