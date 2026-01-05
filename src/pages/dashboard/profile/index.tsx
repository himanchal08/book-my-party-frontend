import React, { useEffect, useState } from "react";
import * as yup from "yup";
import { useFormik } from "formik";
import { DashboardLayout, PhoneNumberField, SEOHead } from "@/components";
import { Button, InputField } from "@/stories/form-inputs";
import { toast } from "react-toastify";
import { useDispatch, useSelector } from "react-redux";
import { AppDispatch } from "@/redux/store";
import { setLoggedInUser, getUserWishlist } from "@/redux/slices/session.slice";
import { _Object } from "@/utils/types";
import { userProfileService } from "@/services/profile.service";
import { bookingService } from "@/services/booking.service";
import { Uploader, Loader } from "rsuite";
import AvatarIcon from "@rsuite/icons/legacy/Avatar";
import { uploadImages } from "@/utils/helpers";
import Link from "next/link";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faCalendarCheck,
  faHeart,
  faHistory,
  faKey,
} from "@fortawesome/free-solid-svg-icons";

type RootState = {
  session: {
    isUserLoggedIn: boolean;
    loggedInUser: _Object;
    userWishlist: _Object[];
  };
};
type PreviewCallback = (result: string | ArrayBuffer | null) => void;

const Profile = () => {
  const dispatch = useDispatch<AppDispatch>();
  const [uploading, setUploading] = React.useState(false);
  const [loading, setLoading] = useState<boolean>(false);
  const { loggedInUser, userWishlist } = useSelector(
    (state: RootState) => state.session
  );
  const [fileInfo, setFileInfo] = React.useState(null);
  const [bookingStats, setBookingStats] = useState({
    total: 0,
    confirmed: 0,
    pending: 0,
    loading: true,
  });

  console.log(loggedInUser);
  const formik = useFormik({
    initialValues: {
      firstName: loggedInUser?.firstName,
      lastName: loggedInUser?.lastName,
      email: loggedInUser?.email,
      mobile_number: loggedInUser?.extraOptionsUser?.mobileNumber || "",
      avatar: loggedInUser?.extraOptionsUser?.avatar || "",
    },

    enableReinitialize: true,

    validationSchema: yup.object().shape({
      firstName: yup
        .string()
        .label("firstName")
        .required("Full Name is required"),
      lastName: yup.string().label("lastName").required("lastName is required"),
      email: yup.string().email().label("email").required("Email is required"),
      mobile_number: yup
        .string()
        .label("Mobile Number")
        .required("Mobile Number is required"),
    }),

    onSubmit: async (values) => {
      setLoading(true);
      console.log(values);
      userProfileService
        .updateProfile(
          loggedInUser?.id,
          values?.firstName,
          values?.lastName,
          values?.email,
          values?.mobile_number,
          values?.avatar
        )
        .then((result: _Object) => {
          if (result?.email) {
            toast.success("Your profile updated successfully");
            dispatch(setLoggedInUser());
            // formik.resetForm();
            setLoading(false);
          } else {
            setLoading(false);
          }
        });
    },
  });
  async function previewFile(file: File, callback: PreviewCallback) {
    const avatar = await uploadImages(file);
    formik.setFieldValue("avatar", avatar);
    console.log(avatar);
    const reader = new FileReader();
    reader.onloadend = () => {
      callback(reader.result);
    };
    reader.readAsDataURL(file);
  }

  useEffect(() => {
    if (loggedInUser?.extraOptionsUser?.avatar)
      setFileInfo(loggedInUser?.extraOptionsUser?.avatar);
  }, [loggedInUser]);

  // Fetch booking statistics
  useEffect(() => {
    async function fetchBookingStats() {
      if (loggedInUser?.databaseId) {
        try {
          const userRole = loggedInUser?.roles?.nodes?.some(
            (item: _Object) =>
              item.name === "author" || item.name === "administrator"
          )
            ? "admin"
            : "user";

          const data = await bookingService.getAll(
            14,
            {
              page: 1,
              per_page: 1000,
              user_id: loggedInUser.databaseId,
            },
            userRole
          );

          if (data?.entries) {
            const total = data.entries.length;
            const confirmed = data.entries.filter(
              (booking: _Object) =>
                booking["134"] === "Confirmed" || booking["134"] === "Completed"
            ).length;
            const pending = data.entries.filter(
              (booking: _Object) =>
                booking["134"] === "Request Received" ||
                booking["134"] === "Request Waitlisted"
            ).length;

            setBookingStats({ total, confirmed, pending, loading: false });
          }
        } catch (error) {
          console.error("Error fetching booking stats:", error);
          setBookingStats({
            total: 0,
            confirmed: 0,
            pending: 0,
            loading: false,
          });
        }
      }
    }

    fetchBookingStats();
    dispatch(getUserWishlist());
  }, [loggedInUser?.databaseId, dispatch]);
  return (
    <DashboardLayout>
      <SEOHead seo={{ title: "My Profile - Book My Party" }} />

      <div className="row">
        {/* Stats Cards */}
        <div className="col-12 mb-4">
          <div className="row">
            <div className="col-md-3 mb-3">
              <div className="card stats-card shadow-sm">
                <div className="card-body text-center">
                  <FontAwesomeIcon
                    icon={faCalendarCheck}
                    className="stats-icon text-primary mb-2"
                  />
                  <h3 className="mb-1">
                    {bookingStats.loading ? "..." : bookingStats.total}
                  </h3>
                  <p className="text-muted mb-0">Total Bookings</p>
                  <Link
                    href="/dashboard/bookings"
                    className="btn btn-sm btn-outline-primary mt-2"
                  >
                    View All
                  </Link>
                </div>
              </div>
            </div>
            <div className="col-md-3 mb-3">
              <div className="card stats-card shadow-sm">
                <div className="card-body text-center">
                  <FontAwesomeIcon
                    icon={faCalendarCheck}
                    className="stats-icon text-success mb-2"
                  />
                  <h3 className="mb-1">
                    {bookingStats.loading ? "..." : bookingStats.confirmed}
                  </h3>
                  <p className="text-muted mb-0">Confirmed</p>
                </div>
              </div>
            </div>
            <div className="col-md-3 mb-3">
              <div className="card stats-card shadow-sm">
                <div className="card-body text-center">
                  <FontAwesomeIcon
                    icon={faHistory}
                    className="stats-icon text-warning mb-2"
                  />
                  <h3 className="mb-1">
                    {bookingStats.loading ? "..." : bookingStats.pending}
                  </h3>
                  <p className="text-muted mb-0">Pending</p>
                </div>
              </div>
            </div>
            <div className="col-md-3 mb-3">
              <div className="card stats-card shadow-sm">
                <div className="card-body text-center">
                  <FontAwesomeIcon
                    icon={faHeart}
                    className="stats-icon text-danger mb-2"
                  />
                  <h3 className="mb-1">{userWishlist?.length || 0}</h3>
                  <p className="text-muted mb-0">Wishlist</p>
                  <Link
                    href="/dashboard/wishlists"
                    className="btn btn-sm btn-outline-danger mt-2"
                  >
                    View All
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Profile Form */}
        <div className="col-lg-6 profile-wrap">
          <h1 className="mb-3">Profile Information</h1>

          <form onSubmit={formik.handleSubmit}>
            <Uploader
              fileListVisible={false}
              listType="picture"
              action="//jsonplaceholder.typicode.com/posts/"
              onUpload={(file) => {
                setUploading(true);
                previewFile(file.blobFile, (value) => {
                  setFileInfo(value);
                });
              }}
              onSuccess={(response) => {
                setUploading(false);
                console.log(response);
              }}
              onError={() => {
                setFileInfo(null);
                setUploading(false);
              }}
            >
              <button
                type="button"
                style={{ width: 150, height: 150 }}
                onClick={(e) => {
                  e.preventDefault();
                }}
              >
                {uploading && <Loader backdrop center />}
                {fileInfo ? (
                  <img src={fileInfo} width="100%" height="100%" />
                ) : (
                  <AvatarIcon style={{ fontSize: 80 }} />
                )}
              </button>
            </Uploader>
            <InputField
              type="text"
              label="First Name"
              name="firstName"
              placeholder="First Name"
              required={true}
              value={formik.values.firstName}
              onChange={formik.handleChange}
              error={formik.touched.firstName && formik.errors.firstName}
            />

            <InputField
              type="text"
              label="Last Name"
              name="lastName"
              placeholder="Last Name"
              required={true}
              value={formik.values.lastName}
              onChange={formik.handleChange}
              error={formik.touched.lastName && formik.errors.lastName}
            />

            <InputField
              label="Email"
              name="email"
              placeholder="Email"
              type="email"
              required={true}
              value={formik.values.email}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              error={formik.touched.email && formik.errors.email}
              readOnly
            />

            <div className={"form-group mb-3"}>
              <label className="label-form mb-1">
                Mobile Number <span className="text-danger">*</span>
              </label>

              <PhoneNumberField
                args={{
                  country: "in",
                  value: formik.values.mobile_number || "",
                  onChange: (phone: string) =>
                    formik.setFieldValue("mobile_number", phone),
                  error:
                    formik.touched.mobile_number && formik.errors.mobile_number,
                }}
              />
            </div>

            <Button
              className="btn btn-primary mb-3"
              type="submit"
              label="Update Profile"
              loading={loading}
            />
          </form>
        </div>

        {/* Quick Actions */}
        <div className="col-lg-6">
          <h3 className="mb-3">Quick Actions</h3>
          <div className="list-group">
            <Link
              href="/dashboard/bookings"
              className="list-group-item list-group-item-action"
            >
              <FontAwesomeIcon icon={faCalendarCheck} className="me-2" />
              View Booking History
            </Link>
            <Link
              href="/dashboard/wishlists"
              className="list-group-item list-group-item-action"
            >
              <FontAwesomeIcon icon={faHeart} className="me-2" />
              My Wishlist
            </Link>
            <Link
              href="/dashboard/change-password"
              className="list-group-item list-group-item-action"
            >
              <FontAwesomeIcon icon={faKey} className="me-2" />
              Change Password
            </Link>
            <Link
              href="/venues"
              className="list-group-item list-group-item-action"
            >
              Browse Venues
            </Link>
          </div>

          <div className="card mt-4 border-info">
            <div className="card-body">
              <h5 className="card-title">Need Help?</h5>
              <p className="card-text">
                Contact our support team for assistance with bookings or account
                issues.
              </p>
              <Link href="/contact-us" className="btn btn-info">
                Contact Support
              </Link>
            </div>
          </div>
        </div>
      </div>

      <style jsx>{`
        .stats-card {
          border: none;
          border-radius: 10px;
          transition: transform 0.2s;
        }

        .stats-card:hover {
          transform: translateY(-5px);
        }

        .stats-icon {
          font-size: 2.5rem;
        }

        .list-group-item {
          border-left: 3px solid transparent;
          transition: all 0.2s;
        }

        .list-group-item:hover {
          border-left-color: #0d6efd;
          background-color: #f8f9fa;
        }
      `}</style>
    </DashboardLayout>
  );
};

export default Profile;
