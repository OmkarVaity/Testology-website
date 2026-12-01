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
    <section id="testimonials" className="relative bg-slate-50 py-20 lg:py-28">
      <div className="container-wide">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="mx-auto mb-14 max-w-2xl text-center"
        >
          <span className="mb-4 inline-block rounded-full bg-primary-50 px-4 py-1.5 text-sm font-semibold text-primary-700">
            Reviews
          </span>
          <h2 className="font-display-bolt text-balance mb-4 text-3xl font-bold text-slate-900 lg:text-5xl">
            What Our Clients Say
          </h2>
          <p className="text-lg text-slate-600">
            Real reviews from people who visited our Brighton clinic.
          </p>
        </motion.div>

        <div className="grid gap-6 lg:grid-cols-3">
          {testimonials.map((t, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: i * 0.15 }}
              className="card-hover relative rounded-2xl border border-slate-100 bg-white p-8 shadow-sm"
            >
              <Quote className="absolute right-6 top-6 h-10 w-10 text-primary-200" />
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
      </div>
    </section>
  );
}