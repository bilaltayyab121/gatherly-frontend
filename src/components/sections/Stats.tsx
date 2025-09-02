"use client";

// global imports
import Link from "next/link";

// local imports
import  Button  from '@/components/common/Button';
import { useAuthStore } from "@/store/auth/authStore";

const Stats = () => {
  const { user } = useAuthStore();

  return (
    <section
      className="py-16 md:py-24 text-white"
      style={{
        background: "linear-gradient(135deg, #2563eb 0%, #1d4ed8 100%)", // primary-600 → primary-700
      }}
    >
      <div className="px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto text-center mb-16">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">
            Trusted by Thousands of Event Organizers
          </h2>
          <p
            className="text-lg md:text-xl max-w-3xl mx-auto"
            style={{ color: "#dbeafe" }} // primary-100
          >
            Join our growing community of event professionals and enthusiasts
          </p>
        </div>

        <div className="max-w-7xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
          <div>
            <div className="text-4xl md:text-5xl font-bold mb-2">1.5K+</div>
            <div style={{ color: "#bfdbfe" }}>Events Created</div> {/* primary-200 */}
          </div>
          <div>
            <div className="text-4xl md:text-5xl font-bold mb-2">5K+</div>
            <div style={{ color: "#bfdbfe" }}>Happy Users</div> {/* primary-200 */}
          </div>
          <div>
            <div className="text-4xl md:text-5xl font-bold mb-2">24/7</div>
            <div style={{ color: "#bfdbfe" }}>Support</div> {/* primary-200 */}
          </div>
          <div>
            <div className="text-4xl md:text-5xl font-bold mb-2">99.9%</div>
            <div style={{ color: "#bfdbfe" }}>Uptime</div> {/* primary-200 */}
          </div>
        </div>

        <div className="max-w-7xl mx-auto mt-16 bg-white/10 backdrop-blur-sm rounded-2xl p-6 md:p-8">
          <div className="flex flex-col md:flex-row items-center justify-between gap-8">
            <div>
              <h3 className="text-xl md:text-2xl font-bold mb-2">
                Ready to get started?
              </h3>
              <p style={{ color: "#dbeafe" }}> {/* primary-100 */}
                Create your first event in minutes
              </p>
            </div>
            <div>
              {user ? (
                <Link href="/events/create">
                  <Button
                    size="lg"
                    variant="secondary"
                    className="bg-white hover:bg-gray-100"
                    style={{ color: "#2563eb" }} // primary-600
                  >
                    Create Event
                  </Button>
                </Link>
              ) : (
                <Link href="/register">
                  <Button
                    size="lg"
                    variant="secondary"
                    className="bg-white hover:bg-gray-100"
                    style={{ color: "#2563eb" }} // primary-600
                  >
                    Sign Up Free
                  </Button>
                </Link>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Stats;
