"use client";

import { motion } from "framer-motion";
import { Star, Quote } from "lucide-react";

// Real Google reviews, quoted word for word (first name and last initial only). Only add reviews that were
// actually left by customers; add employer reviews here as they come in.
const testimonials = [
  {
    text: "Fast and efficient! I had to have my blood drawn and my veins are super deep and always cause a tough time but the phlebotomist there was so amazing. He got it on the first try no pain or anxiety, talked through the whole process with me. Very calming, can totally see he has been doing this for 16 years!",
    author: "Shannon M.",
    role: "Google review",
    rating: 5,
  },
  {
    text: "Very professional and kind people. Roy, the phlebotomist was amazing. I warned him that I have terrible veins and he took his time so he didn't have to stick me multiple times. Highly recommend them.",
    author: "Charlene O.",
    role: "Google review",
    rating: 5,
  },
  {
    text: "Staff was very helpful and knowledgeable in their job. Roy was especially nice and helpful with everything from the forms and mask that I had forgotten to drawing my blood. He was great!",
    author: "Miriam",
    role: "Google review",
    rating: 5,
  },
];

export function Testimonials() {
  return (
    <section id="testimonials" className="relative bg-slate-50 py-14 sm:py-20 lg:py-28">
      <div className="container-wide">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="mx-auto mb-8 max-w-2xl text-center sm:mb-14"
        >
          <span className="mb-4 inline-block rounded-full bg-primary-50 px-4 py-1.5 text-sm font-semibold text-primary-700">
            Reviews
          </span>
          <h2 className="font-display-bolt text-balance mb-4 text-3xl font-bold text-slate-900 lg:text-5xl">
            What Our Clients Say
          </h2>
          <p className="text-base text-slate-600 sm:text-lg">
            Real reviews from people who visited our Brighton clinic.
          </p>
        </motion.div>

        {/* Phones/tablets: a swipeable row (each card ~85% wide so the next one peeks in). Desktop: 3 columns. */}
        <div
          className="no-scrollbar -mx-4 flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 pb-4 sm:-mx-6 sm:px-6 lg:mx-0 lg:grid lg:grid-cols-3 lg:gap-6 lg:overflow-visible lg:px-0 lg:pb-0"
          aria-label="Customer reviews"
          role="region"
          tabIndex={0}
        >
          {testimonials.map((t, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: i * 0.15 }}
              className="card-hover relative w-[85%] flex-shrink-0 snap-center rounded-2xl border border-slate-100 bg-white p-6 shadow-sm sm:w-[60%] sm:p-8 lg:w-auto"
            >
              <Quote className="absolute right-5 top-5 h-8 w-8 text-primary-200 sm:right-6 sm:top-6 sm:h-10 sm:w-10" />
              <div className="mb-4 flex gap-1" role="img" aria-label={`${t.rating} out of 5 stars`}>
                {Array.from({ length: t.rating }).map((_, idx) => (
                  <Star key={idx} className="h-5 w-5 fill-amber-400 text-amber-400" aria-hidden />
                ))}
              </div>
              <p className="relative z-10 mb-6 leading-relaxed text-slate-700">
                &ldquo;{t.text}&rdquo;
              </p>
              <div className="flex items-center gap-3 border-t border-slate-100 pt-4">
                <div className="flex h-11 w-11 items-center justify-center rounded-full bg-gradient-to-br from-primary-400 to-primary-600 font-semibold text-white">
                  {t.author.charAt(0)}
                </div>
                <div>
                  <p className="text-sm font-semibold text-slate-900">{t.author}</p>
                  <p className="text-xs text-slate-500">{t.role}</p>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
        <p className="mt-1 text-center text-xs text-slate-500 lg:hidden" aria-hidden>
          Swipe for more reviews &rarr;
        </p>
      </div>
    </section>
  );
}