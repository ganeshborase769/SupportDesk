
import { useState } from "react";
import {
  Search,
  BookOpen,
  MessageCircle,
  Ticket,
  ChevronDown,
  ChevronUp,
  Mail,
  HelpCircle,
  ArrowRight,
} from "lucide-react";

const faqData = [
  {
    question: "How do I create a support ticket?",
    answer:
      "Go to My Tickets and click Create New Ticket. Enter your subject, description, category and priority, then submit your ticket.",
  },
  {
    question: "How can I track my ticket status?",
    answer:
      "Open My Tickets to see the latest status. Your ticket can be Open, In Progress, Resolved or Closed.",
  },
  {
    question: "How do I reply to a support ticket?",
    answer:
      "Open your ticket from My Tickets. Use the conversation section to send a message to the support agent.",
  },
  {
    question: "How long does support take to respond?",
    answer:
      "Response time depends on ticket priority and the support team's availability. Urgent tickets are generally handled first.",
  },
  {
    question: "Can I reopen a resolved ticket?",
    answer:
      "If you still need help, create a new ticket and mention your previous ticket ID so the support team can review it.",
  },
];

function CustomerSupport() {
  const [search, setSearch] = useState("");
  const [openFaq, setOpenFaq] = useState(0);

  const filteredFaqs = faqData.filter((faq) =>
    `${faq.question} ${faq.answer}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm font-medium text-green-700">
          SUPPORT CENTER
        </p>
        <h1 className="mt-1 text-2xl font-bold text-slate-800">
          How can we help you?
        </h1>
        <p className="mt-2 text-sm text-slate-500">
          Find answers to common questions or contact our support team.
        </p>
      </div>

      <div className="rounded-2xl bg-[#123B5D] p-6 text-white">
        <h2 className="text-xl font-semibold">
          Welcome to SupportDesk Help Center
        </h2>
        <p className="mt-2 text-sm text-blue-100">
          Search our frequently asked questions to find quick answers.
        </p>

        <div className="mt-5 flex items-center gap-3 rounded-xl bg-white px-4 py-3">
          <Search size={19} className="text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search your question..."
            className="w-full bg-transparent text-sm text-slate-800 outline-none"
          />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-green-50 p-3 text-green-700">
              <BookOpen size={22} />
            </div>
            <div>
              <h3 className="font-semibold text-slate-800">Help Articles</h3>
              <p className="mt-1 text-xs text-slate-500">
                Learn how to use SupportDesk.
              </p>
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-blue-50 p-3 text-blue-700">
              <MessageCircle size={22} />
            </div>
            <div>
              <h3 className="font-semibold text-slate-800">
                Ticket Support
              </h3>
              <p className="mt-1 text-xs text-slate-500">
                Get help through your support tickets.
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-5">
        <div className="mb-5 flex items-center gap-2">
          <HelpCircle className="text-green-700" size={22} />
          <h2 className="text-lg font-semibold text-slate-800">
            Frequently Asked Questions
          </h2>
        </div>

        <div className="space-y-3">
          {filteredFaqs.length > 0 ? (
            filteredFaqs.map((faq, index) => (
              <div
                key={faq.question}
                className="rounded-xl border border-slate-200"
              >
                <button
                  onClick={() =>
                    setOpenFaq(openFaq === index ? -1 : index)
                  }
                  className="flex w-full items-center justify-between gap-3 p-4 text-left"
                >
                  <span className="text-sm font-semibold text-slate-700">
                    {faq.question}
                  </span>
                  {openFaq === index ? (
                    <ChevronUp size={18} />
                  ) : (
                    <ChevronDown size={18} />
                  )}
                </button>

                {openFaq === index && (
                  <p className="border-t border-slate-100 px-4 py-4 text-sm leading-6 text-slate-500">
                    {faq.answer}
                  </p>
                )}
              </div>
            ))
          ) : (
            <p className="py-6 text-center text-sm text-slate-500">
              No matching questions found.
            </p>
          )}
        </div>
      </div>

      <div className="rounded-xl border border-green-100 bg-green-50 p-5">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h3 className="font-semibold text-slate-800">
              Still need help?
            </h3>
            <p className="mt-1 text-sm text-slate-600">
              Create a support ticket and our team will assist you.
            </p>
          </div>
          <div className="flex items-center gap-2 text-sm font-semibold text-green-700">
            <Ticket size={18} />
            <span>Go to My Tickets</span>
            <ArrowRight size={17} />
          </div>
        </div>
      </div>
    </div>
  );
}

export default CustomerSupport;
