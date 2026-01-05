/* eslint-disable comma-dangle */
/* eslint-disable indent */
/* eslint-disable quotes */
/* eslint-disable no-mixed-spaces-and-tabs */
/* eslint-disable no-mixed-spaces-and-tabs */
import React, { useEffect, useState } from "react";
import { useRouter } from "next/router";
import Link from "next/link";
import Image from "next/image";
import { Layout, SEOHead } from "@/components";
import { _Object } from "@/utils/types";
import { SuccessIcon } from "@/assets/images";
import { amountFormat, changeDateFormat } from "@/utils/helpers";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faCheckCircle,
  faDownload,
  faPrint,
  faEnvelope,
  faCalendarAlt,
} from "@fortawesome/free-solid-svg-icons";

const BookingConfirmation = () => {
  const router = useRouter();
  const [bookingData, setBookingData] = useState<_Object | null>(null);

  useEffect(() => {
    // Get booking data from session storage or router query
    const storedData = sessionStorage.getItem("lastBooking");
    if (storedData) {
      setBookingData(JSON.parse(storedData));
    } else if (router.query.data) {
      try {
        const data = JSON.parse(router.query.data as string);
        setBookingData(data);
      } catch (error) {
        console.error("Error parsing booking data:", error);
      }
    }
  }, [router.query]);

  const handlePrint = () => {
    window.print();
  };

  const handleDownload = () => {
    // Simple download as text file
    const element = document.createElement("a");
    const file = new Blob([JSON.stringify(bookingData, null, 2)], {
      type: "text/plain",
    });
    element.href = URL.createObjectURL(file);
    element.download = `booking-${
      bookingData?.booking_id || "confirmation"
    }.txt`;
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
  };

  if (!bookingData) {
    return (
      <Layout>
        <SEOHead seo={{ title: "Booking Confirmation - Book My Party" }} />
        <div className="container my-5 text-center">
          <div className="spinner-border text-primary" role="status">
            <span className="visually-hidden">Loading...</span>
          </div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <SEOHead seo={{ title: "Booking Confirmation - Book My Party" }} />

      <div className="booking-confirmation-page py-5">
        <div className="container">
          <div className="row justify-content-center">
            <div className="col-lg-8">
              {/* Success Header */}
              <div className="text-center mb-4">
                <Image src={SuccessIcon} alt="Success" width={80} height={80} />
                <h1 className="mt-3 mb-2">Booking Request Submitted!</h1>
                <p className="text-muted">
                  Thank you for your booking request. You will receive a
                  confirmation email shortly.
                </p>
              </div>

              {/* Booking Details Card */}
              <div className="card shadow-sm mb-4">
                <div className="card-header bg-primary text-white d-flex justify-content-between align-items-center">
                  <h4 className="mb-0">Booking Details</h4>
                  <div>
                    <button
                      className="btn btn-sm btn-light me-2"
                      onClick={handlePrint}
                      title="Print"
                    >
                      <FontAwesomeIcon icon={faPrint} />
                    </button>
                    <button
                      className="btn btn-sm btn-light"
                      onClick={handleDownload}
                      title="Download"
                    >
                      <FontAwesomeIcon icon={faDownload} />
                    </button>
                  </div>
                </div>
                <div className="card-body">
                  {/* Booking ID */}
                  {bookingData.booking_id && (
                    <div className="row mb-3">
                      <div className="col-md-4 fw-bold">Booking ID:</div>
                      <div className="col-md-8">#{bookingData.booking_id}</div>
                    </div>
                  )}

                  {/* Status */}
                  <div className="row mb-3">
                    <div className="col-md-4 fw-bold">Status:</div>
                    <div className="col-md-8">
                      <span className="badge bg-warning text-dark">
                        {bookingData.status || "Request Received"}
                      </span>
                    </div>
                  </div>

                  {/* Venue Name */}
                  {bookingData.venue_name && (
                    <div className="row mb-3">
                      <div className="col-md-4 fw-bold">Venue:</div>
                      <div className="col-md-8">{bookingData.venue_name}</div>
                    </div>
                  )}

                  {/* Date */}
                  {bookingData.date && (
                    <div className="row mb-3">
                      <div className="col-md-4 fw-bold">Date:</div>
                      <div className="col-md-8">
                        <FontAwesomeIcon
                          icon={faCalendarAlt}
                          className="me-2"
                        />
                        {changeDateFormat(bookingData.date, "display")}
                      </div>
                    </div>
                  )}

                  {/* Time */}
                  {bookingData.time && (
                    <div className="row mb-3">
                      <div className="col-md-4 fw-bold">Time:</div>
                      <div className="col-md-8">{bookingData.time} onwards</div>
                    </div>
                  )}

                  {/* Occasion */}
                  {bookingData.occasion && (
                    <div className="row mb-3">
                      <div className="col-md-4 fw-bold">Occasion:</div>
                      <div className="col-md-8">{bookingData.occasion}</div>
                    </div>
                  )}

                  {/* Package */}
                  {bookingData.package && (
                    <div className="row mb-3">
                      <div className="col-md-4 fw-bold">Package:</div>
                      <div className="col-md-8">{bookingData.package}</div>
                    </div>
                  )}

                  {/* Number of Guests */}
                  {bookingData.pax && (
                    <div className="row mb-3">
                      <div className="col-md-4 fw-bold">Number of Guests:</div>
                      <div className="col-md-8">{bookingData.pax} Pax</div>
                    </div>
                  )}

                  {/* Total Amount */}
                  {bookingData.total_amount && (
                    <div className="row mb-3 border-top pt-3">
                      <div className="col-md-4 fw-bold">Total Amount:</div>
                      <div className="col-md-8">
                        <h4 className="text-primary mb-0">
                          {amountFormat(bookingData.total_amount)}
                        </h4>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Customer Information */}
              <div className="card shadow-sm mb-4">
                <div className="card-header bg-secondary text-white">
                  <h5 className="mb-0">Customer Information</h5>
                </div>
                <div className="card-body">
                  {bookingData.customer_name && (
                    <div className="row mb-2">
                      <div className="col-md-4 fw-bold">Name:</div>
                      <div className="col-md-8">
                        {bookingData.customer_name}
                      </div>
                    </div>
                  )}
                  {bookingData.email && (
                    <div className="row mb-2">
                      <div className="col-md-4 fw-bold">Email:</div>
                      <div className="col-md-8">
                        <FontAwesomeIcon icon={faEnvelope} className="me-2" />
                        {bookingData.email}
                      </div>
                    </div>
                  )}
                  {bookingData.phone && (
                    <div className="row mb-2">
                      <div className="col-md-4 fw-bold">Phone:</div>
                      <div className="col-md-8">{bookingData.phone}</div>
                    </div>
                  )}
                </div>
              </div>

              {/* Next Steps */}
              <div className="card shadow-sm mb-4 border-info">
                <div className="card-header bg-info text-white">
                  <h5 className="mb-0">Whats Next?</h5>
                </div>
                <div className="card-body">
                  <ol className="mb-0">
                    <li className="mb-2">
                      <FontAwesomeIcon
                        icon={faCheckCircle}
                        className="text-success me-2"
                      />
                      You will receive a confirmation email within 24 hours
                    </li>
                    <li className="mb-2">
                      <FontAwesomeIcon
                        icon={faCheckCircle}
                        className="text-success me-2"
                      />
                      The venue owner will review your request and contact you
                    </li>
                    <li className="mb-2">
                      <FontAwesomeIcon
                        icon={faCheckCircle}
                        className="text-success me-2"
                      />
                      Track your booking status in{" "}
                      <Link href="/dashboard/bookings">My Bookings</Link>
                    </li>
                    <li className="mb-0">
                      <FontAwesomeIcon
                        icon={faCheckCircle}
                        className="text-success me-2"
                      />
                      For any queries, contact us at{" "}
                      <a href="mailto:support@bookmyparty.com">
                        support@bookmyparty.com
                      </a>
                    </li>
                  </ol>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="text-center">
                <Link
                  href="/dashboard/bookings"
                  className="btn btn-primary me-3"
                >
                  View My Bookings
                </Link>
                <Link href="/venues" className="btn btn-outline-primary me-3">
                  Browse More Venues
                </Link>
                <Link href="/" className="btn btn-outline-secondary">
                  Back to Home
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>

      <style>{`
        .booking-confirmation-page {
          background: #f8f9fa;
          min-height: 70vh;
        }

        .card {
          border-radius: 10px;
          overflow: hidden;
        }

        .card-header {
          border-bottom: 3px solid rgba(0, 0, 0, 0.1);
        }

        .row.mb-3:last-child {
          margin-bottom: 0 !important;
        }

        @media print {
          .btn,
          .card-header button {
            display: none !important;
          }
          .booking-confirmation-page {
            background: white;
          }
        }
      `}</style>
    </Layout>
  );
};

export default BookingConfirmation;
