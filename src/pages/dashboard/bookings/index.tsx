/* eslint-disable comma-dangle */
/* eslint-disable indent */
/* eslint-disable quotes */
/* eslint-disable no-mixed-spaces-and-tabs */
import React, { useEffect, useState } from "react";
import { DashboardLayout, Pagination, SEOHead } from "@/components";
import Link from "next/link";
import { _Object } from "@/utils/types";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faInfoCircle } from "@fortawesome/free-solid-svg-icons";
import { useDispatch, useSelector } from "react-redux";
import { setLoggedInUser } from "@/redux/slices/session.slice";
import { AppDispatch } from "@/redux/store";
import { bookingService } from "@/services/booking.service";
import { listService } from "@/services/venue.service";
import { useRouter } from "next/router";
import { changeDateFormat, formatDate } from "@/utils/helpers";
import Image from "next/image";
import { CalendarView, ListView } from "@/assets/images";

type RootState = {
  session: {
    loggedInUser: _Object;
  };
};
interface ListEntry {
  id: number;
  [key: string | number]: string | number;
}

interface List {
  entries: ListEntry[];
  total_count: number;
}

const BookingHistory = () => {
  const router: _Object = useRouter();
  const dispatch = useDispatch<AppDispatch>();

  const { loggedInUser } = useSelector((state: RootState) => state.session);

  const [list, setList] = useState<List>({ entries: [], total_count: 0 });
  const [userRole, setUserRole] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [searchTerm, setSearchTerm] = useState("");
  const [dateRange, setDateRange] = useState({ start: "", end: "" });

  useEffect(() => {
    console.log("loggedInUser:", loggedInUser);
    const role = loggedInUser?.roles?.nodes?.some(
      (item: { name: string }) => item.name === "administrator"
    )
      ? "administrator"
      : loggedInUser?.roles?.nodes?.some(
          (item: { name: string }) => item.name === "author"
        )
      ? "author"
      : loggedInUser?.roles?.nodes?.some(
          (item: { name: string }) =>
            item.name === "subscriber" || item.name === "customer"
        )
      ? "user"
      : "";
    console.log("Calculated userRole:", role);
    setUserRole(role);
  }, [loggedInUser]);

  const [filterData, setFilterData] = useState<_Object>({
    page: 1,
    per_page: 10,
    user_id: loggedInUser?.databaseId,
  });
  const [loading, setLoading] = useState(false);
  const [slugLoading, setSlugLoading] = useState({
    loading: false,
    index: 0,
  });
  function getClass(status: string): string {
    switch (status) {
      case "Completed":
        return "approved";
      case "Confirmed":
        return "approved";
      case "Request Received":
        return "waitlisted";
      case "Request Waitlisted":
        return "waitlisted";
      case "Cancelled":
        return "declined";
      case "Declined":
        return "declined";
      default:
        return "black";
    }
  }
  useEffect(() => {
    dispatch(setLoggedInUser());

    // Redirect to login if user is not authenticated
    if (loggedInUser === null) {
      router.push("/login");
      return;
    }

    async function name() {
      console.log("Fetch function called");
      console.log("loggedInUser?.databaseId:", loggedInUser?.databaseId);
      console.log("userRole:", userRole);
      if (loggedInUser?.databaseId && userRole !== "") {
        setLoading(true);
        try {
          const venues = await listService.getVenuesIds(
            loggedInUser.databaseId
          );
          const venuesIds = venues.edges
            .map((item: _Object) => item.node.databaseId)
            .join(",");
          console.log("userRole:", userRole);
          console.log("venuesIds:", venuesIds);
          const data = await bookingService.getAll(
            14,
            {
              ...filterData,
              user_id:
                userRole != "user"
                  ? loggedInUser.email
                  : loggedInUser.databaseId,
              venuesIds: venuesIds,
              userRoleEmail: loggedInUser.email,
            },
            userRole
          );
          console.log("API response:", data);
          if (data?.entries) {
            setList(data);
          } else {
            setList({ entries: [], total_count: 0 });
          }
        } catch (error) {
          console.error("Error fetching bookings:", error);
          setList({ entries: [], total_count: 0 });
        } finally {
          setLoading(false);
        }
      }
    }

    setFilterData((pre: _Object) => ({
      ...pre,
      user_id: loggedInUser?.databaseId,
    }));

    name();
  }, [filterData.page, loggedInUser?.databaseId, userRole]);

  const getVenueSlug = async (venueId: number, index: number) => {
    setSlugLoading({
      loading: true,
      index: index,
    });
    const result = await listService.getVenueSlug(venueId);
    setSlugLoading({
      loading: false,
      index: index,
    });

    router.push({
      pathname: `/venues/${result.slug}`,
    });
  };

  // Filter bookings based on status, search term, and date range
  const filteredBookings =
    list?.entries?.filter((booking: _Object) => {
      const matchesStatus =
        statusFilter === "all" ||
        (statusFilter === "confirmed" &&
          (booking["134"] === "Confirmed" || booking["134"] === "Completed")) ||
        (statusFilter === "pending" &&
          (booking["134"] === "Request Received" ||
            booking["134"] === "Request Waitlisted")) ||
        (statusFilter === "cancelled" &&
          (booking["134"] === "Cancelled" || booking["134"] === "Declined"));

      const matchesSearch =
        !searchTerm ||
        booking["113"]?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        booking["28.3"]?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        booking["28.6"]?.toLowerCase().includes(searchTerm.toLowerCase());

      const bookingDate = new Date(booking["110"]);
      const matchesDateRange =
        (!dateRange.start || bookingDate >= new Date(dateRange.start)) &&
        (!dateRange.end || bookingDate <= new Date(dateRange.end));

      return matchesStatus && matchesSearch && matchesDateRange;
    }) || [];

  return (
    <DashboardLayout>
      <SEOHead seo={{ title: "Bookings - Book My Party" }} />

      <div className="booking">
        <h3>Bookings</h3>

        {/* Filters Section */}
        <div className="row mb-4">
          <div className="col-md-3">
            <label className="form-label">Status Filter</label>
            <select
              className="form-select"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="all">All Bookings</option>
              <option value="confirmed">Confirmed</option>
              <option value="pending">Pending</option>
              <option value="cancelled">Cancelled/Declined</option>
            </select>
          </div>
          <div className="col-md-3">
            <label className="form-label">Search</label>
            <input
              type="text"
              className="form-control"
              placeholder="Search by venue or customer"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <div className="col-md-2">
            <label className="form-label">From Date</label>
            <input
              type="date"
              className="form-control"
              value={dateRange.start}
              onChange={(e) =>
                setDateRange({ ...dateRange, start: e.target.value })
              }
            />
          </div>
          <div className="col-md-2">
            <label className="form-label">To Date</label>
            <input
              type="date"
              className="form-control"
              value={dateRange.end}
              onChange={(e) =>
                setDateRange({ ...dateRange, end: e.target.value })
              }
            />
          </div>
          <div className="col-md-2 d-flex align-items-end">
            <button
              className="btn btn-secondary w-100"
              onClick={() => {
                setStatusFilter("all");
                setSearchTerm("");
                setDateRange({ start: "", end: "" });
              }}
            >
              Clear Filters
            </button>
          </div>
        </div>

        <div className="d-flex justify-content-between align-items-center mb-3">
          <p className="mb-0 text-muted">
            Showing {filteredBookings.length} of {list?.entries?.length || 0}{" "}
            bookings
          </p>
          <ul className="list-unstyled d-flex gap-3 align-left justify-content-end mb-0">
            <li>
              <Link
                className="btn-primary"
                title="List View"
                href="/dashboard/bookings"
              >
                <Image
                  src={ListView}
                  width={20}
                  height={20}
                  alt="bookings-images"
                />
              </Link>
            </li>
            <li>
              <Link
                className="btn-primary"
                title="Calendar View"
                href="/dashboard/bookings/calendar"
              >
                <Image src={CalendarView} width={20} height={20} alt="Images" />
              </Link>
            </li>
          </ul>
        </div>
        <div className="card">
          <div className="card-body">
            <div className="tab-content" id="pills-tabContent">
              <div
                className="tab-pane fade show active overflow-x"
                id="pills-all"
                role="tabpanel"
                aria-labelledby="pills-all-tab"
                tabIndex={0}
              >
                <table className="table table-bordered table-striped ">
                  <thead>
                    <tr>
                      <th>
                        {userRole != "user" ? "Customer Name" : "Booking Id"}
                      </th>
                      <th>Booking Date</th>
                      <th>Party Date</th>
                      <th>Booking Status</th>
                      <th>Venue Name</th>
                      <th>Venue Location</th>
                      <th>Package</th>
                      <th>Pax</th>
                      <th>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {loading && (
                      <tr>
                        <td colSpan={9}>
                          <div className="d-flex justify-content-center align-items-center">
                            <div className="spinner-border" role="status">
                              <span className="visually-hidden">
                                Loading...
                              </span>
                            </div>
                          </div>
                        </td>
                      </tr>
                    )}

                    {!loading && filteredBookings.length === 0 && (
                      <tr>
                        <td colSpan={9}>
                          <div className="d-flex justify-content-center align-items-center">
                            <div>
                              <h6 className="mb-0">
                                {list?.entries?.length === 0
                                  ? "No bookings found"
                                  : "No bookings match your filters"}
                              </h6>
                            </div>
                          </div>
                        </td>
                      </tr>
                    )}
                    {!loading &&
                      filteredBookings.map((item: _Object, i: number) => {
                        return (
                          <tr key={i}>
                            <td>
                              {userRole != "user"
                                ? `${item["28.3"]}` + " " + `${item["28.6"]}`
                                : item.id}
                            </td>
                            <td>
                              {changeDateFormat(
                                item["date_created"].split(" ")[0],
                                "dashboard"
                              )}
                            </td>
                            <td>{formatDate(item["110"])}</td>
                            <td className="status">
                              <span className={getClass(item["134"])}>
                                {item["134"] === "Request Received" &&
                                userRole != "author"
                                  ? "Waitlisted"
                                  : item["134"]}
                              </span>
                            </td>
                            <td className="d-flex gap-2">
                              <button
                                onClick={() => getVenueSlug(item["112"], i)}
                                className="btn btn-link"
                              >
                                {item["113"]}
                              </button>
                              {slugLoading.loading &&
                                slugLoading.index === i && (
                                  <div className="d-flex justify-content-center align-items-center">
                                    <div
                                      className="spinner-border spinner-border-sm"
                                      role="status"
                                    >
                                      <span className="visually-hidden">
                                        Loading...
                                      </span>
                                    </div>
                                  </div>
                                )}
                            </td>
                            <td>{item["124"]}</td>
                            <td>{item["31"]}</td>
                            <td>{item["33"]}</td>
                            <td>
                              <Link
                                href={`/dashboard/bookings/${item.id}`}
                                className="btn btn-primary"
                              >
                                <FontAwesomeIcon icon={faInfoCircle} />
                                Details
                              </Link>
                            </td>
                          </tr>
                        );
                      })}
                  </tbody>
                </table>
              </div>
            </div>
            <div></div>
          </div>
        </div>

        {list.total_count / filterData.per_page > 1 && (
          <Pagination
            current_page={filterData.page}
            per_page={filterData.per_page}
            total_pages={Math.ceil(list.total_count / filterData.per_page)}
            total_items={list.total_count}
            onClick={(i: { [key: string]: number }) => {
              setFilterData((prev) => ({
                ...prev,
                page: i.selected + 1,
              }));
            }}
          />
        )}
      </div>
    </DashboardLayout>
  );
};

export default BookingHistory;
