/* Octopus pre-work survey: the questions.
   Both the survey page and the report page read this file.
   To change wording, edit the "label" text only. Do not change an "id"
   once responses have started coming in. */
window.SURVEY = {
  id: "octopus-prework-2027",
  client: "Octopus",
  title: "Pre-work survey",
  event: "Strategy kick-off, 30–31 January 2027",
  due: "Thursday 14 January",
  minutes: 25,
  parts: [
    {
      key: "A", title: "Warm up",
      screens: [
        { items: [
          { id: "a1", n: "A1", type: "long", rows: 3, short: "Best ever hotel stay",
            label: "In one line: your best ever hotel stay, and what made it great." }
        ] }
      ]
    },
    {
      key: "B", title: "Where we are today",
      note: "Score each from 1 to 10 and give one line of evidence.",
      screens: [
        { items: [
          { id: "b1", n: "B1", type: "scale", short: "Clarity of strategy",
            label: "How clear is Octopus's strategy to you today?",
            lo: "Not clear at all", hi: "Completely clear",
            why: { id: "b1_why", label: "One line of evidence" } },
          { id: "b2", n: "B2", type: "scale", short: "Leadership team alignment",
            label: "How aligned is the leadership team on where Octopus is going?",
            lo: "Not aligned", hi: "Fully aligned",
            why: { id: "b2_why", label: "One line of evidence" } }
        ] },
        { heading: "B3. Health check",
          intro: "Score each system from 1 to 10 and give one line of evidence.",
          items: [
          { id: "b3_strategy", n: "B3", type: "scale", short: "Unified Strategy",
            label: "Unified Strategy", desc: "We know where we are going and why.",
            lo: "Weak", hi: "Strong", why: { id: "b3_strategy_why", label: "One line of evidence" } },
          { id: "b3_people", n: "B3", type: "scale", short: "People Powerhouse",
            label: "People Powerhouse", desc: "The right people own the right things.",
            lo: "Weak", hi: "Strong", why: { id: "b3_people_why", label: "One line of evidence" } },
          { id: "b3_customer", n: "B3", type: "scale", short: "Customer Centricity",
            label: "Customer Centricity", desc: "We truly understand our members and serve them well.",
            lo: "Weak", hi: "Strong", why: { id: "b3_customer_why", label: "One line of evidence" } },
          { id: "b3_process", n: "B3", type: "scale", short: "Process Perfection",
            label: "Process Perfection", desc: "Our work runs smoothly and repeatably.",
            lo: "Weak", hi: "Strong", why: { id: "b3_process_why", label: "One line of evidence" } },
          { id: "b3_adaptive", n: "B3", type: "scale", short: "Adaptive Evolution",
            label: "Adaptive Evolution", desc: "We spot change early and adjust.",
            lo: "Weak", hi: "Strong", why: { id: "b3_adaptive_why", label: "One line of evidence" } },
          { id: "b3_finance", n: "B3", type: "scale", short: "Financial Stewardship",
            label: "Financial Stewardship", desc: "We know our numbers and manage cash well.",
            lo: "Weak", hi: "Strong", why: { id: "b3_finance_why", label: "One line of evidence" } }
        ] },
        { heading: "B4. Price or service",
          intro: "On a scale from 1 (pure price) to 10 (pure service).",
          items: [
          { id: "b4_today", n: "B4", type: "scale", short: "Price or service: today",
            label: "Where is Octopus today?", lo: "Pure price", hi: "Pure service" },
          { id: "b4_future", n: "B4", type: "scale", short: "Price or service: in three years",
            label: "Where should it be in three years?", lo: "Pure price", hi: "Pure service", chipFrom: "b4_today",
            why: { id: "b4_why", label: "One line on why" } }
        ] }
      ]
    },
    {
      key: "C", title: "Our member and why they pay",
      screens: [
        { items: [ { id: "c1", n: "C1", type: "long", rows: 3, short: "Why pay $89 a year",
          label: "In one sentence, why should someone pay $89 a year for Octopus?" } ] },
        { items: [ { id: "c2", n: "C2", type: "long", rows: 6, short: "Our best member so far",
          label: "Describe our best member so far: who they are, how often they travel, what they booked, and why they joined." } ] },
        { items: [ { id: "c3", n: "C3", type: "long", rows: 5, short: "Reason to join vs reason to renew",
          label: "Is the reason people join the same as the reason they would renew? If not, what is each?" } ] },
        { items: [ { id: "c4", n: "C4", type: "long", rows: 5, short: "What a member would miss",
          label: "What do we do today that a member would miss if we stopped?" } ] },
        { heading: "C5. Service moments", items: [
          { id: "c5_person", n: "C5", type: "long", rows: 4, short: "Moments that must always reach a person",
            label: "Which service moments must always reach a person?" },
          { id: "c5_never", n: "C5", type: "long", rows: 4, short: "Moments that should never need a person",
            label: "Which should never need one?" }
        ] }
      ]
    },
    {
      key: "D", title: "Winning and what makes us different",
      screens: [
        { items: [ { id: "d1", n: "D1", type: "long", rows: 5, short: "Winning in three years",
          label: "What does winning look like for Octopus in three years? Include at least one number." } ] },
        { items: [ { id: "d2", n: "D2", type: "long", rows: 5, short: "What a funded competitor could not copy",
          label: "If a well-funded competitor signed with our wholesaler tomorrow, what would we still have that they would not?" } ] },
        { items: [ { id: "d3", n: "D3", type: "long", rows: 5, short: "What Octopus should choose not to do",
          label: "What should Octopus deliberately choose not to do?" } ] }
      ]
    },
    {
      key: "E", title: "Risks and choices",
      screens: [
        { items: [ { id: "e1", n: "E1", type: "long", rows: 5, short: "Biggest risk in the next 12 months",
          label: "What is the biggest risk to Octopus in the next 12 months?" } ] },
        { heading: "E2. UAE and KSA", items: [
          { id: "e2_ready", n: "E2", type: "choice", short: "Ready to enter the UAE and KSA?",
            label: "Are we ready to enter the UAE and KSA?", options: ["Yes", "Not yet", "No"] },
          { id: "e2", n: "E2", type: "long", rows: 5, short: "What must be true first",
            label: "What must be true first?" }
        ] },
        { items: [ { id: "e3", n: "E3", type: "long", rows: 4, short: "One thing we should stop",
          label: "What is one thing we do now that we should stop?" } ] },
        { items: [ { id: "e4", n: "E4", type: "long", rows: 4, short: "One decision we keep avoiding",
          label: "What is one decision we keep avoiding?" } ] },
        { items: [ { id: "e5", n: "E5", type: "long", rows: 5, short: "What must be true by 30 April 2027",
          label: "What must be true by 30 April 2027 for you to call the next 90 days a success?" } ] }
      ]
    },
    {
      key: "F", title: "Getting ready",
      screens: [
        { heading: "F1. These two days", items: [
          { id: "f1_worth", n: "F1", type: "long", rows: 4, short: "What would make the two days worth it",
            label: "What would make these two days worth it for you?" },
          { id: "f1_waste", n: "F1", type: "long", rows: 4, short: "What would make them a waste",
            label: "What would make them a waste?" }
        ] },
        { items: [ { id: "f2", n: "F2", type: "long", rows: 4, short: "The question we are not asking out loud",
          label: "What is a question about Octopus you think we are not asking out loud?" } ] },
        { items: [ { id: "f3", n: "F3", type: "long", rows: 4, short: "What you bring that we do not use enough",
          label: "What do you bring to this team that we do not use enough?" } ] },
        { items: [ { id: "f4", n: "F4", type: "long", rows: 4, short: "A view you are willing to change",
          label: "What is one view you hold that you are willing to change your mind about?" } ] },
        { items: [ { id: "f5", n: "F5", type: "long", rows: 4, short: "What I need to let go of",
          label: "Finish the sentence: “To get the most from these two days, I need to let go of...”" } ] }
      ]
    }
  ]
};
