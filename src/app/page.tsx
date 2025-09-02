import Hero from "@/components/sections/Hero"
import Stats from "@/components/sections/Stats"
import Features from "@/components/sections/Features"
import Testimonial from "@/components/sections/Testimonial"
import EventsTypes from "@/components/sections/EventsTypes"
import CTA  from '@/components/sections/CTA';

export default function HomePage() {
  return (
    <main className="">
      <Hero />
      <Features />
      <Stats />
      <Testimonial />
      <EventsTypes />
      <CTA />
    </main>
  )
}
