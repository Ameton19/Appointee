
import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  Clock,
  CalendarDays,
  ArrowLeft,
  Loader2,
  MapPin,
  CheckCircle,
} from "lucide-react";
import api from "../../services/api";

interface Service {
  _id: string;
  name: string;
  description?: string;
  price: number;
  duration: number;
  business: {
    _id: string;
    name: string;
    category: string;
    address?: {
      city?: string;
      state?: string;
      country?: string;
    };
  };
}

interface AvailableSlot {
  startTime: string;
  endTime: string;
  displayTime: string;
}

function BookAppointment() {
  const { serviceId } = useParams();
  const navigate = useNavigate();

  const [service, setService] = useState<Service | null>(null);
  const [loading, setLoading] = useState(true);

  const [selectedDate, setSelectedDate] = useState("");
  const [availableSlots, setAvailableSlots] = useState<AvailableSlot[]>([]);
  const [selectedSlot, setSelectedSlot] =
    useState<AvailableSlot | null>(null);

  const [slotsLoading, setSlotsLoading] = useState(false);
  const [slotsError, setSlotsError] = useState("");

  const [notes, setNotes] = useState("");
  const [bookingLoading, setBookingLoading] = useState(false);
  const [bookingError, setBookingError] = useState("");
  const [bookingSuccess, setBookingSuccess] = useState(false);

  // Fetch selected service
  useEffect(() => {
    const fetchService = async () => {
      try {
        setLoading(true);

        const response = await api.get(`/services/${serviceId}`);

        setService(response.data.service);
      } catch (error) {
        console.error("Service loading error:", error);
        setService(null);
      } finally {
        setLoading(false);
      }
    };

    if (serviceId) {
      fetchService();
    }
  }, [serviceId]);

  // Fetch available appointment slots
  useEffect(() => {
    const fetchAvailableSlots = async () => {
      if (!selectedDate || !service) return;

      try {
        setSlotsLoading(true);
        setSlotsError("");
        setAvailableSlots([]);
        setSelectedSlot(null);
        setBookingError("");

        const response = await api.get(
          "/appointments/available-slots",
          {
            params: {
              businessId: service.business._id,
              serviceId: service._id,
              date: selectedDate,
            },
          }
        );

        setAvailableSlots(response.data.availableSlots || []);
      } catch (error: any) {
        console.error("Available slots error:", error);

        setSlotsError(
          error.response?.data?.message ||
            "Unable to retrieve available appointment times."
        );
      } finally {
        setSlotsLoading(false);
      }
    };

    fetchAvailableSlots();
  }, [selectedDate, service]);

  // Submit appointment booking
  const handleBooking = async () => {
    if (!service || !selectedSlot) return;

    try {
      setBookingLoading(true);
      setBookingError("");

      const response = await api.post("/appointments", {
        businessId: service.business._id,
        serviceId: service._id,
        startTime: selectedSlot.startTime,
        notes: notes.trim(),
      });

      console.log("Booking response:", response.data);

      setBookingSuccess(true);
    } catch (error: any) {
      console.error("Booking error:", error);

      setBookingError(
        error.response?.data?.message ||
          "Unable to complete your booking. Please try again."
      );
    } finally {
      setBookingLoading(false);
    }
  };

  // Get today's date in Nigeria
  const today = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Africa/Lagos",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="animate-spin text-purple-600" size={32} />
      </div>
    );
  }

  if (!service) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center px-4">
        <h2 className="text-xl font-semibold text-gray-800">
          Service not found.
        </h2>

        <button
          onClick={() => navigate("/explore")}
          className="mt-4 text-purple-600 font-semibold"
        >
          Back to Explore Services
        </button>
      </div>
    );
  }

  if (bookingSuccess) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4">
        <div className="bg-white rounded-2xl shadow-sm p-8 max-w-md w-full text-center">
          <CheckCircle
            size={64}
            className="text-green-500 mx-auto"
          />

          <h1 className="text-2xl font-bold text-gray-900 mt-5">
            Booking Successful!
          </h1>

          <p className="text-gray-600 mt-3">
            Your appointment with {service.business.name} has been
            successfully submitted.
          </p>

          <div className="mt-6 bg-purple-50 rounded-xl p-4 text-left text-sm space-y-2">
            <p>
              <strong>Service:</strong> {service.name}
            </p>
            <p>
              <strong>Date:</strong> {selectedDate}
            </p>
            <p>
              <strong>Time:</strong> {selectedSlot?.displayTime}
            </p>
            <p>
              <strong>Price:</strong> ₦
              {service.price.toLocaleString("en-NG")}
            </p>
          </div>

          <button
            onClick={() => navigate("/explore")}
            className="mt-6 w-full rounded-xl bg-purple-600 py-3 font-semibold text-white hover:bg-purple-700 transition"
          >
            Explore More Services
          </button>
        </div>
      </div>
    );
  }

  const businessAddress = [
    service.business.address?.city,
    service.business.address?.state,
  ]
    .filter(Boolean)
    .join(", ");

  return (
    <div className="min-h-screen bg-gray-50 px-4 py-10">
      <div className="max-w-3xl mx-auto">

        {/* Back Button */}
        <button
          onClick={() => navigate(-1)}
          className="flex items-center gap-2 text-gray-600 hover:text-purple-600 mb-6"
        >
          <ArrowLeft size={18} />
          Back
        </button>

        <div className="bg-white rounded-2xl shadow-sm p-6 md:p-8">

          {/* Page Heading */}
          <h1 className="text-2xl font-bold text-gray-900">
            Book an Appointment
          </h1>

          <p className="text-gray-500 mt-2">
            Select your preferred date and appointment time.
          </p>

          {/* Service Details */}
          <div className="mt-8 border border-gray-200 rounded-xl p-5">
            <p className="text-sm text-purple-600 font-semibold">
              {service.business.category}
            </p>

            <h2 className="text-xl font-bold text-gray-900 mt-2">
              {service.name}
            </h2>

            <p className="text-gray-500 mt-2">
              {service.description}
            </p>

            <div className="mt-4">
              <p className="font-medium text-gray-700">
                {service.business.name}
              </p>

              {businessAddress && (
                <div className="flex items-center gap-2 text-sm text-gray-500 mt-2">
                  <MapPin size={16} />
                  {businessAddress}
                </div>
              )}
            </div>

            <div className="flex flex-wrap gap-6 mt-5">
              <div className="flex items-center gap-2 text-gray-700">
                <span className="text-purple-600 font-semibold">₦</span>
                {service.price.toLocaleString("en-NG")}
              </div>

              <div className="flex items-center gap-2 text-gray-700">
                <Clock size={18} className="text-purple-600" />
                {service.duration} minutes
              </div>
            </div>
          </div>

          {/* Date Selection */}
          <div className="mt-8">
            <h2 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
              <CalendarDays className="text-purple-600" size={20} />
              Select Appointment Date
            </h2>

            <input
              type="date"
              min={today}
              value={selectedDate}
              onChange={(e) => {
                setSelectedDate(e.target.value);
                setBookingError("");
              }}
              className="mt-4 w-full border border-gray-300 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-purple-500"
            />
          </div>

          {/* Available Time Slots */}
          {selectedDate && (
            <div className="mt-8">
              <h2 className="text-lg font-semibold text-gray-900">
                Available Appointment Times
              </h2>

              {slotsLoading && (
                <div className="flex items-center gap-2 mt-5 text-purple-600">
                  <Loader2 className="animate-spin" size={20} />
                  Checking available times...
                </div>
              )}

              {!slotsLoading && slotsError && (
                <p className="mt-4 text-red-600 text-sm">
                  {slotsError}
                </p>
              )}

              {!slotsLoading &&
                !slotsError &&
                availableSlots.length === 0 && (
                  <p className="mt-4 text-gray-500">
                    No available appointment times for this date.
                    Please select another date.
                  </p>
                )}

              {!slotsLoading && availableSlots.length > 0 && (
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mt-5">
                  {availableSlots.map((slot) => (
                    <button
                      key={slot.startTime}
                      onClick={() => {
                        setSelectedSlot(slot);
                        setBookingError("");
                      }}
                      className={`rounded-xl border py-3 px-4 font-medium transition ${
                        selectedSlot?.startTime === slot.startTime
                          ? "bg-purple-600 text-white border-purple-600"
                          : "border-gray-300 text-gray-700 hover:border-purple-500 hover:text-purple-600"
                      }`}
                    >
                      {slot.displayTime}
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Additional Notes */}
          {selectedSlot && (
            <div className="mt-8">
              <label
                htmlFor="booking-notes"
                className="block text-lg font-semibold text-gray-900"
              >
                Additional Notes
                <span className="text-sm font-normal text-gray-500 ml-2">
                  (Optional)
                </span>
              </label>

              <textarea
                id="booking-notes"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Any special instructions for the business?"
                rows={4}
                className="mt-3 w-full border border-gray-300 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-purple-500"
              />
            </div>
          )}

          {/* Booking Summary */}
          {selectedSlot && (
            <div className="mt-8 bg-purple-50 border border-purple-100 rounded-xl p-5">
              <h2 className="font-semibold text-gray-900">
                Booking Summary
              </h2>

              <div className="mt-3 space-y-2 text-sm text-gray-700">
                <p>
                  <strong>Service:</strong> {service.name}
                </p>

                <p>
                  <strong>Business:</strong> {service.business.name}
                </p>

                <p>
                  <strong>Date:</strong> {selectedDate}
                </p>

                <p>
                  <strong>Time:</strong> {selectedSlot.displayTime}
                </p>

                <p>
                  <strong>Duration:</strong> {service.duration} minutes
                </p>

                <p>
                  <strong>Price:</strong> ₦
                  {service.price.toLocaleString("en-NG")}
                </p>
              </div>

              {/* Booking Error */}
              {bookingError && (
                <p className="mt-4 rounded-lg bg-red-50 border border-red-200 p-3 text-sm text-red-600">
                  {bookingError}
                </p>
              )}

              {/* Confirm Booking */}
              <button
                onClick={handleBooking}
                disabled={bookingLoading}
                className="mt-6 w-full rounded-xl bg-purple-600 py-3 font-semibold text-white hover:bg-purple-700 transition disabled:opacity-60 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                {bookingLoading ? (
                  <>
                    <Loader2 className="animate-spin" size={20} />
                    Processing Booking...
                  </>
                ) : (
                  "Confirm Booking"
                )}
              </button>
            </div>
          )}

        </div>
      </div>
    </div>
  );
}

export default BookAppointment;
