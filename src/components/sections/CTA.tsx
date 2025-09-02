"use client";
// global imports
import { Calendar } from "lucide-react";


// local imports


import  Button  from '@/components/common/Button';
import { useAuthStore } from "@/store/auth/authStore";
import Link from "next/link";

const Footer = () => {
  const { user } = useAuthStore();

  return (
    <>
      <section
        className="py-16 text-white"
        style={{ backgroundColor: "#111827" }} // gray-900
      >
        <div className="px-4 sm:px-6 lg:px-8 text-center">
          <div className="max-w-4xl mx-auto">
            <h2 className="text-3xl md:text-4xl font-bold mb-6">
              Start Creating Amazing Events Today
            </h2>
            <p className="text-lg md:text-xl mb-8" style={{ color: "#d1d5db" }}>
              {/* gray-300 */}
              Join thousands of event organizers who trust Gatherly to power
              their events
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              {user ? (
                <Link href="/events/create">
                  <Button
                    size="lg"
                    className="text-white"
                    style={{
                      backgroundColor: "#2563eb", // blue-600
                    }}
                  >
                    Create Your First Event
                  </Button>
                </Link>
              ) : (
                <>
                  <Link href="/register">
                    <Button
                      size="lg"
                      className="text-white"
                      style={{
                        backgroundColor: "#2563eb", // blue-600
                      }}
                    >
                      Get Started Free
                    </Button>
                  </Link>
                  <Link href="/events">
                    <Button variant="secondary" size="lg">
                      Browse Events
                    </Button>
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer
        className="text-gray-400 py-12"
        style={{ backgroundColor: "#1f2937" }} // gray-800
      >
        <div className="px-4 sm:px-6 lg:px-8">
          <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center">
            <div className="flex items-center space-x-2 mb-4 md:mb-0">
              <div
                className="p-2 rounded-lg text-white"
                style={{ backgroundColor: "#2563eb" }} // blue-600
              >
                <Calendar className="h-6 w-6" />
              </div>
              <span className="text-xl font-bold text-white">Gatherly</span>
            </div>
            <div className="flex space-x-6">
              <a
                href="#"
                className="transition-colors"
                style={{ color: "#9ca3af" }} // gray-400
              >
                Privacy
              </a>
              <a
                href="#"
                className="transition-colors"
                style={{ color: "#9ca3af" }} // gray-400
              >
                Terms
              </a>
              <a
                href="#"
                className="transition-colors"
                style={{ color: "#9ca3af" }} // gray-400
              >
                Contact
              </a>
            </div>
          </div>
          <div
            className="max-w-7xl mx-auto mt-8 pt-8 text-center text-sm"
            style={{
              borderTop: "1px solid #374151", // gray-700
              color: "#9ca3af", // gray-400
            }}
          >
            <p>© {new Date().getFullYear()} EventHub. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </>
  );
};

export default Footer;
