"use client";

import { useState, useRef } from "react";
import posthog from "posthog-js";

interface Plan {
  name: string;
  totalPrice: string;
  perDay: string;
  popular?: boolean;
}

const plans: Plan[] = [
  { name: "1-week plan", totalPrice: "$9.99 total", perDay: "$1.43/day" },
  { name: "4-week plan", totalPrice: "$27.90 total", perDay: "$0.99/day" },
  { name: "12-week plan", totalPrice: "$36.90 total", perDay: "$0.44/day", popular: true },
];

interface PlanCardsProps {
  onSelect?: (index: number) => void;
  sessionId?: string | null;
}

export function PlanCards({ onSelect, sessionId }: PlanCardsProps) {
  const [selected, setSelected] = useState(2); // 12-week default
  const pricingRef = useRef<HTMLFieldSetElement>(null);

  function select(i: number) {
    setSelected(i);
    onSelect?.(i);
    const plan = plans[i];
    posthog.capture("plan_selected", {
      plan_name: plan.name,
      plan_total_price: plan.totalPrice,
      plan_per_day: plan.perDay,
      plan_is_popular: plan.popular ?? false,
      plan_index: i,
      session_id: sessionId ?? undefined,
    });
  }

  return (
    <fieldset ref={pricingRef} className="mx-4 mb-3 border-none p-0" id="pricing-section">
      <legend className="sr-only">Choose your plan</legend>
      <div className="text-white text-sm font-bold mb-2" aria-hidden="true">Choose your plan</div>

      {plans.map((plan, i) => {
        const isActive = selected === i;
        const inputId = `plan-${i}`;

        if (plan.popular) {
          return (
            <div
              key={plan.name}
              className="rounded-xl overflow-hidden mb-1.5 border-[1.5px] border-transparent transition-all"
              style={{
                background: isActive
                  ? "linear-gradient(#1A1A24, #1A1A24) padding-box, linear-gradient(45deg, #a955ff, #ea51ff) border-box"
                  : "linear-gradient(#1A1A24, #1A1A24) padding-box, linear-gradient(45deg, #333, #333) border-box",
              }}
            >
              <div className="gradient-fill text-white text-[10px] font-bold text-center py-1 tracking-wider">
                ★ MOST POPULAR
              </div>
              <input
                type="radio"
                name="plan"
                id={inputId}
                value={i}
                checked={isActive}
                onChange={() => select(i)}
                className="sr-only peer"
              />
              <label
                htmlFor={inputId}
                className="flex items-center justify-between p-2.5 cursor-pointer bg-[#1A1A24] peer-focus-visible:ring-2 ring-[#a955ff]"
              >
                <div>
                  <div className="text-white text-xs font-semibold">{plan.name}</div>
                  <div className={`text-[10px] ${isActive ? "text-[#888899]" : "text-[#3E3E4E]"}`}>
                    {plan.totalPrice}
                  </div>
                </div>
                <div className={`text-lg font-extrabold ${isActive ? "text-white" : "text-[#444455]"}`}>
                  {plan.perDay}
                </div>
              </label>
            </div>
          );
        }

        return (
          <div key={plan.name} className="relative mb-1.5">
            <input
              type="radio"
              name="plan"
              id={inputId}
              value={i}
              checked={isActive}
              onChange={() => select(i)}
              className="sr-only peer"
            />
            <label
              htmlFor={inputId}
              className="flex items-center justify-between p-2.5 rounded-xl cursor-pointer transition-all border-[1.5px] border-transparent peer-focus-visible:ring-2 ring-[#a955ff]"
              style={
                isActive
                  ? {
                      background: "linear-gradient(#1A1A24, #1A1A24) padding-box, linear-gradient(45deg, #a955ff, #ea51ff) border-box",
                    }
                  : {
                      background: "#1A1A24",
                      boxShadow: "inset 0 0 0 1.5px #2E2E2E",
                      border: "1.5px solid transparent",
                    }
              }
            >
              <div>
                <div className="text-white text-xs font-semibold">{plan.name}</div>
                <div className={`text-[10px] ${isActive ? "text-[#888899]" : "text-[#3E3E4E]"}`}>
                  {plan.totalPrice}
                </div>
              </div>
              <div className={`text-lg font-extrabold ${isActive ? "text-white" : "text-[#444455]"}`}>
                {plan.perDay}
              </div>
            </label>
          </div>
        );
      })}
    </fieldset>
  );
}
